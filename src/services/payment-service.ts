import { PaymentEmitter } from "../emitters/payment-emitter";

export class PaymentService {
    public startPayment(orderId: string): void {
        console.log(`Payment started for order: ${orderId}`);

        setTimeout(() => {
            console.log(`Payment completed for order: ${orderId}`);
            const paymentEmitter = PaymentEmitter.getInstance();
            paymentEmitter.emitPaymentCompleted(orderId);
        }, 100);
    }
} 