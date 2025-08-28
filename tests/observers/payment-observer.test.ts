import { PaymentObserver } from '../../src/observers/payment-observer';
import { PaymentService } from '../../src/services/payment-service';
import { OrderPlacedEvent } from '../../src/events/order-events';
import { BaseEvent, EventType } from '../../src/events/base-event';

// Mock PaymentService
jest.mock('../../src/services/payment-service');
const MockPaymentService = PaymentService as jest.MockedClass<typeof PaymentService>;

describe('PaymentObserver', () => {
    let paymentObserver: PaymentObserver;
    let mockPaymentService: jest.Mocked<PaymentService>;

    beforeEach(() => {
        jest.clearAllMocks();
        mockPaymentService = new MockPaymentService() as jest.Mocked<PaymentService>;
        paymentObserver = new PaymentObserver(mockPaymentService);
    });

    describe('constructor', () => {
        it('should create PaymentObserver with PaymentService dependency', () => {
            expect(paymentObserver).toBeInstanceOf(PaymentObserver);
        });
    });

    describe('handle - OrderPlacedEvent', () => {
        it('should start payment for order placed event', () => {
            const orderId = 'Order #12345';
            const event = new OrderPlacedEvent(orderId, new Date());
            
            paymentObserver.handle(event);
            
            expect(mockPaymentService.startPayment).toHaveBeenCalledWith(orderId);
        });

        it('should handle OrderPlacedEvent with correct event type', () => {
            const event = new OrderPlacedEvent('Order #12345', new Date());
            expect(event.type).toBe(EventType.ORDER_PLACED);
            
            paymentObserver.handle(event);
            
            expect(mockPaymentService.startPayment).toHaveBeenCalledTimes(1);
        });

        it('should extract orderId correctly from OrderPlacedEvent', () => {
            const orderId = 'Order #67890';
            const event = new OrderPlacedEvent(orderId, new Date());
            
            paymentObserver.handle(event);
            
            expect(mockPaymentService.startPayment).toHaveBeenCalledWith(orderId);
        });
    });

    describe('handle - other event types', () => {
        it('should not start payment for non-OrderPlacedEvent events', () => {
            // Create a mock event that is not OrderPlacedEvent
            const otherEvent = {
                name: 'other-event',
                type: EventType.PAYMENT_COMPLETED,
                createdAt: new Date()
            } as BaseEvent;
            
            paymentObserver.handle(otherEvent);
            
            expect(mockPaymentService.startPayment).not.toHaveBeenCalled();
        });

        it('should not start payment for events with different type', () => {
            const event = {
                name: 'order-placed',
                type: EventType.PAYMENT_FAILED,
                createdAt: new Date()
            } as BaseEvent;
            
            paymentObserver.handle(event);
            
            expect(mockPaymentService.startPayment).not.toHaveBeenCalled();
        });
    });

    describe('event type checking', () => {
        it('should only process OrderPlacedEvent instances', () => {
            const orderPlacedEvent = new OrderPlacedEvent('Order #12345', new Date());
            const nonOrderEvent = {
                name: 'test-event',
                type: EventType.ORDER_PLACED,
                createdAt: new Date()
            } as BaseEvent;
            
            paymentObserver.handle(orderPlacedEvent);
            paymentObserver.handle(nonOrderEvent);
            
            // Should only call startPayment once for the actual OrderPlacedEvent instance
            expect(mockPaymentService.startPayment).toHaveBeenCalledTimes(1);
            expect(mockPaymentService.startPayment).toHaveBeenCalledWith('Order #12345');
        });
    });

    describe('multiple order events', () => {
        it('should handle multiple OrderPlacedEvent events correctly', () => {
            const order1 = new OrderPlacedEvent('Order #12345', new Date());
            const order2 = new OrderPlacedEvent('Order #12346', new Date());
            const order3 = new OrderPlacedEvent('Order #12347', new Date());
            
            paymentObserver.handle(order1);
            paymentObserver.handle(order2);
            paymentObserver.handle(order3);
            
            expect(mockPaymentService.startPayment).toHaveBeenCalledTimes(3);
            expect(mockPaymentService.startPayment).toHaveBeenNthCalledWith(1, 'Order #12345');
            expect(mockPaymentService.startPayment).toHaveBeenNthCalledWith(2, 'Order #12346');
            expect(mockPaymentService.startPayment).toHaveBeenNthCalledWith(3, 'Order #12347');
        });
    });

    describe('error handling', () => {
        it('should handle payment service errors gracefully', () => {
            const event = new OrderPlacedEvent('Order #12345', new Date());
            mockPaymentService.startPayment.mockImplementation(() => {
                throw new Error('Payment service error');
            });
            
            // Should not throw error
            expect(() => paymentObserver.handle(event)).not.toThrow();
        });
    });

    describe('event data integrity', () => {
        it('should preserve orderId when starting payment', () => {
            const orderId = 'Special-Order-123';
            const event = new OrderPlacedEvent(orderId, new Date());
            
            paymentObserver.handle(event);
            
            expect(mockPaymentService.startPayment).toHaveBeenCalledWith(orderId);
        });

        it('should handle orderId with special characters', () => {
            const orderId = 'Order#123-ABC_XYZ';
            const event = new OrderPlacedEvent(orderId, new Date());
            
            paymentObserver.handle(event);
            
            expect(mockPaymentService.startPayment).toHaveBeenCalledWith(orderId);
        });
    });
});
