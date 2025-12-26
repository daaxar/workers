import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand
} from "@aws-sdk/lib-dynamodb";
import { HelloRepository } from "@repo/hello-world-domain";

export class DynamoHelloRepository implements HelloRepository {
  private readonly docClient: DynamoDBDocumentClient;
  private readonly tableName: string;

  constructor(params: {
    tableName: string;
    client?: DynamoDBClient;
    endpoint?: string;
  }) {
    this.tableName = params.tableName;
    const client =
      params.client ??
      new DynamoDBClient({
        endpoint: params.endpoint,
        credentials: params.endpoint
          ? {
              accessKeyId: "local",
              secretAccessKey: "local"
            }
          : undefined
      });
    this.docClient = DynamoDBDocumentClient.from(client, {
      marshallOptions: { removeUndefinedValues: true }
    });
  }

  async getByKey(tenantId: string, key: string) {
    const result = await this.docClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: {
          tenantId,
          key
        }
      })
    );

    if (!result.Item) {
      return null;
    }

    return {
      tenantId: result.Item.tenantId as string,
      key: result.Item.key as string,
      value: result.Item.value as string
    };
  }

  async setValue(tenantId: string, key: string, value: string) {
    await this.docClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          tenantId,
          key,
          value
        }
      })
    );
  }
}
