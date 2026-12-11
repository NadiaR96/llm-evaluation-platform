import { execSync } from "node:child_process";

const openapiUrl = process.env.OPENAPI_URL ?? "http://127.0.0.1:8000/openapi.json";
const outputFile = "./src/lib/api/generated/openapi.ts";

execSync(`npx openapi-typescript ${openapiUrl} -o ${outputFile}`, {
  stdio: "inherit",
});
