import { OrderEmitter } from './emitters/order-emitter';
import { PaymentEmitter } from './emitters/payment-emitter';
import { EmailObserver } from './observers/email-observer';
import { PaymentObserver } from './observers/payment-observer';
import { EmailService } from './services/email-service';
import { PaymentService } from './services/payment-service';


const emailService = new EmailService();
const paymentService = new PaymentService();

const emailObserver = new EmailObserver(emailService);
const paymentObserver = new PaymentObserver(paymentService);

const orderEmitter = OrderEmitter.getInstance();
const paymentEmitter = PaymentEmitter.getInstance();

orderEmitter.subscribeToOrderPlaced(emailObserver);
orderEmitter.subscribeToOrderCancelled(emailObserver);
orderEmitter.subscribeToOrderShipped(emailObserver);

orderEmitter.subscribeToOrderPlaced(paymentObserver);

paymentEmitter.subscribeToPaymentCompleted(emailObserver);

console.log('Emitting order placed event...');
orderEmitter.emitOrderPlaced('Order #12345');

console.log('Emitting order cancelled event...');
orderEmitter.emitOrderCancelled('Order #12346', 'Customer requested cancellation');

console.log('Emitting order shipped event...');
orderEmitter.emitOrderShipped('Order #12347', 'TRK123456789');

console.log('Has order observers:', orderEmitter.hasOrderObservers());
console.log('Has payment observers:', paymentEmitter.hasPaymentObservers());
