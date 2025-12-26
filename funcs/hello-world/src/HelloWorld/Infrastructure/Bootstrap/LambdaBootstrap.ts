import { HelloWorldService } from "@repo/hello-world";
import { DynamoHelloRepository } from "../Persistence/DynamoHelloRepository";
import { ConsoleEventBus } from "../UI/Controller/ConsoleEventBus";
import { createHelloWorldHandler } from "../UI/Controller/HelloWorldHandler";

export const createLambdaHandler = () => {
  const tableName = process.env.HELLO_TABLE_NAME;
  if (!tableName) {
    throw new Error("HELLO_TABLE_NAME is required");
  }

  const repository = new DynamoHelloRepository({
    tableName,
    endpoint: process.env.DYNAMO_ENDPOINT
  });
  const eventBus = new ConsoleEventBus();
  const service = new HelloWorldService(repository, eventBus);

  return createHelloWorldHandler(service);
};
