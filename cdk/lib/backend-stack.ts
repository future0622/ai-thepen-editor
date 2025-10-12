import * as apprunner from "@aws-cdk/aws-apprunner-alpha";
import * as cdk from "aws-cdk-lib";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import {
  aws_certificatemanager as acm,
  aws_autoscaling as autoscaling,
  aws_cloudwatch as cloudwatch,
  aws_ec2 as ec2,
  aws_ecr as ecr,
  aws_ecs as ecs,
  aws_ecs_patterns as ecsPatterns,
  aws_elasticloadbalancingv2 as elbv2,
  aws_iam as iam,
  aws_route53 as route53,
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
  vpcConnector: apprunner.IVpcConnector;
  repository: ecr.IRepository;
  env: Environment;
  userTable: dynamodb.Table;
  groupTable: dynamodb.Table;
  modelTable: dynamodb.Table;
  userJobOrderTable: dynamodb.Table;
  jobOrderTable: dynamodb.Table;
  tagTable: dynamodb.Table;
  funcTable: dynamodb.Table;
  loggingTable: dynamodb.Table;
};
export class Application extends Construct {
  constructor(scope: Construct, id: string, props: FargateProps) {
    super(scope, id);

    // variables for container
    const envName = new ssm.StringParameter(this, "EnvNameValue", {
      parameterName: "ENV_NAME",
      stringValue: props.env,
    });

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

    const awsRegionNameValue = "ap-northeast-1";
    const awsRegionName = new ssm.StringParameter(this, "RegionNameValue", {
      parameterName: "REGION_NAME",
      stringValue: awsRegionNameValue,
    });

    const awsS3BucketNameValue = props.env === "dev" ? "pen-editor-public-images" : "pen-editor-public-images-prod";
    const awsS3BucketName = new ssm.StringParameter(this, "S3BucketName", {
      parameterName: "S3_BUCKET_NAME",
      stringValue: awsS3BucketNameValue,
    });

    const apiKeysValue = process.env.API_KEYS;
    if (!apiKeysValue) {
      throw new Error("API_KEYS is not set");
    }
    const apiKeys = new ssm.StringParameter(this, "ApiKeys", {
      parameterName: "API_KEYS",
      stringValue: apiKeysValue,
    });

    const runpodAPIKeyValue = process.env.RUNPOD_API_KEY;
    if (!runpodAPIKeyValue) {
      throw new Error("RUNPOD_API_KEY is not set");
    }
    const runpodAPIKey = new ssm.StringParameter(this, "RunpodAPIKey", {
      parameterName: "RUNPOD_API_KEY",
      stringValue: runpodAPIKeyValue,
    });

    const runpodEndpointIdValue = process.env.RUNPOD_ENDPOINT_ID;
    if (!runpodEndpointIdValue) {
      throw new Error("RUNPOD_ENDPOINT_ID is not set");
    }
    const runpodEndpointId = new ssm.StringParameter(this, "RunpodEndpointId", {
      parameterName: "RUNPOD_ENDPOINT_ID",
      stringValue: runpodEndpointIdValue,
    });

    const openaiApiKeyValue = process.env.OPENAI_API_KEY;
    if (!openaiApiKeyValue) {
      throw new Error("OPENAI_API_KEY is not set");
    }
    const openaiApiKey = new ssm.StringParameter(this, "OpenaiApiKey", {
      parameterName: "OPENAI_API_KEY",
      stringValue: openaiApiKeyValue,
    });

    const runpodServerUrlValue = process.env.RUNPOD_SERVER_URL;
    if (!runpodServerUrlValue) {
      throw new Error("RUNPOD_SERVER_URL is not set");
    }
    const runpodServerUrl = new ssm.StringParameter(this, "RunpodServerUrl", {
      parameterName: "RUNPOD_SERVER_URL",
      stringValue: runpodServerUrlValue,
    });

    const geminiApiKeyValue = process.env.GEMINI_API_KEY;
    if (!geminiApiKeyValue) {
      throw new Error("GEMINI_API_KEY is not set");
    }
    const geminiApiKey = new ssm.StringParameter(this, "GeminiApiKey", {
      parameterName: "GEMINI_API_KEY",
      stringValue: geminiApiKeyValue,
    });

    const amanaEmailValue = process.env.AMANA_EMAIL;
    if (!amanaEmailValue) {
      throw new Error("AMANA_EMAIL is not set");
    }
    const amanaEmail = new ssm.StringParameter(this, "AmanaEmail", {
      parameterName: "AMANA_EMAIL",
      stringValue: amanaEmailValue,
    });

    const amanaPasswordValue = process.env.AMANA_PASSWORD;
    if (!amanaPasswordValue) {
      throw new Error("AMANA_PASSWORD is not set");
    }
    const amanaPassword = new ssm.StringParameter(this, "AmanaPassword", {
      parameterName: "AMANA_PASSWORD",
      stringValue: amanaPasswordValue,
    });

    // cluster
    const cluster = new ecs.Cluster(this, "FargateCluster", {
      vpc: props.vpc,
    });

    // task definition
    const taskDefinition = new ecs.FargateTaskDefinition(this, "TaskDef", {
      memoryLimitMiB: 8192,
      cpu: 2048,
    });
    // task definition に対して各テーブルへのアクセス権限を付与
    props.userTable.grantReadWriteData(taskDefinition.taskRole);
    props.groupTable.grantReadWriteData(taskDefinition.taskRole);
    props.modelTable.grantReadWriteData(taskDefinition.taskRole);
    props.userJobOrderTable.grantReadWriteData(taskDefinition.taskRole);
    props.jobOrderTable.grantReadWriteData(taskDefinition.taskRole);
    props.tagTable.grantReadWriteData(taskDefinition.taskRole);
    props.funcTable.grantReadWriteData(taskDefinition.taskRole);
    props.loggingTable.grantReadWriteData(taskDefinition.taskRole);
    // task definition に対して S3 フルアクセス権限を追加
    taskDefinition.taskRole.addManagedPolicy(iam.ManagedPolicy.fromAwsManagedPolicyName("AmazonS3FullAccess"));
    // task definition に対して SSM parameter の操作権限を付与する
    taskDefinition.taskRole.addToPrincipalPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          "ssm:GetParameter",
          "ssm:GetParameters",
          "ssm:GetParametersByPath",
          "ssm:PutParameter",
          "ssm:DeleteParameter",
          "ssm:DescribeParameters",
        ],
        resources: ["*"],
      }),
    );

    // container
    const container = taskDefinition.addContainer("Container", {
      image: ecs.ContainerImage.fromEcrRepository(props.repository),
      secrets: {
        ENV_NAME: ecs.Secret.fromSsmParameter(envName),
        AUTH0_DOMAIN: ecs.Secret.fromSsmParameter(auth0Domain),
        AUTH0_CLIENT_ID: ecs.Secret.fromSsmParameter(auth0ClientId),
        AUTH0_CLIENT_SECRET: ecs.Secret.fromSsmParameter(auth0ClientSecret),
        REPLICATE_API_TOKEN: ecs.Secret.fromSsmParameter(replicateApiToken),
        COMFYUI_SERVER_ADDRESS: ecs.Secret.fromSsmParameter(comfyuiServerAddress),
        AWS_REGION_NAME: ecs.Secret.fromSsmParameter(awsRegionName),
        AWS_S3_BUCKET_NAME: ecs.Secret.fromSsmParameter(awsS3BucketName),
        API_KEYS: ecs.Secret.fromSsmParameter(apiKeys),
        RUNPOD_API_KEY: ecs.Secret.fromSsmParameter(runpodAPIKey),
        RUNPOD_ENDPOINT_ID: ecs.Secret.fromSsmParameter(runpodEndpointId),
        OPENAI_API_KEY: ecs.Secret.fromSsmParameter(openaiApiKey),
        RUNPOD_SERVER_URL: ecs.Secret.fromSsmParameter(runpodServerUrl),
        GEMINI_API_KEY: ecs.Secret.fromSsmParameter(geminiApiKey),
        AMANA_EMAIL: ecs.Secret.fromSsmParameter(amanaEmail),
        AMANA_PASSWORD: ecs.Secret.fromSsmParameter(amanaPassword),
      },
      logging: ecs.LogDriver.awsLogs({ streamPrefix: "FargateApp" }),
    });
    container.addPortMappings({
      containerPort: 8000,
    });

    // certificate
    const certificate = acm.Certificate.fromCertificateArn(
      this,
      "Certificate",
      props.env === "dev"
        ? "arn:aws:acm:ap-northeast-1:557690624776:certificate/6b6d1ac3-6a35-45e7-a25e-4a53d08eda62"
        : "arn:aws:acm:ap-northeast-1:779846790210:certificate/0af1237a-e938-462d-9970-8999dc7617b1",
    );

    // route53
    const hostedZone = route53.HostedZone.fromHostedZoneAttributes(this, "HostedZone", {
      hostedZoneId: props.env === "dev" ? "Z093676628Z2RYADJC3Y2" : "Z077265214A8RHZSMM3PN",
      zoneName: "pen-editor.com",
    });

    // load balancer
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

