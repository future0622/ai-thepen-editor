import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";

export class DBStack extends cdk.Stack {
  public readonly userTable: dynamodb.Table;
  public readonly groupTable: dynamodb.Table;
  public readonly modelTable: dynamodb.Table;
  public readonly userJobOrderTable: dynamodb.Table;
  public readonly jobOrderTable: dynamodb.Table;
  public readonly tagTable: dynamodb.Table;
  public readonly funcTable: dynamodb.Table;
  public readonly loggingTable: dynamodb.Table;

  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // https://docs.aws.amazon.com/cdk/api/v2/docs/aws-cdk-lib.aws_dynamodb.Table.html
    const userTable = new dynamodb.Table(this, "userTable", {
      tableName: "userDB",
      partitionKey: {
        name: "user_id",
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST, // オンデマンド請求
      tableClass: dynamodb.TableClass.STANDARD,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // cdk destroy で DB 削除可
    });

    const groupTable = new dynamodb.Table(this, "groupTable", {
      tableName: "groupDB",
      partitionKey: {
        name: "team_name",
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST, // オンデマンド請求
      tableClass: dynamodb.TableClass.STANDARD,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // cdk destroy で DB 削除可
    });

    const modelTable = new dynamodb.Table(this, "modelTable", {
      tableName: "modelDB",
      partitionKey: {
        name: "model_type",
        type: dynamodb.AttributeType.STRING,
      },
      sortKey: {
        name: "model_id",
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST, // オンデマンド請求
      tableClass: dynamodb.TableClass.STANDARD,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // cdk destroy で DB 削除可
    });

    const userJobOrderTable = new dynamodb.Table(this, "userJobOrderTable", {
      tableName: "userJobOrderDB",
      partitionKey: {
        name: "user_id",
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST, // オンデマンド請求
      tableClass: dynamodb.TableClass.STANDARD,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // cdk destroy で DB 削除可
    });

    const jobOrderTable = new dynamodb.Table(this, "jobOrderTable", {
      tableName: "jobOrderDB",
      partitionKey: {
        name: "job_order_id",
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST, // オンデマンド請求
      tableClass: dynamodb.TableClass.STANDARD,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // cdk destroy で DB 削除可
    });

    const tagTable = new dynamodb.Table(this, "tagTable", {
      tableName: "tagDB",
      partitionKey: {
        name: "tag_name_en",
        type: dynamodb.AttributeType.STRING,
      },
      sortKey: {
        name: "character",
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST, // オンデマンド請求
      tableClass: dynamodb.TableClass.STANDARD,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // cdk destroy で DB 削除可
    });

    const funcTable = new dynamodb.Table(this, "funcTable", {
      tableName: "funcDB",
      partitionKey: {
        name: "func_id",
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST, // オンデマンド請求
      tableClass: dynamodb.TableClass.STANDARD,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // cdk destroy で DB 削除可
    });

    const loggingTable = new dynamodb.Table(this, "loggingTable", {
      tableName: "loggingDB",
      partitionKey: {
        name: "logging_id",
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST, // オンデマンド請求
      tableClass: dynamodb.TableClass.STANDARD,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // cdk destroy で DB 削除可
    });

    this.userTable = userTable;
    this.groupTable = groupTable;
    this.modelTable = modelTable;
    this.userJobOrderTable = userJobOrderTable;
    this.jobOrderTable = jobOrderTable;
    this.tagTable = tagTable;
    this.funcTable = funcTable;
    this.loggingTable = loggingTable;
  }
}
