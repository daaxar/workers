import { HelloWorldDurableObject } from "./HelloWorld/Infrastructure/UI/Controller/HelloWorldDurableObject";

export interface Env {
  HELLO_STORE: DurableObjectNamespace;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const objectId = env.HELLO_STORE.idFromName("global");
    const stub = env.HELLO_STORE.get(objectId);
    return stub.fetch(request);
  },
};

export { HelloWorldDurableObject };
