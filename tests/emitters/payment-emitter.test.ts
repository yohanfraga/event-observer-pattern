import { PaymentEmitter } from '../../src/emitters/payment-emitter';
import { IObserver } from '../../src/interfaces/IObserver';
import { BaseEvent, EventType } from '../../src/events/base-event';
import { PaymentCompletedEvent, PaymentFailedEvent, PaymentRefundedEvent } from '../../src/events/payment-events';

// Mock observer for testing
class MockObserver implements IObserver {
    public handledEvents: BaseEvent[] = [];
    
    handle(event: BaseEvent): void {
        this.handledEvents.push(event);
    }
}

describe('PaymentEmitter', () => {
    let paymentEmitter: PaymentEmitter;
    let observer1: MockObserver;
    let observer2: MockObserver;

    beforeEach(() => {
        paymentEmitter = PaymentEmitter.getInstance();
        observer1 = new MockObserver();
        observer2 = new MockObserver();
        
        // Clear any existing subscriptions
        paymentEmitter.unsubscribeFromPaymentCompleted(observer1);
        paymentEmitter.unsubscribeFromPaymentCompleted(observer2);
    });

    describe('getInstance', () => {
        it('should return the same instance (singleton)', () => {
            const instance1 = PaymentEmitter.getInstance();
            const instance2 = PaymentEmitter.getInstance();
            expect(instance1).toBe(instance2);
        });
    });

    describe('subscribeToPaymentCompleted', () => {
        it('should subscribe observer to payment completed events', () => {
            paymentEmitter.subscribeToPaymentCompleted(observer1);
            expect(paymentEmitter.hasPaymentObservers()).toBe(true);
        });

        it('should allow multiple observers for payment completed events', () => {
            paymentEmitter.subscribeToPaymentCompleted(observer1);
            paymentEmitter.subscribeToPaymentCompleted(observer2);
            expect(paymentEmitter.hasPaymentObservers()).toBe(true);
        });
    });

    describe('subscribeToPaymentFailed', () => {
        it('should subscribe observer to payment failed events', () => {
            paymentEmitter.subscribeToPaymentFailed(observer1);
            expect(paymentEmitter.hasPaymentObservers()).toBe(true);
        });
    });

    describe('subscribeToPaymentRefunded', () => {
        it('should subscribe observer to payment refunded events', () => {
            paymentEmitter.subscribeToPaymentRefunded(observer1);
            expect(paymentEmitter.hasPaymentObservers()).toBe(true);
        });
    });

    describe('emitPaymentCompleted', () => {
        it('should emit payment completed event to subscribed observers', () => {
            paymentEmitter.subscribeToPaymentCompleted(observer1);
            paymentEmitter.subscribeToPaymentCompleted(observer2);
            
            const paymentId = 'Payment #67890';
            paymentEmitter.emitPaymentCompleted(paymentId);
            
            expect(observer1.handledEvents).toHaveLength(1);
            expect(observer2.handledEvents).toHaveLength(1);
            
            const event1 = observer1.handledEvents[0] as PaymentCompletedEvent;
            const event2 = observer2.handledEvents[0] as PaymentCompletedEvent;
            
            expect(event1).toBeInstanceOf(PaymentCompletedEvent);
            expect(event1.paymentId).toBe(paymentId);
            expect(event1.type).toBe(EventType.PAYMENT_COMPLETED);
            expect(event1.name).toBe('payment-completed');
            
            expect(event2).toBeInstanceOf(PaymentCompletedEvent);
            expect(event2.paymentId).toBe(paymentId);
        });

        it('should not emit to unsubscribed observers', () => {
            paymentEmitter.subscribeToPaymentCompleted(observer1);
            paymentEmitter.unsubscribeFromPaymentCompleted(observer1);
            
            paymentEmitter.emitPaymentCompleted('Payment #67890');
            
            expect(observer1.handledEvents).toHaveLength(0);
        });
    });

    describe('emitPaymentFailed', () => {
        it('should emit payment failed event to subscribed observers', () => {
            paymentEmitter.subscribeToPaymentFailed(observer1);
            
            const paymentId = 'Payment #67891';
            const reason = 'Insufficient funds';
            paymentEmitter.emitPaymentFailed(paymentId, reason);
            
            expect(observer1.handledEvents).toHaveLength(1);
            
            const event = observer1.handledEvents[0] as PaymentFailedEvent;
            expect(event).toBeInstanceOf(PaymentFailedEvent);
            expect(event.paymentId).toBe(paymentId);
            expect(event.reason).toBe(reason);
            expect(event.type).toBe(EventType.PAYMENT_FAILED);
            expect(event.name).toBe('payment-failed');
        });
    });

    describe('emitPaymentRefunded', () => {
        it('should emit payment refunded event to subscribed observers', () => {
            paymentEmitter.subscribeToPaymentRefunded(observer1);
            
            const paymentId = 'Payment #67892';
            const amount = 99.99;
            paymentEmitter.emitPaymentRefunded(paymentId, amount);
            
            expect(observer1.handledEvents).toHaveLength(1);
            
            const event = observer1.handledEvents[0] as PaymentRefundedEvent;
            expect(event).toBeInstanceOf(PaymentRefundedEvent);
            expect(event.paymentId).toBe(paymentId);
            expect(event.amount).toBe(amount);
            expect(event.type).toBe(EventType.PAYMENT_REFUNDED);
            expect(event.name).toBe('payment-refunded');
        });
    });

    describe('unsubscribeFromPaymentCompleted', () => {
        it('should unsubscribe observer from payment completed events', () => {
            paymentEmitter.subscribeToPaymentCompleted(observer1);
            paymentEmitter.unsubscribeFromPaymentCompleted(observer1);
            
            paymentEmitter.emitPaymentCompleted('Payment #67890');
            expect(observer1.handledEvents).toHaveLength(0);
        });
    });

    describe('hasPaymentObservers', () => {
        it('should return false when no observers are subscribed', () => {
            UnsubscribeAllObservers(paymentEmitter);
            expect(paymentEmitter.hasPaymentObservers()).toBe(false);
        });

        it('should return true when payment completed observer is subscribed', () => {
            paymentEmitter.subscribeToPaymentCompleted(observer1);
            expect(paymentEmitter.hasPaymentObservers()).toBe(true);
        });

        it('should return true when payment failed observer is subscribed', () => {
            paymentEmitter.subscribeToPaymentFailed(observer1);
            expect(paymentEmitter.hasPaymentObservers()).toBe(true);
        });

        it('should return true when payment refunded observer is subscribed', () => {
            paymentEmitter.subscribeToPaymentRefunded(observer1);
            expect(paymentEmitter.hasPaymentObservers()).toBe(true);
        });

        it('should return false when all observers are unsubscribed', () => {
            UnsubscribeAllObservers(paymentEmitter);
            paymentEmitter.subscribeToPaymentCompleted(observer1);
            paymentEmitter.unsubscribeFromPaymentCompleted(observer1);
            expect(paymentEmitter.hasPaymentObservers()).toBe(false);
        });
    });

    describe('event isolation', () => {
        it('should not affect other event types when subscribing to payment completed', () => {
            paymentEmitter.subscribeToPaymentCompleted(observer1);
            paymentEmitter.subscribeToPaymentFailed(observer2);
            
            paymentEmitter.emitPaymentCompleted('Payment #67890');
            
            expect(observer1.handledEvents).toHaveLength(1);
            expect(observer2.handledEvents).toHaveLength(0);
        });

        it('should not affect other event types when subscribing to payment failed', () => {
            paymentEmitter.subscribeToPaymentCompleted(observer1);
            paymentEmitter.subscribeToPaymentFailed(observer2);
            
            paymentEmitter.emitPaymentFailed('Payment #67891', 'Reason');
            
            expect(observer1.handledEvents).toHaveLength(0);
            expect(observer2.handledEvents).toHaveLength(1);
        });

        it('should not affect other event types when subscribing to payment refunded', () => {
            paymentEmitter.subscribeToPaymentCompleted(observer1);
            paymentEmitter.subscribeToPaymentRefunded(observer2);
            
            paymentEmitter.emitPaymentRefunded('Payment #67892', 99.99);
            
            expect(observer1.handledEvents).toHaveLength(0);
            expect(observer2.handledEvents).toHaveLength(1);
        });
    });

    describe('multiple event subscriptions', () => {
        it('should handle observer subscribed to multiple payment event types', () => {
            paymentEmitter.subscribeToPaymentCompleted(observer1);
            paymentEmitter.subscribeToPaymentFailed(observer1);
            paymentEmitter.subscribeToPaymentRefunded(observer1);
            
            paymentEmitter.emitPaymentCompleted('Payment #67890');
            paymentEmitter.emitPaymentFailed('Payment #67891', 'Reason');
            paymentEmitter.emitPaymentRefunded('Payment #67892', 99.99);
            
            expect(observer1.handledEvents).toHaveLength(3);
            
            const completedEvent = observer1.handledEvents[0] as PaymentCompletedEvent;
            const failedEvent = observer1.handledEvents[1] as PaymentFailedEvent;
            const refundedEvent = observer1.handledEvents[2] as PaymentRefundedEvent;
            
            expect(completedEvent.type).toBe(EventType.PAYMENT_COMPLETED);
            expect(failedEvent.type).toBe(EventType.PAYMENT_FAILED);
            expect(refundedEvent.type).toBe(EventType.PAYMENT_REFUNDED);
        });
    });

    function UnsubscribeAllObservers(paymentEmitter: PaymentEmitter): void {
        paymentEmitter.unsubscribeFromPaymentCompleted(observer1);
        paymentEmitter.unsubscribeFromPaymentFailed(observer1);
        paymentEmitter.unsubscribeFromPaymentRefunded(observer1);
        paymentEmitter.unsubscribeFromPaymentCompleted(observer2);
        paymentEmitter.unsubscribeFromPaymentFailed(observer2);
        paymentEmitter.unsubscribeFromPaymentRefunded(observer2);
    }
});
