# AWS CDK

## Development + Deployment

1. Prepare AWS profile.
    * https://docs.aws.amazon.com/cdk/v2/guide/getting_started.html#getting_started_auth
2. Set environment variables.
    * `AUTH0_DOMAIN`
    * `AUTH0_CLIENT_ID`
    * `AUTH0_CLIENT_SECRET`
    * `REPLICATE_API_TOKEN`
    * `AWS_ACCESS_KEY_ID`
    * `AWS_SECRET_ACCESS_KEY`
    * `AWS_REGION_NAME`
    * `AWS_S3_BUCKET_NAME`
    * `COMFYUI_SERVER_ADDRESS`
    * `ENV`
        * `dev` or `prod`
3. Edit CDK
4. Check the diff
    * `yarn run cdk -- diff --profile YOUR_PROFILE --all`
5. Deploy
    * `yarn run cdk -- deploy --profile YOUR_PROFILE --all`

## Bootstrap

We must bootstrap CDK when we want to use new AWS environment (AWS account / region).

This operation is executed by hand.

When you need to setup to the new AWS environment, please refer the following steps.

1. Prepare AWS profile.
    * https://docs.aws.amazon.com/cdk/v2/guide/getting_started.html#getting_started_auth
2. Run bootstrap command.
    * `yarn run cdk -- bootstrap aws://ACCOUNT-NUM/REGION --profile YOUR_PROFILE`
