import { OrderEmitter } from '../../src/emitters/order-emitter';
import { IObserver } from '../../src/interfaces/IObserver';
import { BaseEvent, EventType } from '../../src/events/base-event';
import { OrderPlacedEvent, OrderCancelledEvent, OrderShippedEvent } from '../../src/events/order-events';

// Mock observer for testing
class MockObserver implements IObserver {
    public handledEvents: BaseEvent[] = [];
    
    handle(event: BaseEvent): void {
        this.handledEvents.push(event);
    }
}

describe('OrderEmitter', () => {
    let orderEmitter: OrderEmitter;
    let observer1: MockObserver;
    let observer2: MockObserver;

    beforeEach(() => {
        orderEmitter = OrderEmitter.getInstance();
        observer1 = new MockObserver();
        observer2 = new MockObserver();
        
        // Clear any existing subscriptions
        orderEmitter.unsubscribeFromOrderPlaced(observer1);
        orderEmitter.unsubscribeFromOrderPlaced(observer2);
        orderEmitter.unsubscribeFromOrderCancelled(observer1);
        orderEmitter.unsubscribeFromOrderCancelled(observer2);
        orderEmitter.unsubscribeFromOrderShipped(observer1);
        orderEmitter.unsubscribeFromOrderShipped(observer2);
    });

    describe('getInstance', () => {
        it('should return the same instance (singleton)', () => {
            const instance1 = OrderEmitter.getInstance();
            const instance2 = OrderEmitter.getInstance();
            expect(instance1).toBe(instance2);
        });
    });

    describe('subscribeToOrderPlaced', () => {
        it('should subscribe observer to order placed events', () => {
            orderEmitter.subscribeToOrderPlaced(observer1);
            expect(orderEmitter.hasOrderObservers()).toBe(true);
        });

        it('should allow multiple observers for order placed events', () => {
            orderEmitter.subscribeToOrderPlaced(observer1);
            orderEmitter.subscribeToOrderPlaced(observer2);
            expect(orderEmitter.hasOrderObservers()).toBe(true);
        });
    });

    describe('subscribeToOrderCancelled', () => {
        it('should subscribe observer to order cancelled events', () => {
            orderEmitter.subscribeToOrderCancelled(observer1);
            expect(orderEmitter.hasOrderObservers()).toBe(true);
        });
    });

    describe('subscribeToOrderShipped', () => {
        it('should subscribe observer to order shipped events', () => {
            orderEmitter.subscribeToOrderShipped(observer1);
            expect(orderEmitter.hasOrderObservers()).toBe(true);
        });
    });

    describe('emitOrderPlaced', () => {
        it('should emit order placed event to subscribed observers', () => {
            orderEmitter.subscribeToOrderPlaced(observer1);
            orderEmitter.subscribeToOrderPlaced(observer2);
            
            const orderId = 'Order #12345';
            orderEmitter.emitOrderPlaced(orderId);
            
            expect(observer1.handledEvents).toHaveLength(1);
            expect(observer2.handledEvents).toHaveLength(1);
            
            const event1 = observer1.handledEvents[0] as OrderPlacedEvent;
            const event2 = observer2.handledEvents[0] as OrderPlacedEvent;
            
            expect(event1).toBeInstanceOf(OrderPlacedEvent);
            expect(event1.orderId).toBe(orderId);
            expect(event1.type).toBe(EventType.ORDER_PLACED);
            expect(event1.name).toBe('order-placed');
            
            expect(event2).toBeInstanceOf(OrderPlacedEvent);
            expect(event2.orderId).toBe(orderId);
        });

        it('should not emit to unsubscribed observers', () => {
            orderEmitter.subscribeToOrderPlaced(observer1);
            orderEmitter.unsubscribeFromOrderPlaced(observer1);
            
            orderEmitter.emitOrderPlaced('Order #12345');
            
            expect(observer1.handledEvents).toHaveLength(0);
        });
    });

    describe('emitOrderCancelled', () => {
        it('should emit order cancelled event to subscribed observers', () => {
            orderEmitter.subscribeToOrderCancelled(observer1);
            
            const orderId = 'Order #12346';
            const reason = 'Customer requested cancellation';
            orderEmitter.emitOrderCancelled(orderId, reason);
            
            expect(observer1.handledEvents).toHaveLength(1);
            
            const event = observer1.handledEvents[0] as OrderCancelledEvent;
            expect(event).toBeInstanceOf(OrderCancelledEvent);
            expect(event.orderId).toBe(orderId);
            expect(event.reason).toBe(reason);
            expect(event.type).toBe(EventType.ORDER_CANCELLED);
            expect(event.name).toBe('order-cancelled');
        });
    });

    describe('emitOrderShipped', () => {
        it('should emit order shipped event to subscribed observers', () => {
            orderEmitter.subscribeToOrderShipped(observer1);
            
            const orderId = 'Order #12347';
            const trackingNumber = 'TRK123456789';
            orderEmitter.emitOrderShipped(orderId, trackingNumber);
            
            expect(observer1.handledEvents).toHaveLength(1);
            
            const event = observer1.handledEvents[0] as OrderShippedEvent;
            expect(event).toBeInstanceOf(OrderShippedEvent);
            expect(event.orderId).toBe(orderId);
            expect(event.trackingNumber).toBe(trackingNumber);
            expect(event.type).toBe(EventType.ORDER_SHIPPED);
            expect(event.name).toBe('order-shipped');
        });
    });

    describe('unsubscribeFromOrderPlaced', () => {
        it('should unsubscribe observer from order placed events', () => {
            orderEmitter.subscribeToOrderPlaced(observer1);
            orderEmitter.unsubscribeFromOrderPlaced(observer1);
            
            orderEmitter.emitOrderPlaced('Order #12345');
            expect(observer1.handledEvents).toHaveLength(0);
        });
    });

    describe('unsubscribeFromOrderCancelled', () => {
        it('should unsubscribe observer from order cancelled events', () => {
            orderEmitter.subscribeToOrderCancelled(observer1);
            orderEmitter.unsubscribeFromOrderCancelled(observer1);
            
            orderEmitter.emitOrderCancelled('Order #12346', 'Reason');
            expect(observer1.handledEvents).toHaveLength(0);
        });
    });

    describe('unsubscribeFromOrderShipped', () => {
        it('should unsubscribe observer from order shipped events', () => {
            orderEmitter.subscribeToOrderShipped(observer1);
            orderEmitter.unsubscribeFromOrderShipped(observer1);
            
            orderEmitter.emitOrderShipped('Order #12347', 'TRK123');
            expect(observer1.handledEvents).toHaveLength(0);
        });
    });

    describe('hasOrderObservers', () => {
        it('should return false when no observers are subscribed', () => {
            UnsubscribeAllObservers(orderEmitter);
            expect(orderEmitter.hasOrderObservers()).toBe(false);
        });

        it('should return true when any order observer is subscribed', () => {
            orderEmitter.subscribeToOrderPlaced(observer1);
            expect(orderEmitter.hasOrderObservers()).toBe(true);
        });

        it('should return true when order cancelled observer is subscribed', () => {
            orderEmitter.subscribeToOrderCancelled(observer1);
            expect(orderEmitter.hasOrderObservers()).toBe(true);
        });

        it('should return true when order shipped observer is subscribed', () => {
            orderEmitter.subscribeToOrderShipped(observer1);
            expect(orderEmitter.hasOrderObservers()).toBe(true);
        });

        it('should return false when all observers are unsubscribed', () => {
            UnsubscribeAllObservers(orderEmitter);
            orderEmitter.subscribeToOrderPlaced(observer1);
            orderEmitter.unsubscribeFromOrderPlaced(observer1);
            expect(orderEmitter.hasOrderObservers()).toBe(false);
        });
    });

    describe('event isolation', () => {
        it('should not affect other event types when subscribing to order placed', () => {
            orderEmitter.subscribeToOrderPlaced(observer1);
            orderEmitter.subscribeToOrderCancelled(observer2);
            
            orderEmitter.emitOrderPlaced('Order #12345');
            
            expect(observer1.handledEvents).toHaveLength(1);
            expect(observer2.handledEvents).toHaveLength(0);
        });

        it('should not affect other event types when subscribing to order cancelled', () => {
            orderEmitter.subscribeToOrderPlaced(observer1);
            orderEmitter.subscribeToOrderCancelled(observer2);
            
            orderEmitter.emitOrderCancelled('Order #12346', 'Reason');
            
            expect(observer1.handledEvents).toHaveLength(0);
            expect(observer2.handledEvents).toHaveLength(1);
        });
    });

    function UnsubscribeAllObservers(orderEmitter: OrderEmitter): void {
        orderEmitter.unsubscribeFromOrderPlaced(observer1);
        orderEmitter.unsubscribeFromOrderCancelled(observer1);
        orderEmitter.unsubscribeFromOrderShipped(observer1);
        orderEmitter.unsubscribeFromOrderPlaced(observer2);
        orderEmitter.unsubscribeFromOrderCancelled(observer2);
        orderEmitter.unsubscribeFromOrderShipped(observer2);
    }
});
