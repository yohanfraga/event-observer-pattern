import { BaseEmitter } from './base-emitter';
import { EventType } from '../events/base-event';
import { OrderCancelledEvent, OrderPlacedEvent, OrderShippedEvent } from '../events/order-events';
import { IObserver } from '../interfaces/IObserver';

export class OrderEmitter extends BaseEmitter {
    private static instance: OrderEmitter;

    public static getInstance(): OrderEmitter {
        if (!OrderEmitter.instance) {
            OrderEmitter.instance = new OrderEmitter();
        }
        return OrderEmitter.instance;
    }

    public subscribeToOrderPlaced(observer: IObserver): void {
        this.subscribe(EventType.ORDER_PLACED, observer);
    }

    public subscribeToOrderCancelled(observer: IObserver): void {
        this.subscribe(EventType.ORDER_CANCELLED, observer);
    }

    public subscribeToOrderShipped(observer: IObserver): void {
        this.subscribe(EventType.ORDER_SHIPPED, observer);
    }

    public emitOrderPlaced(orderId: string): void {
        const event = new OrderPlacedEvent(orderId, new Date());
        console.log(`Event emitted: ${event.name} - ${event.orderId}`);
        this.emit(event);
    }

    public emitOrderCancelled(orderId: string, reason: string): void {
        const event = new OrderCancelledEvent(orderId, reason, new Date());
        console.log(`Event emitted: ${event.name} - ${event.orderId}`);
        this.emit(event);
    }

    public emitOrderShipped(orderId: string, trackingNumber: string): void {
        const event = new OrderShippedEvent(orderId, trackingNumber, new Date());
        console.log(`Event emitted: ${event.name} - ${event.orderId}`);
        this.emit(event);
    }

    public unsubscribeFromOrderPlaced(observer: IObserver): void {
        this.unsubscribe(EventType.ORDER_PLACED, observer);
    }

    public unsubscribeFromOrderCancelled(observer: IObserver): void {
        this.unsubscribe(EventType.ORDER_CANCELLED, observer);
    }

    public unsubscribeFromOrderShipped(observer: IObserver): void {
        this.unsubscribe(EventType.ORDER_SHIPPED, observer);
    }

    public hasOrderObservers(): boolean {
        return this.hasObservers(EventType.ORDER_PLACED) ||
               this.hasObservers(EventType.ORDER_CANCELLED) ||
               this.hasObservers(EventType.ORDER_SHIPPED);
    }
}


