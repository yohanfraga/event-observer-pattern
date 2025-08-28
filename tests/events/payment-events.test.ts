import { PaymentCompletedEvent, PaymentFailedEvent, PaymentRefundedEvent } from '../../src/events/payment-events';
import { EventType } from '../../src/events/base-event';

describe('Payment Events', () => {
    describe('PaymentCompletedEvent', () => {
        it('should create PaymentCompletedEvent with correct properties', () => {
            const paymentId = 'Payment #67890';
            const createdAt = new Date('2024-01-01T10:00:00Z');
            const event = new PaymentCompletedEvent(paymentId, createdAt);
            
            expect(event.paymentId).toBe(paymentId);
            expect(event.name).toBe('payment-completed');
            expect(event.type).toBe(EventType.PAYMENT_COMPLETED);
            expect(event.createdAt).toBe(createdAt);
        });

        it('should extend BaseEvent correctly', () => {
            const event = new PaymentCompletedEvent('Payment #67890', new Date());
            
            expect(event).toHaveProperty('name');
            expect(event).toHaveProperty('type');
            expect(event).toHaveProperty('createdAt');
            expect(event).toHaveProperty('paymentId');
        });

        it('should handle different payment ID formats', () => {
            const paymentIds = [
                'Payment #67890',
                'PAY-2024-001',
                '67890',
                'Special-Payment-ABC-123',
                'PAY_123_456_789'
            ];
            
            paymentIds.forEach(paymentId => {
                const event = new PaymentCompletedEvent(paymentId, new Date());
                expect(event.paymentId).toBe(paymentId);
            });
        });
    });

    describe('PaymentFailedEvent', () => {
        it('should create PaymentFailedEvent with correct properties', () => {
            const paymentId = 'Payment #67891';
            const reason = 'Insufficient funds';
            const createdAt = new Date('2024-01-01T11:00:00Z');
            const event = new PaymentFailedEvent(paymentId, reason, createdAt);
            
            expect(event.paymentId).toBe(paymentId);
            expect(event.reason).toBe(reason);
            expect(event.name).toBe('payment-failed');
            expect(event.type).toBe(EventType.PAYMENT_FAILED);
            expect(event.createdAt).toBe(createdAt);
        });

        it('should extend BaseEvent correctly', () => {
            const event = new PaymentFailedEvent('Payment #67891', 'Reason', new Date());
            
            expect(event).toHaveProperty('name');
            expect(event).toHaveProperty('type');
            expect(event).toHaveProperty('createdAt');
            expect(event).toHaveProperty('paymentId');
            expect(event).toHaveProperty('reason');
        });

        it('should handle different failure reasons', () => {
            const reasons = [
                'Insufficient funds',
                'Card expired',
                'Invalid card number',
                'Transaction declined',
                'Fraudulent activity',
                'Daily limit exceeded'
            ];
            
            reasons.forEach(reason => {
                const event = new PaymentFailedEvent('Payment #67891', reason, new Date());
                expect(event.reason).toBe(reason);
            });
        });
    });

    describe('PaymentRefundedEvent', () => {
        it('should create PaymentRefundedEvent with correct properties', () => {
            const paymentId = 'Payment #67892';
            const amount = 99.99;
            const createdAt = new Date('2024-01-01T12:00:00Z');
            const event = new PaymentRefundedEvent(paymentId, amount, createdAt);
            
            expect(event.paymentId).toBe(paymentId);
            expect(event.amount).toBe(amount);
            expect(event.name).toBe('payment-refunded');
            expect(event.type).toBe(EventType.PAYMENT_REFUNDED);
            expect(event.createdAt).toBe(createdAt);
        });

        it('should extend BaseEvent correctly', () => {
            const event = new PaymentRefundedEvent('Payment #67892', 99.99, new Date());
            
            expect(event).toHaveProperty('name');
            expect(event).toHaveProperty('type');
            expect(event).toHaveProperty('createdAt');
            expect(event).toHaveProperty('paymentId');
            expect(event).toHaveProperty('amount');
        });

        it('should handle different refund amounts', () => {
            const amounts = [
                0.01,
                1.00,
                99.99,
                1000.00,
                999999.99,
                0.00
            ];
            
            amounts.forEach(amount => {
                const event = new PaymentRefundedEvent('Payment #67892', amount, new Date());
                expect(event.amount).toBe(amount);
            });
        });

        it('should handle decimal precision correctly', () => {
            const event = new PaymentRefundedEvent('Payment #67892', 123.456789, new Date());
            expect(event.amount).toBe(123.456789);
        });
    });

    describe('Event Type Consistency', () => {
        it('should have consistent event types across all payment events', () => {
            const paymentCompletedEvent = new PaymentCompletedEvent('Payment #67890', new Date());
            const paymentFailedEvent = new PaymentFailedEvent('Payment #67891', 'Reason', new Date());
            const paymentRefundedEvent = new PaymentRefundedEvent('Payment #67892', 99.99, new Date());
            
            expect(paymentCompletedEvent.type).toBe(EventType.PAYMENT_COMPLETED);
            expect(paymentFailedEvent.type).toBe(EventType.PAYMENT_FAILED);
            expect(paymentRefundedEvent.type).toBe(EventType.PAYMENT_REFUNDED);
        });

        it('should have unique event names', () => {
            const paymentCompletedEvent = new PaymentCompletedEvent('Payment #67890', new Date());
            const paymentFailedEvent = new PaymentFailedEvent('Payment #67891', 'Reason', new Date());
            const paymentRefundedEvent = new PaymentRefundedEvent('Payment #67892', 99.99, new Date());
            
            const names = [
                paymentCompletedEvent.name,
                paymentFailedEvent.name,
                paymentRefundedEvent.name
            ];
            
            const uniqueNames = new Set(names);
            expect(uniqueNames.size).toBe(names.length);
        });
    });

    describe('Date Handling', () => {
        it('should preserve exact date when creating events', () => {
            const testDate = new Date('2024-01-01T10:30:45.123Z');
            
            const paymentCompletedEvent = new PaymentCompletedEvent('Payment #67890', testDate);
            const paymentFailedEvent = new PaymentFailedEvent('Payment #67891', 'Reason', testDate);
            const paymentRefundedEvent = new PaymentRefundedEvent('Payment #67892', 99.99, testDate);
            
            expect(paymentCompletedEvent.createdAt).toBe(testDate);
            expect(paymentFailedEvent.createdAt).toBe(testDate);
            expect(paymentRefundedEvent.createdAt).toBe(testDate);
        });

        it('should handle current date correctly', () => {
            const now = new Date();
            
            const paymentCompletedEvent = new PaymentCompletedEvent('Payment #67890', now);
            
            expect(paymentCompletedEvent.createdAt).toBe(now);
            expect(paymentCompletedEvent.createdAt.getTime()).toBeCloseTo(now.getTime(), -2);
        });
    });

    describe('Edge Cases', () => {
        it('should handle empty payment ID', () => {
            const event = new PaymentCompletedEvent('', new Date());
            expect(event.paymentId).toBe('');
        });

        it('should handle zero refund amount', () => {
            const event = new PaymentRefundedEvent('Payment #67892', 0, new Date());
            expect(event.amount).toBe(0);
        });

        it('should handle very large refund amounts', () => {
            const largeAmount = 999999999.99;
            const event = new PaymentRefundedEvent('Payment #67892', largeAmount, new Date());
            expect(event.amount).toBe(largeAmount);
        });

        it('should handle very small refund amounts', () => {
            const smallAmount = 0.001;
            const event = new PaymentRefundedEvent('Payment #67892', smallAmount, new Date());
            expect(event.amount).toBe(smallAmount);
        });
    });
});
