import { Stack, type StackProps, aws_ecr as ecr } from "aws-cdk-lib";
import type { Construct } from "constructs";

export class EcrStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    new ecr.Repository(this, "EcrRepository", {
      repositoryName: "pen-editor-api",
    });
    new ecr.Repository(this, "ComfyuiEcrRepository", {
      repositoryName: "custom-comfyui-ecs",
    });
  }
}
