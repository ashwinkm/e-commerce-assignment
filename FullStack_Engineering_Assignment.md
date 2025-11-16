# Full-Stack Engineering Assignment

## Objective

The objective of this assessment is to design and implement a simplified
e-commerce system that demonstrates inter-service communication using a
message broker, event-driven architecture, and basic fault tolerance on
the backend, along with a clean, responsive, and functional frontend
interface built with React and Next.js. This assignment evaluates your
ability to work across the stack --- designing distributed backend
systems and delivering a production-quality frontend experience.

## Project Overview

You'll build a simplified e-commerce system using a service-oriented
architecture (SOA) with .NET Core 8+ on the backend and Next.js (React)
on the frontend. The system should consist of the following services:

• Order Service -- Manages order creation and validation.

• Inventory Service -- Manages product inventory and stock levels.

• Notification Service -- Sends user notifications for order status
changes.

• Frontend App (React + Next.js) -- Provides a UI for placing and
tracking orders.

## Backend Specifications

Order Service: Receives new order requests, validates them, and
publishes an OrderCreated event.

Inventory Service: Listens for OrderCreated events. Checks stock
availability, reduces inventory if in stock and publishes
InventoryUpdated or OutOfStock events accordingly.

Notification Service: Listens for InventoryUpdated and OutOfStock
events, and sends mock notifications (e.g., via logs or internal
messaging).

Use RabbitMQ, Kafka, or a similar message broker for asynchronous
communication.

Implement retries, message acknowledgments, and basic fault tolerance
mechanisms.

## Frontend Specifications

Build a responsive web UI using React and Next.js. The frontend should
allow users to:

1.  View available products and inventory levels (via Inventory
    Service).

2.  Create new orders by selecting a product and quantity (via Order
    Service API).

3.  Track order status in real time (via Notification Service).

4.  Handle transient errors gracefully and retry failed API requests.

5.  Display loading and error states clearly in the UI.

6.  (Optional) Add an admin dashboard to view all inventory and orders.

## Architecture Expectations

Your submission should show clear separation between backend services
and frontend, event-driven design, and asynchronous message handling on
the backend. The frontend should communicate via REST APIs and update
reactively based on backend events.

## Deployment & Deliverables {#deployment-deliverables}

Submit a Dockerized setup runnable with \`docker-compose up\`, starting
all backend services, the message broker, and the frontend app. The
README must include setup instructions, API documentation, and
explanation of message flow.

## Evaluation Criteria

• Service-Oriented Design: Clear separation and independent
deployability of services.

• Message Broker Integration: Effective use of asynchronous event flow.

• Error Handling & Resilience: Retries, acknowledgments, and graceful UI
fallbacks.

• Frontend Quality: Clean, intuitive UI with real-time updates and
responsive layout.

• Code Quality: Clean, modular, and well-documented code.

• Architecture Documentation: Clear explanation of components, message
flow, and decisions.

• Bonus Points: Docker Compose integration, basic tests, and thoughtful
UX.