type ComfyuiEcsProps = {
  vpc: ec2.IVpc;
  vpcConnector: apprunner.IVpcConnector;
  repository: ecr.IRepository;
  env: Environment;
};
export class ComfyuiEcs extends Construct {
  constructor(scope: Construct, id: string, props: ComfyuiEcsProps) {
    super(scope, id);

    // セキュリティグループ
    const albSecurityGroup = new ec2.SecurityGroup(this, "ComfyuiAlbSecurityGroup", {
      securityGroupName: "ComfyuiAlbSecurityGroup",
      vpc: props.vpc,
      allowAllOutbound: true,
      description: "ALB security group for ComfyUI GPU Service",
    });
    albSecurityGroup.addIngressRule(ec2.Peer.ipv4(props.vpc.vpcCidrBlock), ec2.Port.tcp(80), "Allow HTTP from VPC");

    const ecsSecurityGroup = new ec2.SecurityGroup(this, "ComfyuiEcsSecurityGroup", {
      securityGroupName: "ComfyuiEcsSecurityGroup",
      vpc: props.vpc,
      allowAllOutbound: true,
      description: "ECS security group for Comfyui GPU Service",
    });
    ecsSecurityGroup.addIngressRule(albSecurityGroup, ec2.Port.allTcp(), "Allows all from ALB");

    // ロール
    const instanceRole = new iam.Role(this, "ComfyuiInstanceRole", {
      roleName: "ComfyuiGpuInstanceRole",
      assumedBy: new iam.ServicePrincipal("ec2.amazonaws.com"),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName("service-role/AmazonEC2ContainerServiceforEC2Role"),
        iam.ManagedPolicy.fromAwsManagedPolicyName("AmazonEC2ContainerRegistryReadOnly"),
        iam.ManagedPolicy.fromAwsManagedPolicyName("AmazonS3FullAccess"),
        iam.ManagedPolicy.fromAwsManagedPolicyName("AmazonSSMManagedInstanceCore"),
      ],
    });

