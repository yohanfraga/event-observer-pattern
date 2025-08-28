import { BaseEvent } from '../events/base-event';
import { IObserver } from '../interfaces/IObserver';

export abstract class BaseEmitter {
    private observers: Map<string, IObserver[]> = new Map();

    protected subscribe(eventType: string, observer: IObserver): void {
        if (!this.observers.has(eventType)) {
            this.observers.set(eventType, []);
        }
        this.observers.get(eventType)!.push(observer);
    }

    protected unsubscribe(eventType: string, observer: IObserver): void {
        const eventObservers = this.observers.get(eventType);
        if (eventObservers) {
            const index = eventObservers.indexOf(observer);
            if (index > -1) {
                eventObservers.splice(index, 1);
            }
        }
    }

    protected emit(event: BaseEvent): void {
        const eventType = event.type;
        const observers = this.observers.get(eventType);
        
        if (observers) {
            observers.forEach(observer => {
                try {
                    observer.handle(event);
                } catch (error) {
                    console.error(`Error handling event ${eventType}:`, error);
                }
            });
        }
    }

    protected getObservers(eventType: string): IObserver[] {
        return this.observers.get(eventType) || [];
    }

    protected hasObservers(eventType: string): boolean {
        const observers = this.observers.get(eventType);
        return observers ? observers.length > 0 : false;
    }
}
