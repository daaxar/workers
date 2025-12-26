import type { DomainEventBus } from "../../Domain/Event/DomainEventBus";
import type { HelloRepository } from "../../Domain/Repository/HelloRepository";
import type {
  GetHelloRequest,
  GetHelloResponse
} from "../UseCase/Find/DTO/GetHelloDTO";
import type {
  SetHelloRequest,
  SetHelloResponse
} from "../UseCase/Create/DTO/SetHelloDTO";
import { getHelloValue } from "../UseCase/Find/getHelloValue";
import { setHelloValue } from "../UseCase/Create/setHelloValue";

export class HelloWorldService {
  constructor(
    private readonly repository: HelloRepository,
    private readonly eventBus: DomainEventBus
  ) {}

  getHello(request: GetHelloRequest): Promise<GetHelloResponse> {
    return getHelloValue(this.repository, request);
  }

  setHello(request: SetHelloRequest): Promise<SetHelloResponse> {
    return setHelloValue(this.repository, this.eventBus, request);
  }
}