    const taskExecutionRole = new iam.Role(this, "ComfyuiGpuTaskExecutionRole", {
      roleName: "ComfyuiGpuTaskExecutionRole",
      assumedBy: new iam.ServicePrincipal("ecs-tasks.amazonaws.com"),
      managedPolicies: [iam.ManagedPolicy.fromAwsManagedPolicyName("service-role/AmazonECSTaskExecutionRolePolicy")],
    });

    const taskRole = new iam.Role(this, "ComfyuiGpuTaskRole", {
      roleName: "ComfyuiGpuTaskRole",
      assumedBy: new iam.ServicePrincipal("ecs-tasks.amazonaws.com"),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName("AWSXrayWriteOnlyAccess"),
        iam.ManagedPolicy.fromAwsManagedPolicyName("AmazonSSMReadOnlyAccess"),
        iam.ManagedPolicy.fromAwsManagedPolicyName("AmazonEC2ContainerRegistryReadOnly"),
        iam.ManagedPolicy.fromAwsManagedPolicyName("AmazonS3FullAccess"),
      ],
      inlinePolicies: {
        ECSExec: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                "ssmmessages:CreateControlChannel",
                "ssmmessages:CreateDataChannel",
                "ssmmessages:OpenControlChannel",
                "ssmmessages:OpenDataChannel",
              ],
              resources: ["*"],
            }),
          ],
        }),
      },
    });

    // ECS クラスター
    const cluster = new ecs.Cluster(this, "ComfyuiCluster", {
      vpc: props.vpc,
      clusterName: "ComfyuiCluster",
      containerInsights: true,
    });

    // Auto Scaling Group
    const instanceType = props.env === "dev" ? "g4dn.2xlarge" : "g6e.2xlarge";
    const minCapacity = props.env === "dev" ? 1 : 1;
    const maxCapacity = props.env === "dev" ? 1 : 5;
    const memoryReservationMiB = props.env === "dev" ? 15360 : 63488; // 15 GB / 62 GB

    const autoScalingGroup = new autoscaling.AutoScalingGroup(this, "ComfyuiAutoScalingGroup", {
      vpc: props.vpc,
      autoScalingGroupName: "ComfyuiAutoScalingGroup",
      instanceType: new ec2.InstanceType(instanceType),
      machineImage: ec2.MachineImage.fromSsmParameter(
        "/aws/service/ecs/optimized-ami/amazon-linux-2/gpu/recommended/image_id",
        { os: ec2.OperatingSystemType.LINUX },
      ),
      minCapacity: minCapacity,
      maxCapacity: maxCapacity,
      groupMetrics: [autoscaling.GroupMetrics.all()],
      cooldown: cdk.Duration.seconds(10),
      securityGroup: ecsSecurityGroup,
      role: instanceRole,
      vpcSubnets: { subnets: props.vpc.privateSubnets },
      blockDevices: [
        {
          deviceName: "/dev/xvda",
          volume: autoscaling.BlockDeviceVolume.ebs(400),
        },
      ],
    });
    // Note: インスタンスが 0 にならない場合は手動で instance のスケールイン保護を無効化する
    // https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/ec2-auto-scaling-instance-protection.html

    // Auto Scaling Group を ECS クラスターに接続
    const capacityProvider = new ecs.AsgCapacityProvider(this, "ComfyuiAsgCapacityProvider", {
      capacityProviderName: "ComfyuiAsgCapacityProvider",
      autoScalingGroup: autoScalingGroup,
    });
    cluster.addAsgCapacityProvider(capacityProvider);

    // タスク定義
    const taskDefinition = new ecs.Ec2TaskDefinition(this, "ComfyuiTaskDefinition", {
      family: "ComfyuiTask",
      executionRole: taskExecutionRole,
      taskRole: taskRole,
    });

    // コンテナ
    const projectEnv = new ssm.StringParameter(this, "projectEnv", {
      parameterName: "PROJECT_ENV",
      stringValue: props.env,
    });
    const container = taskDefinition.addContainer("ComfyuiContainer", {
      containerName: "ComfyuiContainer",
      image: ecs.ContainerImage.fromEcrRepository(props.repository),
      gpuCount: 1,
      memoryReservationMiB: memoryReservationMiB,
      logging: ecs.LogDriver.awsLogs({ streamPrefix: "ComfyuiEcs" }),
      secrets: {
        PROJECT_ENV: ecs.Secret.fromSsmParameter(projectEnv),
      },
    });
    container.addPortMappings({
      containerPort: 8188,
      hostPort: 8188,
    });

    // ECS サービス
    const service = new ecs.Ec2Service(this, "ComfyuiEcsService", {
      cluster: cluster,
      serviceName: "ComfyuiEcsService",
      taskDefinition: taskDefinition,
      desiredCount: 1,
      maxHealthyPercent: 100,
      minHealthyPercent: 0,
      enableExecuteCommand: true,
      capacityProviderStrategies: [
        {
          capacityProvider: "ComfyuiAsgCapacityProvider",
          weight: 1,
        },
      ],
    });

    // ALB
    const alb = new elbv2.ApplicationLoadBalancer(this, "ComfyuiPrivateAlb", {
      securityGroup: albSecurityGroup,
      vpc: props.vpc,
      loadBalancerName: "ComfyuiPrivateAlb",
      internetFacing: false,
      deletionProtection: false,
      vpcSubnets: {
        subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS,
      },
      idleTimeout: cdk.Duration.seconds(600), // 10 分
    });

    const listener = alb.addListener("ComfyuiListener", {
      protocol: elbv2.ApplicationProtocol.HTTP,
      open: true,
    });

    const targetGroup = listener.addTargets("ComfyuiEcsTargets", {
      targetGroupName: "ComfyuiPrivateAlbTargetGroup",
      port: 8188,
      protocol: elbv2.ApplicationProtocol.HTTP,
      targets: [service.loadBalancerTarget({ containerName: "ComfyuiContainer", containerPort: 8188 })],
      healthCheck: {
        healthyThresholdCount: 2,
        unhealthyThresholdCount: 10,
        interval: cdk.Duration.seconds(120),
        path: "/",
        timeout: cdk.Duration.seconds(60),
      },
      deregistrationDelay: cdk.Duration.seconds(15),
      stickinessCookieDuration: cdk.Duration.minutes(5), // 5分間同じインスタンスへルーティング
      stickinessCookieName: "comfyui-session",
    });

    // CloudWatch メトリクス
    const activeConnectionCountMetric = new cloudwatch.Metric({
      namespace: "AWS/ApplicationELB",
      metricName: "ActiveConnectionCount",
      dimensionsMap: { LoadBalancer: alb.loadBalancerFullName },
      statistic: "Sum",
      period: cdk.Duration.minutes(60), // 1 時間の接続数を集計
    });

    const activeConnectionFillNullCountMetric = new cloudwatch.MathExpression({
      expression: "FILL(m1, 0)",
      usingMetrics: { m1: activeConnectionCountMetric },
      period: cdk.Duration.minutes(60),
    });

    // スケーリング設定：ALB への接続数によって Auto Scaling Group と Task 数をそれぞれスケールさせる
    autoScalingGroup.scaleOnMetric("ComfyuiScaleOnActiveConnectionCount", {
      metric: activeConnectionFillNullCountMetric,
      scalingSteps: [
        {
          upper: 0, // 接続数が 0 の場合
          change: -5, // インスタンス数を減らす
        },
        {
          lower: 1, // 接続数が 1 以上 の場合
          change: 5, // インスタンスを増やす
        },
      ],
      adjustmentType: autoscaling.AdjustmentType.CHANGE_IN_CAPACITY,
      cooldown: cdk.Duration.minutes(5), // Grace period after scaling activity
    });

    const scalableTaskCount = service.autoScaleTaskCount({
      minCapacity: minCapacity,
      maxCapacity: maxCapacity,
    });
    scalableTaskCount.scaleOnMetric("ComfyuiTaskScaleOnActiveConnectionCount", {
      metric: activeConnectionFillNullCountMetric,
      scalingSteps: [
        {
          upper: 0, // リクエスト数が 0 の場合
          change: -5, // インスタンスを減らす
        },
        {
          lower: 1, // リクエスト数が 1 以上 の場合
          change: 5, // インスタンスを増やす
        },
      ],
      adjustmentType: autoscaling.AdjustmentType.CHANGE_IN_CAPACITY,
      cooldown: cdk.Duration.minutes(5), // Grace period after scaling activity
    });
  }
}

type BackendStackProps = {
  env: Environment;
  userTable: dynamodb.Table;
  groupTable: dynamodb.Table;
  modelTable: dynamodb.Table;
  userJobOrderTable: dynamodb.Table;
  jobOrderTable: dynamodb.Table;
  tagTable: dynamodb.Table;
  funcTable: dynamodb.Table;
  loggingTable: dynamodb.Table;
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
      userTable: props.userTable,
      groupTable: props.groupTable,
      modelTable: props.modelTable,
      userJobOrderTable: props.userJobOrderTable,
      jobOrderTable: props.jobOrderTable,
      tagTable: props.tagTable,
      funcTable: props.funcTable,
      loggingTable: props.loggingTable,
    });

    const comfyuiRepository = ecr.Repository.fromRepositoryName(this, "ComfyuiRepository", "custom-comfyui-ecs");

    new ComfyuiEcs(this, "ComfyuiEcs", {
      repository: comfyuiRepository,
      vpc: vpc.vpc,
      vpcConnector,
      env: props.env,
    });
  }
}
