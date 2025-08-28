import { BaseEvent } from "../events/base-event";

export interface IObserver {
    handle(event: BaseEvent): void;
}