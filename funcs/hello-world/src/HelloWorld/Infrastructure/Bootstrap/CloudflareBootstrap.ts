import { HelloWorldService } from "@repo/hello-world";
import { DurableObjectHelloRepository } from "../Persistence/DurableObjectHelloRepository";
import { ConsoleEventBus } from "../UI/Controller/ConsoleEventBus";

export const createCloudflareService = (state: DurableObjectState) => {
  const repository = new DurableObjectHelloRepository(state.storage);
  const eventBus = new ConsoleEventBus();
  return new HelloWorldService(repository, eventBus);
};
