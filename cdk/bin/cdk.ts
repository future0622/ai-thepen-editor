#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import "source-map-support/register";
import { BackendStack } from "../lib/backend-stack";
import { EcrStack } from "../lib/ecr-stack";
import { FrontendStack } from "../lib/frontend-stack";
import { getEnv } from "../lib/getEnv";
import { IamStack } from "../lib/iam-stack";
import { DBStack } from "../lib/db-stack";

const env = getEnv();

const app = new cdk.App();

new EcrStack(app, "EcrStack", {});
new IamStack(app, "GitHubActionsDeployer", {});
const dbStack = new DBStack(app, "DBStack", {});
new BackendStack(app, "BackendStack", {
  env,
  userTable: dbStack.userTable,
  groupTable: dbStack.groupTable,
  modelTable: dbStack.modelTable,
  userJobOrderTable: dbStack.userJobOrderTable,
  jobOrderTable: dbStack.jobOrderTable,
  tagTable: dbStack.tagTable,
  funcTable: dbStack.funcTable,
  loggingTable: dbStack.loggingTable,
});
new FrontendStack(app, "FrontendStack", { env });
