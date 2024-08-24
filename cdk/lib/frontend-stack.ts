import * as cdk from "aws-cdk-lib";
import {
  aws_cloudfront as cloudfront,
  aws_cloudfront_origins as cloudfront_origins,
  aws_iam as iam,
  aws_s3 as s3,
} from "aws-cdk-lib";
import type { Construct } from "constructs";
import type { Environment } from "./types";

type FrontendStackProps = {
  env: Environment;
} & cdk.StackProps;

// Referencing: https://zenn.dev/tkg216/articles/f695dfe80a1933
export class FrontendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: FrontendStackProps) {
    super(scope, id, props);

    const bucketName = "pen-editor-frontend-bucket";

    const bucket = new s3.Bucket(this, "S3Bucket", {
      bucketName: bucketName,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const spaRoutingFunction = new cloudfront.Function(this, "SpaRoutingFunction", {
      functionName: "spa-routing-function",
      // Change request target to index.html when the request is not for a file
      // Ref: https://qiita.com/hibohiboo/items/68bcb56350c74106aaa4
      code: cloudfront.FunctionCode.fromInline(`
      function handler(event) {
        var request = event.request;
        if(request.method === 'GET' && !request.uri.includes('.')){
          request.uri = '/index.html';
        }
        return request;
      }
      `),
    });

    const cfnOriginAccessControl = new cloudfront.CfnOriginAccessControl(this, "OriginAccessControl", {
      originAccessControlConfig: {
        name: "OriginAccessControlForContentsBucket",
        originAccessControlOriginType: "s3",
        signingBehavior: "always",
        signingProtocol: "sigv4",
        description: "Access Control",
      },
    });

    const origin = new cloudfront_origins.S3Origin(bucket);
    const distribution = new cloudfront.Distribution(this, "DistributionId", {
      defaultRootObject: "index.html",
      defaultBehavior: {
        origin: origin,
        functionAssociations: [
          {
            function: spaRoutingFunction,
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
          },
        ],
      },
    });

    // this.addRoute53Records(zone, distribution, deployDomain);

    const bucketPolicyStatement = new iam.PolicyStatement({
      actions: ["s3:GetObject"],
      effect: iam.Effect.ALLOW,
      principals: [new iam.ServicePrincipal("cloudfront.amazonaws.com")],
      resources: [`${bucket.bucketArn}/*`],
    });
    bucketPolicyStatement.addCondition("StringEquals", {
      "AWS:SourceArn": `arn:aws:cloudfront::${cdk.Stack.of(this).account}:distribution/${distribution.distributionId}`,
    });
    bucket.addToResourcePolicy(bucketPolicyStatement);

    const cfnDistribution = distribution.node.defaultChild as cloudfront.CfnDistribution;
    cfnDistribution.addPropertyOverride(
      "DistributionConfig.Origins.0.OriginAccessControlId",
      cfnOriginAccessControl.getAtt("Id"),
    );
    cfnDistribution.addPropertyOverride("DistributionConfig.Origins.0.DomainName", bucket.bucketRegionalDomainName);
    cfnDistribution.addOverride("Properties.DistributionConfig.Origins.0.S3OriginConfig.OriginAccessIdentity", "");
    cfnDistribution.addPropertyDeletionOverride("DistributionConfig.Origins.0.CustomOriginConfig");
  }
}
