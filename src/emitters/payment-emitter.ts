import { PaymentCompletedEvent, PaymentFailedEvent, PaymentRefundedEvent } from '../events/payment-events';
import { IObserver } from '../interfaces/IObserver';
import { EventType } from '../events/base-event';
import { BaseEmitter } from './base-emitter';

export class PaymentEmitter extends BaseEmitter {
    private static instance: PaymentEmitter;

    public static getInstance(): PaymentEmitter {
        if (!PaymentEmitter.instance) {
            PaymentEmitter.instance = new PaymentEmitter();
        }
        return PaymentEmitter.instance;
    }

    public subscribeToPaymentCompleted(observer: IObserver): void {
        this.subscribe(EventType.PAYMENT_COMPLETED, observer);
    }

    public subscribeToPaymentFailed(observer: IObserver): void {
        this.subscribe(EventType.PAYMENT_FAILED, observer);
    }

    public subscribeToPaymentRefunded(observer: IObserver): void {
        this.subscribe('payment-refunded', observer);
    }

    public emitPaymentCompleted(paymentId: string): void {
        const event = new PaymentCompletedEvent(paymentId, new Date());
        console.log(`Event emitted: ${event.name} - ${event.paymentId}`);
        this.emit(event);
    }

    public emitPaymentFailed(paymentId: string, reason: string): void {
        const event = new PaymentFailedEvent(paymentId, reason, new Date());
        console.log(`Event emitted: ${event.name} - ${event.paymentId}`);
        this.emit(event);
    }

    public emitPaymentRefunded(paymentId: string, amount: number): void {
        const event = new PaymentRefundedEvent(paymentId, amount, new Date());
        console.log(`Event emitted: ${event.name} - ${event.paymentId}`);
        this.emit(event);
    }

    public unsubscribeFromPaymentCompleted(observer: IObserver): void {
        this.unsubscribe(EventType.PAYMENT_COMPLETED, observer);
    }

    public unsubscribeFromPaymentFailed(observer: IObserver): void {
        this.unsubscribe(EventType.PAYMENT_FAILED, observer);
    }

    public unsubscribeFromPaymentRefunded(observer: IObserver): void {
        this.unsubscribe(EventType.PAYMENT_REFUNDED, observer);
    }

    public hasPaymentObservers(): boolean {
        return this.hasObservers(EventType.PAYMENT_COMPLETED) ||
               this.hasObservers(EventType.PAYMENT_FAILED) ||
               this.hasObservers('payment-refunded');
    }
}
