import { OrderPlacedEvent, OrderCancelledEvent, OrderShippedEvent } from '../../src/events/order-events';
import { EventType } from '../../src/events/base-event';

describe('Order Events', () => {
    describe('OrderPlacedEvent', () => {
        it('should create OrderPlacedEvent with correct properties', () => {
            const orderId = 'Order #12345';
            const createdAt = new Date('2024-01-01T10:00:00Z');
            const event = new OrderPlacedEvent(orderId, createdAt);
            
            expect(event.orderId).toBe(orderId);
            expect(event.name).toBe('order-placed');
            expect(event.type).toBe(EventType.ORDER_PLACED);
            expect(event.createdAt).toBe(createdAt);
        });

        it('should extend BaseEvent correctly', () => {
            const event = new OrderPlacedEvent('Order #12345', new Date());
            
            expect(event).toHaveProperty('name');
            expect(event).toHaveProperty('type');
            expect(event).toHaveProperty('createdAt');
            expect(event).toHaveProperty('orderId');
        });

        it('should handle different order ID formats', () => {
            const orderIds = [
                'Order #12345',
                'ORD-2024-001',
                '12345',
                'Special-Order-ABC-123'
            ];
            
            orderIds.forEach(orderId => {
                const event = new OrderPlacedEvent(orderId, new Date());
                expect(event.orderId).toBe(orderId);
            });
        });
    });

    describe('OrderCancelledEvent', () => {
        it('should create OrderCancelledEvent with correct properties', () => {
            const orderId = 'Order #12346';
            const reason = 'Customer requested cancellation';
            const createdAt = new Date('2024-01-01T11:00:00Z');
            const event = new OrderCancelledEvent(orderId, reason, createdAt);
            
            expect(event.orderId).toBe(orderId);
            expect(event.reason).toBe(reason);
            expect(event.name).toBe('order-cancelled');
            expect(event.type).toBe(EventType.ORDER_CANCELLED);
            expect(event.createdAt).toBe(createdAt);
        });

        it('should extend BaseEvent correctly', () => {
            const event = new OrderCancelledEvent('Order #12346', 'Reason', new Date());
            
            expect(event).toHaveProperty('name');
            expect(event).toHaveProperty('type');
            expect(event).toHaveProperty('createdAt');
            expect(event).toHaveProperty('orderId');
            expect(event).toHaveProperty('reason');
        });

        it('should handle different cancellation reasons', () => {
            const reasons = [
                'Customer requested cancellation',
                'Out of stock',
                'Payment failed',
                'Fraudulent order',
                'Duplicate order'
            ];
            
            reasons.forEach(reason => {
                const event = new OrderCancelledEvent('Order #12346', reason, new Date());
                expect(event.reason).toBe(reason);
            });
        });
    });

    describe('OrderShippedEvent', () => {
        it('should create OrderShippedEvent with correct properties', () => {
            const orderId = 'Order #12347';
            const trackingNumber = 'TRK123456789';
            const createdAt = new Date('2024-01-01T12:00:00Z');
            const event = new OrderShippedEvent(orderId, trackingNumber, createdAt);
            
            expect(event.orderId).toBe(orderId);
            expect(event.trackingNumber).toBe(trackingNumber);
            expect(event.name).toBe('order-shipped');
            expect(event.type).toBe(EventType.ORDER_SHIPPED);
            expect(event.createdAt).toBe(createdAt);
        });

        it('should extend BaseEvent correctly', () => {
            const event = new OrderShippedEvent('Order #12347', 'TRK123', new Date());
            
            expect(event).toHaveProperty('name');
            expect(event).toHaveProperty('type');
            expect(event).toHaveProperty('createdAt');
            expect(event).toHaveProperty('orderId');
            expect(event).toHaveProperty('trackingNumber');
        });

        it('should handle different tracking number formats', () => {
            const trackingNumbers = [
                'TRK123456789',
                '1Z999AA1234567890',
                '9400100000000000000000',
                'ABC123DEF456',
                '12345678901234567890'
            ];
            
            trackingNumbers.forEach(trackingNumber => {
                const event = new OrderShippedEvent('Order #12347', trackingNumber, new Date());
                expect(event.trackingNumber).toBe(trackingNumber);
            });
        });
    });

    describe('Event Type Consistency', () => {
        it('should have consistent event types across all order events', () => {
            const orderPlacedEvent = new OrderPlacedEvent('Order #12345', new Date());
            const orderCancelledEvent = new OrderCancelledEvent('Order #12346', 'Reason', new Date());
            const orderShippedEvent = new OrderShippedEvent('Order #12347', 'TRK123', new Date());
            
            expect(orderPlacedEvent.type).toBe(EventType.ORDER_PLACED);
            expect(orderCancelledEvent.type).toBe(EventType.ORDER_CANCELLED);
            expect(orderShippedEvent.type).toBe(EventType.ORDER_SHIPPED);
        });

        it('should have unique event names', () => {
            const orderPlacedEvent = new OrderPlacedEvent('Order #12345', new Date());
            const orderCancelledEvent = new OrderCancelledEvent('Order #12346', 'Reason', new Date());
            const orderShippedEvent = new OrderShippedEvent('Order #12347', 'TRK123', new Date());
            
            const names = [
                orderPlacedEvent.name,
                orderCancelledEvent.name,
                orderShippedEvent.name
            ];
            
            const uniqueNames = new Set(names);
            expect(uniqueNames.size).toBe(names.length);
        });
    });

    describe('Date Handling', () => {
        it('should preserve exact date when creating events', () => {
            const testDate = new Date('2024-01-01T10:30:45.123Z');
            
            const orderPlacedEvent = new OrderPlacedEvent('Order #12345', testDate);
            const orderCancelledEvent = new OrderCancelledEvent('Order #12346', 'Reason', testDate);
            const orderShippedEvent = new OrderShippedEvent('Order #12347', 'TRK123', testDate);
            
            expect(orderPlacedEvent.createdAt).toBe(testDate);
            expect(orderCancelledEvent.createdAt).toBe(testDate);
            expect(orderShippedEvent.createdAt).toBe(testDate);
        });

        it('should handle current date correctly', () => {
            const now = new Date();
            
            const orderPlacedEvent = new OrderPlacedEvent('Order #12345', now);
            
            expect(orderPlacedEvent.createdAt).toBe(now);
            expect(orderPlacedEvent.createdAt.getTime()).toBeCloseTo(now.getTime(), -2);
        });
    });
});
