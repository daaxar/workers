const { DynamoDBClient, PutItemCommand } = require("@aws-sdk/client-dynamodb");

const tableName = process.env.HELLO_TABLE_NAME || "hello-world-values";
const endpoint = process.env.DYNAMO_ENDPOINT || "http://localhost:8000";
const region = process.env.AWS_REGION || "us-east-1";

const tenantId = process.env.TENANT_ID || "tenant-local";
const key = process.env.HELLO_KEY || "greeting";
const value = process.env.HELLO_VALUE || "Hola mundo";

const client = new DynamoDBClient({ region, endpoint });

const seed = async () => {
  await client.send(
    new PutItemCommand({
      TableName: tableName,
      Item: {
        tenantId: { S: tenantId },
        key: { S: key },
        value: { S: value }
      }
    })
  );
  console.log(`Seeded ${tableName} for tenant ${tenantId} with key ${key}`);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
