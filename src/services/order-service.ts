import { OrderEmitter } from "@/emitters/order-emitter";

export class OrderService {
    public placeOrder(orderId: string): void {
        console.log(`Order placed: ${orderId}`);

        const orderEmitter = OrderEmitter.getInstance();
        orderEmitter.emitOrderPlaced(orderId);
    }

    public cancelOrder(orderId: string): void {
        console.log(`Order cancelled: ${orderId}`);

        const orderEmitter = OrderEmitter.getInstance();
        orderEmitter.emitOrderCancelled(orderId, "Cancelled by user");
    }

    public shipOrder(orderId: string, trackingNumber: string): void {
        console.log(`Order shipped: ${orderId} - ${trackingNumber}`);

        const orderEmitter = OrderEmitter.getInstance();
        orderEmitter.emitOrderShipped(orderId, trackingNumber);
    }
}