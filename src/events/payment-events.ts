import { BaseEvent, EventType } from "./base-event";

export class PaymentCompletedEvent extends BaseEvent {
    public paymentId: string;

    constructor(paymentId: string, createdAt: Date) {
        super("payment-completed", EventType.PAYMENT_COMPLETED, createdAt);
        this.paymentId = paymentId;
    }
}

export class PaymentFailedEvent extends BaseEvent {
    public paymentId: string;
    public reason: string;

    constructor(paymentId: string, reason: string, createdAt: Date) {
        super('payment-failed', EventType.PAYMENT_FAILED, createdAt);
        this.paymentId = paymentId;
        this.reason = reason;
    }
}

export class PaymentRefundedEvent extends BaseEvent {
    public paymentId: string;
    public amount: number;

    constructor(paymentId: string, amount: number, createdAt: Date) {
        super('payment-refunded', EventType.PAYMENT_REFUNDED, createdAt);
        this.paymentId = paymentId;
        this.amount = amount;
    }
}