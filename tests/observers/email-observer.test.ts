import { EmailObserver } from '../../src/observers/email-observer';
import { EmailService } from '../../src/services/email-service';
import { OrderPlacedEvent, OrderCancelledEvent, OrderShippedEvent } from '../../src/events/order-events';
import { PaymentCompletedEvent } from '../../src/events/payment-events';
import { EventType } from '../../src/events/base-event';

// Mock EmailService
jest.mock('../../src/services/email-service');
const MockEmailService = EmailService as jest.MockedClass<typeof EmailService>;

describe('EmailObserver', () => {
    let emailObserver: EmailObserver;
    let mockEmailService: jest.Mocked<EmailService>;

    beforeEach(() => {
        jest.clearAllMocks();
        mockEmailService = new MockEmailService() as jest.Mocked<EmailService>;
        emailObserver = new EmailObserver(mockEmailService);
    });

    describe('constructor', () => {
        it('should create EmailObserver with EmailService dependency', () => {
            expect(emailObserver).toBeInstanceOf(EmailObserver);
        });
    });

    describe('handle - OrderPlacedEvent', () => {
        it('should send email for order placed event', () => {
            const orderId = 'Order #12345';
            const event = new OrderPlacedEvent(orderId, new Date());
            
            emailObserver.handle(event);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledWith(
                `Sending email for order placed - orderId: ${orderId}`
            );
        });

        it('should handle OrderPlacedEvent with correct event type', () => {
            const event = new OrderPlacedEvent('Order #12345', new Date());
            expect(event.type).toBe(EventType.ORDER_PLACED);
            
            emailObserver.handle(event);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(1);
        });
    });

    describe('handle - PaymentCompletedEvent', () => {
        it('should send email for payment completed event', () => {
            const paymentId = 'Payment #67890';
            const event = new PaymentCompletedEvent(paymentId, new Date());
            
            emailObserver.handle(event);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledWith(
                `Sending email for payment completed - paymentId: ${paymentId}`
            );
        });

        it('should handle PaymentCompletedEvent with correct event type', () => {
            const event = new PaymentCompletedEvent('Payment #67890', new Date());
            expect(event.type).toBe(EventType.PAYMENT_COMPLETED);
            
            emailObserver.handle(event);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(1);
        });
    });

    describe('handle - OrderCancelledEvent', () => {
        it('should send email for order cancelled event', () => {
            const orderId = 'Order #12346';
            const reason = 'Customer requested cancellation';
            const event = new OrderCancelledEvent(orderId, reason, new Date());
            
            emailObserver.handle(event);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledWith(
                `Sending email for order cancelled - orderId: ${orderId}, reason: ${reason}`
            );
        });

        it('should handle OrderCancelledEvent with correct event type', () => {
            const event = new OrderCancelledEvent('Order #12346', 'Reason', new Date());
            expect(event.type).toBe(EventType.ORDER_CANCELLED);
            
            emailObserver.handle(event);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(1);
        });
    });

    describe('handle - OrderShippedEvent', () => {
        it('should send email for order shipped event', () => {
            const orderId = 'Order #12347';
            const trackingNumber = 'TRK123456789';
            const event = new OrderShippedEvent(orderId, trackingNumber, new Date());
            
            emailObserver.handle(event);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledWith(
                `Sending email for order shipped - orderId: ${orderId}, trackingNumber: ${trackingNumber}`
            );
        });

        it('should handle OrderShippedEvent with correct event type', () => {
            const event = new OrderShippedEvent('Order #12347', 'TRK123', new Date());
            expect(event.type).toBe(EventType.ORDER_SHIPPED);
            
            emailObserver.handle(event);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(1);
        });
    });

    describe('handle - unsupported event types', () => {
        it('should log message for unsupported event types', () => {
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
            
            // Create a mock event with unsupported type
            const unsupportedEvent = {
                name: 'unsupported-event',
                type: 'unsupported-type' as EventType,
                createdAt: new Date()
            };
            
            emailObserver.handle(unsupportedEvent as any);
            
            expect(consoleSpy).toHaveBeenCalledWith('Event type unsupported-type not supported');
            
            consoleSpy.mockRestore();
        });

        it('should not call email service for unsupported event types', () => {
            const unsupportedEvent = {
                name: 'unsupported-event',
                type: 'unsupported-type' as EventType,
                createdAt: new Date()
            };
            
            emailObserver.handle(unsupportedEvent as any);
            
            expect(mockEmailService.sendEmail).not.toHaveBeenCalled();
        });
    });

    describe('event handling isolation', () => {
        it('should handle multiple different event types correctly', () => {
            const orderPlacedEvent = new OrderPlacedEvent('Order #12345', new Date());
            const paymentCompletedEvent = new PaymentCompletedEvent('Payment #67890', new Date());
            const orderCancelledEvent = new OrderCancelledEvent('Order #12346', 'Reason', new Date());
            
            emailObserver.handle(orderPlacedEvent);
            emailObserver.handle(paymentCompletedEvent);
            emailObserver.handle(orderCancelledEvent);
            
            expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(3);
            expect(mockEmailService.sendEmail).toHaveBeenNthCalledWith(1, 
                'Sending email for order placed - orderId: Order #12345'
            );
            expect(mockEmailService.sendEmail).toHaveBeenNthCalledWith(2, 
                'Sending email for payment completed - paymentId: Payment #67890'
            );
            expect(mockEmailService.sendEmail).toHaveBeenNthCalledWith(3, 
                'Sending email for order cancelled - orderId: Order #12346, reason: Reason'
            );
        });
    });

    describe('error handling', () => {
        it('should handle email service errors gracefully', () => {
            const event = new OrderPlacedEvent('Order #12345', new Date());
            mockEmailService.sendEmail.mockImplementation(() => {
                throw new Error('Email service error');
            });
            
            // Should not throw error
            expect(() => emailObserver.handle(event)).not.toThrow();
        });
    });
});
