# E-Commerce System - Full Stack Engineering Assignment

A simplified e-commerce system built with .NET 9 (backend) and Next.js (frontend), demonstrating service-oriented architecture with event-driven communication.

## Architecture

The system consists of:

- **Order Service** - Manages order creation and validation
- **Inventory Service** - Manages product inventory and stock levels
- **Notification Service** - Sends user notifications for order status changes
- **Frontend App** - React + Next.js UI for placing and tracking orders

## Technology Stack

### Backend
- .NET 9 (ASP.NET Core Web API with Minimal APIs)
- RabbitMQ (Message Broker)
- PostgreSQL (Database per service)
- MassTransit (Messaging framework)
- Entity Framework Core

### Frontend
- Next.js 16+ (App Router)
- React 19
- TypeScript
- Axios (HTTP client)
- Tailwind CSS
- shadcn/ui (component library built on Radix UI)

## Project Structure

```
e-commerce/
├── backend/
│   ├── src/
│   │   ├── Services/
│   │   │   ├── OrderService/
│   │   │   ├── InventoryService/
│   │   │   └── NotificationService/
│   │   └── Shared/
│   │       ├── Contracts/      # Event/Command DTOs
│   │       └── Common/         # Shared utilities
│   ├── tests/
│   └── backend.sln
├── frontend/
├── docker-compose.yml
└── README.md
```

## Prerequisites

- .NET 9 SDK
- Docker and Docker Compose
- pnpm (for frontend)

## Getting Started

### Running with Docker Compose

```bash
docker-compose up --build
```

This will start:
- RabbitMQ (port 15672 for management UI, port 5672 for AMQP)
- PostgreSQL databases for Order (port 5432) and Inventory (port 5433) services
- All three backend services (Order: 5003, Inventory: 5004, Notification: 5005)
- Frontend (port 3000)

### Running Locally (Development)

#### Backend Services

```bash
cd backend
dotnet restore
dotnet run --project src/Services/OrderService
dotnet run --project src/Services/InventoryService
dotnet run --project src/Services/NotificationService
```

#### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

## Environment Variables

### Backend Services

Configuration is managed via `appsettings.json` files in each service. For Docker, environment variables override these settings:

**Order Service:**
- `ConnectionStrings__OrderDb` - PostgreSQL connection string
- `RabbitMQ__HostName`, `RabbitMQ__Port`, `RabbitMQ__UserName`, `RabbitMQ__Password` - RabbitMQ configuration

**Inventory Service:**
- `ConnectionStrings__InventoryDb` - PostgreSQL connection string
- `RabbitMQ__HostName`, `RabbitMQ__Port`, `RabbitMQ__UserName`, `RabbitMQ__Password` - RabbitMQ configuration

**Notification Service:**
- `RabbitMQ__HostName`, `RabbitMQ__Port`, `RabbitMQ__UserName`, `RabbitMQ__Password` - RabbitMQ configuration

### Frontend

Create a `.env.local` file (optional, defaults provided):
- `NEXT_PUBLIC_ORDER_API_URL` - Order Service API URL (default: `http://localhost:5003`)
- `NEXT_PUBLIC_INVENTORY_API_URL` - Inventory Service API URL (default: `http://localhost:5004`)

## API Endpoints

### Order Service
- `POST /api/orders` - Create a new order
- `GET /api/orders` - Get all orders
- `GET /api/orders/{id}` - Get order details
- `PUT /api/orders/{id}/deliver` - Mark order as delivered

### Inventory Service
- `GET /api/products` - List all products
- `GET /api/products/{id}` - Get product details

### Notification Service
- `GET /health` - Health check endpoint
- Note: Notifications are currently logged to the service console. The service consumes events from RabbitMQ and logs notification messages for order status changes.

## Message Flow

1. Frontend creates order → Order Service
2. Order Service publishes `OrderCreated` event
3. Inventory Service consumes `OrderCreated`, checks stock
4. Inventory Service publishes `InventoryUpdated` or `OutOfStock` event
5. Order Service updates order status based on inventory response
6. Notification Service sends notifications for status changes

## Development Status

✅ **Implemented** - The system is fully functional with:
- Complete order management (create, view, list, mark as delivered)
- Product inventory management with stock tracking
- Event-driven communication via RabbitMQ and MassTransit
- Notification service consuming events and logging notifications
- Full-stack frontend with order and product management UI


