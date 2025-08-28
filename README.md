# Event Observer Pattern

A Node.js TypeScript project implementing the Observer pattern with specialized domain emitters for managing business events across the application.

## 🏗️ Project Structure

```
src/
├── emitters/                    # Domain-specific event emitters
│   ├── base-emitter.ts         # Abstract base emitter class
│   ├── order-emitter.ts        # Order domain event emitter
│   └── payment-emitter.ts      # Payment domain event emitter
├── events/                      # Event classes and types
│   ├── base-event.ts           # Base event class and EventType enum
│   ├── order-events.ts         # Order-related event classes
│   └── payment-events.ts       # Payment-related event classes
├── observers/                   # Event observers
│   ├── email-observer.ts       # Email notification observer
│   └── payment-observer.ts     # Payment processing observer
├── services/                    # Business logic services
│   ├── email-service.ts        # Email service implementation
│   ├── order-service.ts        # Order service implementation
│   └── payment-service.ts      # Payment service implementation
├── interfaces/                  # TypeScript interfaces
│   └── IObserver.ts            # Observer interface
└── index.ts                     # Main application entry point
```

## ✨ Key Features

- **Domain-Specific Emitters**: Specialized emitters for different business domains (Order, Payment)
- **Observer Pattern**: Clean separation between event emission and handling
- **Singleton Pattern**: Each domain emitter maintains singleton instances
- **Type Safety**: Full TypeScript support with proper interfaces and types
- **Modular Architecture**: Clear separation of concerns between emitters, observers, and services
- **Event-Driven Design**: Asynchronous event processing with proper error handling

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Application
```bash
# Development mode with auto-reload
npm run dev

# Build and run production
npm run build
npm start
```

### 3. Run Tests
```bash
npm test
npm run test:watch
```

## 📖 Usage Examples

### Domain Emitters

Each domain has its own specialized emitter that extends the base emitter:

```typescript
// Get domain-specific emitters
const orderEmitter = OrderEmitter.getInstance();
const paymentEmitter = PaymentEmitter.getInstance();

// Subscribe observers to domain events
orderEmitter.subscribeToOrderPlaced(emailObserver);
orderEmitter.subscribeToOrderCancelled(emailObserver);
orderEmitter.subscribeToOrderShipped(emailObserver);

paymentEmitter.subscribeToPaymentCompleted(emailObserver);
paymentEmitter.subscribeToPaymentFailed(emailObserver);
```

### Event Emission

Emit domain-specific events with simple, intuitive methods:

```typescript
// Order events
orderEmitter.emitOrderPlaced('Order #12345');
orderEmitter.emitOrderCancelled('Order #12346', 'Customer requested cancellation');
orderEmitter.emitOrderShipped('Order #12347', 'TRK123456789');

// Payment events
paymentEmitter.emitPaymentCompleted('Payment #67890');
paymentEmitter.emitPaymentFailed('Payment #67891', 'Insufficient funds');
```

### Observer Pattern

Observers handle events and delegate to appropriate services:

```typescript
// Create services
const emailService = new EmailService();
const paymentService = new PaymentService();

// Create observers that use services
const emailObserver = new EmailObserver(emailService);
const paymentObserver = new PaymentObserver(paymentService);

// Subscribe observers to events
orderEmitter.subscribeToOrderPlaced(emailObserver);
orderEmitter.subscribeToOrderPlaced(paymentObserver);
```

## 🏛️ Architecture Overview

### Base Emitter
The `BaseEmitter` abstract class provides the core event management functionality:
- Event subscription and unsubscription
- Event emission to registered observers
- Observer management and querying

### Domain Emitters
Each domain emitter extends `BaseEmitter` and provides:
- Domain-specific event subscription methods
- Domain-specific event emission methods
- Singleton pattern for consistent state management
- Type-safe event handling

### Observers
Observers implement the `IObserver` interface and:
- Handle incoming events
- Delegate business logic to appropriate services
- Maintain separation of concerns
- Provide error handling and logging

### Services
Services contain the actual business logic:
- Email notifications
- Payment processing
- Order management
- Database operations

## 🔧 Configuration

The project uses TypeScript with strict configuration:

- **Target**: ES2020
- **Module**: CommonJS
- **Strict Mode**: Enabled
- **Path Mapping**: Configured for clean imports
- **Source Maps**: Enabled for debugging

## 🧪 Testing

The project includes Jest configuration for testing:
- TypeScript support with ts-jest
- Coverage reporting
- Watch mode for development
- Path mapping support

## 📝 Adding New Features

### 1. New Event Types
Add to `EventType` enum in `base-event.ts`:
```typescript
export enum EventType {
    // ... existing types
    NEW_EVENT_TYPE = "new-event-type"
}
```

### 2. New Event Classes
Create event classes extending `BaseEvent`:
```typescript
export class NewEvent extends BaseEvent {
    public customProperty: string;
    
    constructor(customProperty: string, createdAt: Date) {
        super("new-event", EventType.NEW_EVENT_TYPE, createdAt);
        this.customProperty = customProperty;
    }
}
```

### 3. New Domain Emitter
Create specialized emitter extending `BaseEmitter`:
```typescript
export class NewDomainEmitter extends BaseEmitter {
    private static instance: NewDomainEmitter;
    
    public static getInstance(): NewDomainEmitter {
        if (!NewDomainEmitter.instance) {
            NewDomainEmitter.instance = new NewDomainEmitter();
        }
        return NewDomainEmitter.instance;
    }
    
    // Domain-specific methods...
}
```

### 4. New Observers
Implement `IObserver` interface:
```typescript
export class NewObserver implements IObserver {
    handle(event: BaseEvent): void {
        // Handle the event
    }
}
```

## 👨‍💻 Author

**Yohan Fraga Santos** - [yohanfragasantos@gmail.com](mailto:yohanfragasantos@gmail.com)

---

*This project demonstrates a clean, maintainable implementation of the Observer pattern with domain-specific event management in Node.js and TypeScript.*
