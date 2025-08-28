export enum EventType {
    ORDER_PLACED = "order-placed",
    ORDER_CANCELLED = "order-cancelled",
    ORDER_SHIPPED = "order-shipped",
    PAYMENT_COMPLETED = "payment-completed",
    PAYMENT_FAILED = "payment-failed",
    PAYMENT_REFUNDED = "payment-refunded",
}

export class BaseEvent {
    public name: string;
    public createdAt: Date;
    public type: EventType;

    constructor(name: string, type: EventType, createdAt: Date) {
        this.name = name;
        this.type = type;
        this.createdAt = createdAt;
    }
}