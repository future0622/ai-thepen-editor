#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import "source-map-support/register";
import { BackendStack } from "../lib/backend-stack";
import { EcrStack } from "../lib/ecr-stack";
import { FrontendStack } from "../lib/frontend-stack";
import { getEnv } from "../lib/getEnv";
import { IamStack } from "../lib/iam-stack";

const env = getEnv();

const app = new cdk.App();
new EcrStack(app, "EcrStack", {});
new IamStack(app, "GitHubActionsDeployer", {});
new BackendStack(app, "BackendStack", { env });
new FrontendStack(app, "FrontendStack", { env });
