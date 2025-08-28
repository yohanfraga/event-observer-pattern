import { BaseEvent, EventType } from "./base-event";

export class OrderPlacedEvent extends BaseEvent {
    public orderId: string;

    constructor(orderId: string, createdAt: Date) {
        super("order-placed", EventType.ORDER_PLACED, createdAt);
        this.orderId = orderId;
    }
}

export class OrderShippedEvent extends BaseEvent {
    public orderId: string;
    public trackingNumber: string;

    constructor(orderId: string, trackingNumber: string, createdAt: Date) {
        super('order-shipped', EventType.ORDER_SHIPPED, createdAt);
        this.orderId = orderId;
        this.trackingNumber = trackingNumber;
    }
}

export class OrderCancelledEvent extends BaseEvent {
    public orderId: string;
    public reason: string;

    constructor(orderId: string, reason: string, createdAt: Date) {
        super('order-cancelled', EventType.ORDER_CANCELLED, createdAt);
        this.orderId = orderId;
        this.reason = reason;
    }
}