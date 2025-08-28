import { BaseEvent } from "../events/base-event";
import { OrderPlacedEvent } from "../events/order-events";
import { IObserver } from "../interfaces/IObserver";
import { PaymentService } from "../services/payment-service";

export class PaymentObserver implements IObserver {
    private paymentService: PaymentService;

    constructor(paymentService: PaymentService) {
        this.paymentService = paymentService;
    }

    handle(event: BaseEvent): void {
        if (event instanceof OrderPlacedEvent) {
            this.paymentService.startPayment(event.orderId);
        }
    }
}