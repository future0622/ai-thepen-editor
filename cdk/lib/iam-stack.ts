// Reference: https://dev.classmethod.jp/articles/cdk-githubactions-oidc-iam-role/
import { GithubActionsIdentityProvider, GithubActionsRole } from "aws-cdk-github-oidc";
import { Duration, Stack, type StackProps } from "aws-cdk-lib";
import * as iam from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";

class GitHubActionsDeployer extends Construct {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    const provider = new GithubActionsIdentityProvider(this, "GithubProvider");
    const role = new GithubActionsRole(this, "DeployRole", {
      provider: provider,
      owner: "thepen-inc",
      repo: "pen-editor-app",
      roleName: "DeployRole",
      maxSessionDuration: Duration.hours(2),
    });

    const comfyuiRole = new GithubActionsRole(this, "ComfyuiEcrDeployRole", {
      provider: provider,
      owner: "thepen-inc",
      repo: "custom-comfyui",
      roleName: "ComfyuiEcrDeployRole",
      maxSessionDuration: Duration.hours(2),
    });

    // TODO: Restrict the permissions
    role.addManagedPolicy(iam.ManagedPolicy.fromAwsManagedPolicyName("AdministratorAccess"));
    comfyuiRole.addManagedPolicy(iam.ManagedPolicy.fromAwsManagedPolicyName("AdministratorAccess"));
  }
}

export class IamStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    new GitHubActionsDeployer(this, "GitHubActionsDeployer");
  }
}
