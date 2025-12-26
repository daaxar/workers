require("ts-node/register");
require("tsconfig-paths/register");

const { handler } = require("../funcs/aws-hello-world/src/handler");

process.env.HELLO_TABLE_NAME =
  process.env.HELLO_TABLE_NAME || "hello-world-values";
process.env.DYNAMO_ENDPOINT =
  process.env.DYNAMO_ENDPOINT || "http://localhost:8000";

const method = (process.env.METHOD || "GET").toUpperCase();
const tenantId = process.env.TENANT_ID || "tenant-local";
const key = process.env.HELLO_KEY || "greeting";
const value = process.env.HELLO_VALUE || "Hola mundo";

const buildEvent = () => {
  if (method === "POST") {
    return {
      headers: {
        "x-tenant-id": tenantId
      },
      body: JSON.stringify({ key, value }),
      requestContext: { http: { method } }
    };
  }

  return {
    headers: {
      "x-tenant-id": tenantId
    },
    queryStringParameters: { key },
    requestContext: { http: { method: "GET" } }
  };
};

const run = async () => {
  const response = await handler(buildEvent());
  console.log("Response:", response.statusCode, response.body);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
