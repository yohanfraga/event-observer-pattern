import { BaseEvent, EventType } from "../events/base-event";
import { OrderCancelledEvent, OrderPlacedEvent, OrderShippedEvent } from "../events/order-events";
import { PaymentCompletedEvent } from "../events/payment-events";
import { IObserver } from "../interfaces/IObserver";
import { EmailService } from "../services/email-service";

export class EmailObserver implements IObserver {
    private emailService: EmailService;

    constructor(emailService: EmailService) {
        this.emailService = emailService;
    }

    handle(event: BaseEvent): void {
        switch (event.type) {
            case EventType.ORDER_PLACED:
                if (event instanceof OrderPlacedEvent) {
                    this.emailService.sendEmail(`Sending email for order placed - orderId: ${event.orderId}`);
                }
                break;
            case EventType.PAYMENT_COMPLETED:
                if (event instanceof PaymentCompletedEvent) {
                    this.emailService.sendEmail(`Sending email for payment completed - paymentId: ${event.paymentId}`);
                }
                break;
            case EventType.ORDER_CANCELLED:
                if (event instanceof OrderCancelledEvent) {
                    this.emailService.sendEmail(`Sending email for order cancelled - orderId: ${event.orderId}, reason: ${event.reason}`);
                }
                break;
            case EventType.ORDER_SHIPPED:
                if (event instanceof OrderShippedEvent) {
                    this.emailService.sendEmail(`Sending email for order shipped - orderId: ${event.orderId}, trackingNumber: ${event.trackingNumber}`);
                }
                break;
            default:
                console.log(`Event type ${event.type} not supported`);
        }
    }
}