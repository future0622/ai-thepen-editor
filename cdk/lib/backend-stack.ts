import * as cdk from "aws-cdk-lib";
import {
  aws_ec2 as ec2,
  aws_ecr as ecr,
  aws_ecs as ecs,
  aws_ecs_patterns as ecsPatterns,
  aws_elasticloadbalancingv2 as elbv2,
  aws_ssm as ssm,
} from "aws-cdk-lib";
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
      },
      logging: ecs.LogDriver.awsLogs({ streamPrefix: "FargateApp" }),
    });

    container.addPortMappings({
      containerPort: 8000,
    });

    // const certificate = acm.Certificate.fromCertificateArn(
    //   this,
    //   "Certificate",
    //   props.env === "dev"
    //     ? "arn:aws:acm:ap-northeast-1:654654532800:certificate/aa814a36-ae53-482e-8511-269b0190a860"
    //     : "arn:aws:acm:ap-northeast-1:590184070477:certificate/513d7311-23a0-4ae6-b215-7ef5132fd884",
    // );

    // const hostedZone = route53.HostedZone.fromHostedZoneAttributes(this, "HostedZone", {
    //   hostedZoneId: props.env === "dev" ? "Z0077836158UA21GAPQYI" : "Z031916710CTL6BZXAN74",
    //   zoneName: "thepen.com",
    // });

    const loadBalancedEcsService = new ecsPatterns.ApplicationLoadBalancedFargateService(this, "FargateService", {
      cluster,
      taskDefinition: taskDefinition,
      desiredCount: Number(1),
      idleTimeout: cdk.Duration.minutes(1),
      protocol: elbv2.ApplicationProtocol.HTTP,
      publicLoadBalancer: true,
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
    const repository = ecr.Repository.fromRepositoryName(this, "ApiRepository", "pen-editor-api");

    new Application(this, "Application", {
      vpc: vpc.vpc,
      repository,
      env: props.env,
    });
  }
}
