import { OrderEmitter } from '../src/emitters/order-emitter';
import { PaymentEmitter } from '../src/emitters/payment-emitter';
import { EmailObserver } from '../src/observers/email-observer';
import { PaymentObserver } from '../src/observers/payment-observer';
import { EmailService } from '../src/services/email-service';
import { PaymentService } from '../src/services/payment-service';
import { OrderPlacedEvent, OrderCancelledEvent, OrderShippedEvent } from '../src/events/order-events';
import { PaymentCompletedEvent, PaymentFailedEvent } from '../src/events/payment-events';
import { EventType } from '../src/events/base-event';

// Mock services
jest.mock('../src/services/email-service');
jest.mock('../src/services/payment-service');

const MockEmailService = EmailService as jest.MockedClass<typeof EmailService>;
const MockPaymentService = PaymentService as jest.MockedClass<typeof PaymentService>;

describe('Event Observer Pattern Integration', () => {
    let orderEmitter: OrderEmitter;
    let paymentEmitter: PaymentEmitter;
    let emailObserver: EmailObserver;
    let paymentObserver: PaymentObserver;
    let mockEmailService: jest.Mocked<EmailService>;
    let mockPaymentService: jest.Mocked<PaymentService>;

    beforeEach(() => {
        jest.clearAllMocks();
        
        // Create mock services
        mockEmailService = new MockEmailService() as jest.Mocked<EmailService>;
        mockPaymentService = new MockPaymentService() as jest.Mocked<PaymentService>;
        
        // Create observers
        emailObserver = new EmailObserver(mockEmailService);
        paymentObserver = new PaymentObserver(mockPaymentService);
        
        // Get emitter instances
        orderEmitter = OrderEmitter.getInstance();
        paymentEmitter = PaymentEmitter.getInstance();
        
        // Clear any existing subscriptions
        orderEmitter.unsubscribeFromOrderPlaced(emailObserver);
        orderEmitter.unsubscribeFromOrderPlaced(paymentObserver);
        orderEmitter.unsubscribeFromOrderCancelled(emailObserver);
        orderEmitter.unsubscribeFromOrderShipped(emailObserver);
        paymentEmitter.unsubscribeFromPaymentCompleted(emailObserver);
    });

    describe('Complete Order Flow', () => {
        it('should handle complete order lifecycle with multiple observers', () => {
            // Subscribe observers to order events
            orderEmitter.subscribeToOrderPlaced(emailObserver);
            orderEmitter.subscribeToOrderPlaced(paymentObserver);
            orderEmitter.subscribeToOrderCancelled(emailObserver);
            orderEmitter.subscribeToOrderShipped(emailObserver);
            
            // Subscribe email observer to payment events
            paymentEmitter.subscribeToPaymentCompleted(emailObserver);
            
            // Emit order placed event
            const orderId = 'Order #12345';
            orderEmitter.emitOrderPlaced(orderId);
            
            // Verify email observer was notified
            expect(mockEmailService.sendEmail).toHaveBeenCalledWith(
                `Sending email for order placed - orderId: ${orderId}`
            );
            
            // Verify payment observer was notified and started payment
            expect(mockPaymentService.startPayment).toHaveBeenCalledWith(orderId);
            
            // Simulate payment completion
            paymentEmitter.emitPaymentCompleted(orderId);
            
            // Verify email was sent for payment completion
            expect(mockEmailService.sendEmail).toHaveBeenCalledWith(
                `Sending email for payment completed - paymentId: ${orderId}`
            );
            
            // Emit order shipped event
            const trackingNumber = 'TRK123456789';
            orderEmitter.emitOrderShipped(orderId, trackingNumber);
            
            // Verify email was sent for order shipped
            expect(mockEmailService.sendEmail).toHaveBeenCalledWith(
                `Sending email for order shipped - orderId: ${orderId}, trackingNumber: ${trackingNumber}`
            );
            
            // Verify total email calls
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(3);
            expect(mockPaymentService.startPayment).toHaveBeenCalledTimes(1);
        });

        it('should handle order cancellation flow', () => {
            // Subscribe to order cancellation
            orderEmitter.subscribeToOrderCancelled(emailObserver);
            
            const orderId = 'Order #12346';
            const reason = 'Customer requested cancellation';
            
            orderEmitter.emitOrderCancelled(orderId, reason);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledWith(
                `Sending email for order cancelled - orderId: ${orderId}, reason: ${reason}`
            );
        });
    });

    describe('Payment Flow', () => {
        it('should handle payment success and failure scenarios', () => {
            // Subscribe to payment events
            paymentEmitter.subscribeToPaymentCompleted(emailObserver);
            paymentEmitter.subscribeToPaymentFailed(emailObserver);
            
            // Test payment success
            const paymentId1 = 'Payment #67890';
            paymentEmitter.emitPaymentCompleted(paymentId1);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledWith(
                `Sending email for payment completed - paymentId: ${paymentId1}`
            );
            
            // Test payment failure
            const paymentId2 = 'Payment #67891';
            const failureReason = 'Insufficient funds';
            paymentEmitter.emitPaymentFailed(paymentId2, failureReason);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledWith(
                `Sending email for payment failed - paymentId: ${paymentId2}, reason: ${failureReason}`
            );
            
            // Verify total calls
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(2);
        });
    });

    describe('Observer Isolation', () => {
        it('should not interfere between different observers', () => {
            // Subscribe email observer to order events
            orderEmitter.subscribeToOrderPlaced(emailObserver);
            orderEmitter.subscribeToOrderCancelled(emailObserver);
            
            // Subscribe payment observer only to order placed
            orderEmitter.subscribeToOrderPlaced(paymentObserver);
            
            // Emit order placed event
            orderEmitter.emitOrderPlaced('Order #12345');
            
            // Both observers should be notified
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(1);
            expect(mockPaymentService.startPayment).toHaveBeenCalledTimes(1);
            
            // Emit order cancelled event
            orderEmitter.emitOrderCancelled('Order #12345', 'Reason');
            
            // Only email observer should be notified
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(2);
            expect(mockPaymentService.startPayment).toHaveBeenCalledTimes(1);
        });
    });

    describe('Event Type Handling', () => {
        it('should correctly route events based on their types', () => {
            // Subscribe to all order event types
            orderEmitter.subscribeToOrderPlaced(emailObserver);
            orderEmitter.subscribeToOrderCancelled(emailObserver);
            orderEmitter.subscribeToOrderShipped(emailObserver);
            
            // Subscribe to payment events
            paymentEmitter.subscribeToPaymentCompleted(emailObserver);
            paymentEmitter.subscribeToPaymentFailed(emailObserver);
            
            // Emit different event types
            const orderId = 'Order #12345';
            
            orderEmitter.emitOrderPlaced(orderId);
            orderEmitter.emitOrderCancelled(orderId, 'Reason');
            orderEmitter.emitOrderShipped(orderId, 'TRK123');
            paymentEmitter.emitPaymentCompleted(orderId);
            paymentEmitter.emitPaymentFailed(orderId, 'Failure');
            
            // Verify all events were handled
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(5);
            
            // Verify correct event handling order
            const calls = mockEmailService.sendEmail.mock.calls;
            expect(calls[0][0]).toContain('order placed');
            expect(calls[1][0]).toContain('order cancelled');
            expect(calls[2][0]).toContain('order shipped');
            expect(calls[3][0]).toContain('payment completed');
            expect(calls[4][0]).toContain('payment failed');
        });
    });

    describe('Singleton Pattern', () => {
        it('should maintain state across different parts of the application', () => {
            // Get emitters from different parts
            const orderEmitter1 = OrderEmitter.getInstance();
            const orderEmitter2 = OrderEmitter.getInstance();
            const paymentEmitter1 = PaymentEmitter.getInstance();
            const paymentEmitter2 = PaymentEmitter.getInstance();
            
            // Verify they are the same instances
            expect(orderEmitter1).toBe(orderEmitter2);
            expect(paymentEmitter1).toBe(paymentEmitter2);
            
            // Subscribe to events on one instance
            orderEmitter1.subscribeToOrderPlaced(emailObserver);
            paymentEmitter1.subscribeToPaymentCompleted(emailObserver);
            
            // Verify subscriptions are visible on other instances
            expect(orderEmitter2.hasOrderObservers()).toBe(true);
            expect(paymentEmitter2.hasPaymentObservers()).toBe(true);
            
            // Emit events from different instances
            orderEmitter2.emitOrderPlaced('Order #12345');
            paymentEmitter2.emitPaymentCompleted('Payment #67890');
            
            // Verify observers were notified
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(2);
        });
    });

    describe('Error Handling', () => {
        it('should continue processing when individual observers fail', () => {
            // Create a failing observer
            const failingObserver = {
                handle: jest.fn().mockImplementation(() => {
                    throw new Error('Observer failed');
                })
            };
            
            // Subscribe both working and failing observers
            orderEmitter.subscribeToOrderPlaced(emailObserver);
            orderEmitter.subscribeToOrderPlaced(failingObserver as any);
            
            // Emit event
            orderEmitter.emitOrderPlaced('Order #12345');
            
            // Working observer should still be notified
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(1);
            
            // Failing observer should have been called (but failed)
            expect(failingObserver.handle).toHaveBeenCalledTimes(1);
        });
    });
});
