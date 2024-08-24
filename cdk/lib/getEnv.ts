import type { Environment } from "./types";

export function getEnv(): Environment {
  const env = process.env.ENV;
  if (env === "dev") {
    return env;
  }
  if (env === "prod") {
    return env;
  }
  throw new Error(`Invalid environment: ${env}`);
}
