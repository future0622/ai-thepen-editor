import * as apprunner from "@aws-cdk/aws-apprunner-alpha";
import * as cdk from "aws-cdk-lib";
import {
  aws_certificatemanager as acm,
  aws_ec2 as ec2,
  aws_ecr as ecr,
  aws_ecs as ecs,
  aws_ecs_patterns as ecsPatterns,
  aws_elasticloadbalancingv2 as elbv2,
  aws_route53 as route53,
  aws_ssm as ssm,
} from "aws-cdk-lib";
import { PolicyStatement, type Role } from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";
import type { Environment } from "./types";

class Vpc extends Construct {
  public vpc: ec2.IVpc;

  // biome-ignore lint/complexity/noBannedTypes: <explanation>
  constructor(scope: Construct, id: string, props?: {}) {
    super(scope, id);

    this.vpc = new ec2.Vpc(this, "Vpc", {
      natGateways: 1,
      ipAddresses: ec2.IpAddresses.cidr("10.0.0.0/16"),
      subnetConfiguration: [
        {
          cidrMask: 24,
          name: "PublicSubnet",
          subnetType: ec2.SubnetType.PUBLIC,
        },
        {
          cidrMask: 24,
          name: "PrivateSubnet",
          subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS,
        },
      ],
      enableDnsHostnames: true,
      enableDnsSupport: true,
    });
  }
}

