const {
  CreateTableCommand,
  DescribeTableCommand,
  DynamoDBClient
} = require("@aws-sdk/client-dynamodb");

const tableName = process.env.HELLO_TABLE_NAME || "hello-world-values";
const endpoint = process.env.DYNAMO_ENDPOINT || "http://localhost:8000";
const region = process.env.AWS_REGION || "us-east-1";

const credentials = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || "local",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "local"
};

const client = new DynamoDBClient({ region, endpoint, credentials });

const ensureTable = async () => {
  try {
    await client.send(new DescribeTableCommand({ TableName: tableName }));
    console.log(`Table already exists: ${tableName}`);
    return;
  } catch (error) {
    if (error.name !== "ResourceNotFoundException") {
      throw error;
    }
  }

  await client.send(
    new CreateTableCommand({
      TableName: tableName,
      BillingMode: "PAY_PER_REQUEST",
      AttributeDefinitions: [
        { AttributeName: "tenantId", AttributeType: "S" },
        { AttributeName: "key", AttributeType: "S" }
      ],
      KeySchema: [
        { AttributeName: "tenantId", KeyType: "HASH" },
        { AttributeName: "key", KeyType: "RANGE" }
      ]
    })
  );

  console.log(`Created table: ${tableName}`);
};

ensureTable().catch((error) => {
  console.error(error);
  process.exit(1);
});
