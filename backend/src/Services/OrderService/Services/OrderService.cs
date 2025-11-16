using MassTransit;
using Microsoft.EntityFrameworkCore;
using OrderService.Data;
using OrderService.DTOs;
using OrderService.Models;
using Contracts.Events;

namespace OrderService.Services;

public class OrderService : IOrderService
{
    private readonly OrderDbContext _context;
    private readonly IPublishEndpoint _publishEndpoint;
    private readonly ILogger<OrderService> _logger;

    public OrderService(
        OrderDbContext context,
        IPublishEndpoint publishEndpoint,
        ILogger<OrderService> logger)
    {
        _context = context;
        _publishEndpoint = publishEndpoint;
        _logger = logger;
    }

    public async Task<Order?> GetOrderByIdAsync(Guid orderId)
    {
        return await _context.Orders.FindAsync(orderId);
    }

    public async Task<IEnumerable<Order>> GetAllOrdersAsync()
    {
        return await _context.Orders
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
    }

    public async Task<Order> CreateOrderAsync(CreateOrderRequest request)
    {
        // Check for idempotency
        if (!string.IsNullOrEmpty(request.IdempotencyKey))
        {
            var existingOrder = await _context.Orders
                .FirstOrDefaultAsync(o => o.IdempotencyKey == request.IdempotencyKey);

            if (existingOrder != null)
            {
                _logger.LogInformation("Order already exists with idempotency key: {IdempotencyKey}", request.IdempotencyKey);
                return existingOrder;
            }
        }

        var correlationId = Guid.NewGuid();
        var order = new Order
        {
            Id = Guid.NewGuid(),
            ProductId = request.ProductId,
            Quantity = request.Quantity,
            Status = "Pending",
            CorrelationId = correlationId,
            IdempotencyKey = request.IdempotencyKey,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Orders.Add(order);
        await _context.SaveChangesAsync();

        // Publish OrderCreated event
        var orderCreatedEvent = new OrderCreated
        {
            OrderId = order.Id,
            ProductId = order.ProductId,
            Quantity = order.Quantity,
            CorrelationId = correlationId,
            CreatedAt = order.CreatedAt
        };

        await _publishEndpoint.Publish(orderCreatedEvent);
        _logger.LogInformation("Order created: {OrderId}, Published OrderCreated event with CorrelationId: {CorrelationId}",
            order.Id, correlationId);

        return order;
    }

    public async Task<Order?> MarkAsDeliveredAsync(Guid orderId)
    {
        var order = await _context.Orders.FindAsync(orderId);

        if (order == null)
        {
            return null;
        }

        // Only allow marking as delivered if order is in Confirmed status
        if (order.Status != "Confirmed")
        {
            _logger.LogWarning("Cannot mark order {OrderId} as delivered. Current status: {Status}", orderId, order.Status);
            throw new InvalidOperationException($"Order cannot be marked as delivered. Current status: {order.Status}");
        }

        order.Status = "Delivered";
        order.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        // Publish OrderDelivered event
        var orderDeliveredEvent = new OrderDelivered
        {
            OrderId = order.Id,
            ProductId = order.ProductId,
            Quantity = order.Quantity,
            DeliveredAt = order.UpdatedAt
        };

        await _publishEndpoint.Publish(orderDeliveredEvent);
        _logger.LogInformation("Order marked as delivered: {OrderId}, Published OrderDelivered event", order.Id);

        return order;
    }
}