type FargateProps = {
  vpc: ec2.IVpc;
  vpcConnector: apprunner.IVpcConnector;
  repository: ecr.IRepository;
  env: Environment;
};
export class Application extends Construct {
  constructor(scope: Construct, id: string, props: FargateProps) {
    super(scope, id);

    const auth0DomainValue = props.env === "dev" ? "thepen-dev.jp.auth0.com" : "thepen-prod.jp.auth0.com";
    const auth0Domain = new ssm.StringParameter(this, "Auth0Domain", {
      parameterName: "AUTH0_DOMAIN",
      stringValue: auth0DomainValue,
    });

    const auth0ClientIdValue = process.env.AUTH0_CLIENT_ID;
    if (!auth0ClientIdValue) {
      throw new Error("AUTH0_CLIENT_ID is not set");
    }

    const auth0ClientId = new ssm.StringParameter(this, "Auth0ClientId", {
      parameterName: "AUTH0_CLIENT_ID",
      stringValue: auth0ClientIdValue,
    });

    const auth0ClientSecretValue = process.env.AUTH0_CLIENT_SECRET;
    if (!auth0ClientSecretValue) {
      throw new Error("AUTH0_CLIENT_SECRET is not set");
    }

    const auth0ClientSecret = new ssm.StringParameter(this, "Auth0ClientSecret", {
      parameterName: "AUTH0_CLIENT_SECRET",
      stringValue: auth0ClientSecretValue,
    });

    const replicateApiTokenValue = process.env.REPLICATE_API_TOKEN;
    if (!replicateApiTokenValue) {
      throw new Error("REPLICATE_API_TOKEN is not set");
    }

    const replicateApiToken = new ssm.StringParameter(this, "ReplicateApiToken", {
      parameterName: "REPLICATE_API_TOKEN",
      stringValue: replicateApiTokenValue,
    });

    const comfyuiServerAddressValue = process.env.COMFYUI_SERVER_ADDRESS;
    if (!comfyuiServerAddressValue) {
      throw new Error("COMFYUI_SERVER_ADDRESS is not set");
    }

    const comfyuiServerAddress = new ssm.StringParameter(this, "ComfyuiServerAddress", {
      parameterName: "COMFYUI_SERVER_ADDRESS",
      stringValue: comfyuiServerAddressValue,
    });

    const awsAccessKeyIdValue = process.env.AWS_ACCESS_KEY_ID;
    if (!awsAccessKeyIdValue) {
      throw new Error("AWS_ACCESS_KEY_ID is not set");
    }

    const awsAccessKeyId = new ssm.StringParameter(this, "AccessKeyId", {
      parameterName: "ACCESS_KEY_ID",
      stringValue: awsAccessKeyIdValue,
    });

    const awsSecretAccessKeyValue = process.env.AWS_SECRET_ACCESS_KEY;
    if (!awsSecretAccessKeyValue) {
      throw new Error("AWS_SECRET_ACCESS_KEY is not set");
    }

    const awsSecretAccessKey = new ssm.StringParameter(this, "SecretAccessKeyValue", {
      parameterName: "SECRET_ACCESS_KEY",
      stringValue: awsSecretAccessKeyValue,
    });

    const awsRegionNameValue = "ap-northeast-1";
    const awsRegionName = new ssm.StringParameter(this, "RegionNameValue", {
      parameterName: "REGION_NAME",
      stringValue: awsRegionNameValue,
    });

    const awsS3BucketNameValue = "pen-editor-public-images";
    const awsS3BucketName = new ssm.StringParameter(this, "S3BucketName", {
      parameterName: "S3_BUCKET_NAME",
      stringValue: awsS3BucketNameValue,
    });

    // Currently we need simple architecture, so we use single AppRunner service.
    // In the future, we can split the service into multiple services.
    // For example, split the service into API service and scraping service.
    const svc = new apprunner.Service(this, "ApiService", {
      autoDeploymentsEnabled: true,
      cpu: apprunner.Cpu.ONE_VCPU,
      memory: apprunner.Memory.FOUR_GB,
      healthCheck: apprunner.HealthCheck.http({
        path: "/healthz",
      }),
      source: apprunner.Source.fromEcr({
        repository: props.repository,
        imageConfiguration: {
          port: 8000,
          environmentSecrets: {
            AUTH0_DOMAIN: apprunner.Secret.fromSsmParameter(auth0Domain),
            AUTH0_CLIENT_ID: apprunner.Secret.fromSsmParameter(auth0ClientId),
            AUTH0_CLIENT_SECRET: apprunner.Secret.fromSsmParameter(auth0ClientSecret),
            REPLICATE_API_TOKEN: apprunner.Secret.fromSsmParameter(replicateApiToken),
            COMFYUI_SERVER_ADDRESS: apprunner.Secret.fromSsmParameter(comfyuiServerAddress),
            AWS_ACCESS_KEY_ID: apprunner.Secret.fromSsmParameter(awsAccessKeyId),
            AWS_SECRET_ACCESS_KEY: apprunner.Secret.fromSsmParameter(awsSecretAccessKey),
            AWS_REGION_NAME: apprunner.Secret.fromSsmParameter(awsRegionName),
            AWS_S3_BUCKET_NAME: apprunner.Secret.fromSsmParameter(awsS3BucketName),
          },
        },
      }),
      vpcConnector: props.vpcConnector,
    });

    // TODO: Remove this after the following issue is resolved.
    // https://github.com/aws/aws-cdk/issues/26640
    // As a workaround, we add the following permissions to the service role for now.
    (svc.node.findChild("AccessRole") as Role).addToPrincipalPolicy(
      new PolicyStatement({
        actions: [
          "ecr:BatchCheckLayerAvailability",
          "ecr:BatchGetImage",
          "ecr:DescribeImages",
          "ecr:GetAuthorizationToken",
          "ecr:GetDownloadUrlForLayer",
        ],
        resources: [props.repository.repositoryArn],
      }),
    );

    const cluster = new ecs.Cluster(this, "FargateCluster", {
      vpc: props.vpc,
    });

    const taskDefinition = new ecs.FargateTaskDefinition(this, "TaskDef", {
      memoryLimitMiB: 4096,
      cpu: 1024,
    });

    const container = taskDefinition.addContainer("Container", {
      image: ecs.ContainerImage.fromEcrRepository(props.repository),
      secrets: {
        AUTH0_DOMAIN: ecs.Secret.fromSsmParameter(auth0Domain),
        AUTH0_CLIENT_ID: ecs.Secret.fromSsmParameter(auth0ClientId),
        AUTH0_CLIENT_SECRET: ecs.Secret.fromSsmParameter(auth0ClientSecret),
        REPLICATE_API_TOKEN: ecs.Secret.fromSsmParameter(replicateApiToken),
        COMFYUI_SERVER_ADDRESS: ecs.Secret.fromSsmParameter(comfyuiServerAddress),
        AWS_ACCESS_KEY_ID: ecs.Secret.fromSsmParameter(awsAccessKeyId),
        AWS_SECRET_ACCESS_KEY: ecs.Secret.fromSsmParameter(awsSecretAccessKey),
        AWS_REGION_NAME: ecs.Secret.fromSsmParameter(awsRegionName),
        AWS_S3_BUCKET_NAME: ecs.Secret.fromSsmParameter(awsS3BucketName),
      },
      logging: ecs.LogDriver.awsLogs({ streamPrefix: "FargateApp" }),
    });

    container.addPortMappings({
      containerPort: 8000,
    });

    const certificate = acm.Certificate.fromCertificateArn(
      this,
      "Certificate",
      props.env === "dev"
        ? "arn:aws:acm:ap-northeast-1:557690624776:certificate/6b6d1ac3-6a35-45e7-a25e-4a53d08eda62"
        : "TBD",
    );

    const hostedZone = route53.HostedZone.fromHostedZoneAttributes(this, "HostedZone", {
      hostedZoneId: props.env === "dev" ? "Z093676628Z2RYADJC3Y2" : "TBD",
      zoneName: "pen-editor.com",
    });

    const loadBalancedEcsService = new ecsPatterns.ApplicationLoadBalancedFargateService(this, "FargateService", {
      cluster,
      taskDefinition: taskDefinition,
      desiredCount: Number(1),
      idleTimeout: cdk.Duration.minutes(10),
      protocol: elbv2.ApplicationProtocol.HTTPS,
      publicLoadBalancer: true,
      certificate: certificate,
      domainName: props.env === "dev" ? "api.dev.pen-editor.com" : "api.pen-editor.com",
      domainZone: hostedZone,
    });

    const scalableTarget = loadBalancedEcsService.service.autoScaleTaskCount({
      minCapacity: 1,
      maxCapacity: 8,
    });

    scalableTarget.scaleOnCpuUtilization("CpuScaling", {
      targetUtilizationPercent: 60,
    });

    scalableTarget.scaleOnMemoryUtilization("MemoryScaling", {
      targetUtilizationPercent: 60,
    });

    loadBalancedEcsService.targetGroup.configureHealthCheck({
      path: "/healthz",
    });
  }
}

type BackendStackProps = {
  env: Environment;
} & cdk.StackProps;

export class BackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: BackendStackProps) {
    super(scope, id, props);

    const vpc = new Vpc(this, "Vpc");
    const vpcConnector = new apprunner.VpcConnector(this, "VpcConnector", {
      vpc: vpc.vpc,
      vpcSubnets: vpc.vpc.selectSubnets({
        subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS,
      }),
    });

    const repository = ecr.Repository.fromRepositoryName(this, "ApiRepository", "pen-editor-api");

    new Application(this, "Application", {
      repository,
      vpc: vpc.vpc,
      vpcConnector,
      env: props.env,
    });
  }
}
