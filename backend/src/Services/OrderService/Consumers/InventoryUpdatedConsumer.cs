using MassTransit;
using Microsoft.EntityFrameworkCore;
using OrderService.Data;
using Contracts.Events;

namespace OrderService.Consumers;

public class InventoryUpdatedConsumer : IConsumer<InventoryUpdated>
{
    private readonly OrderDbContext _context;
    private readonly ILogger<InventoryUpdatedConsumer> _logger;

    public InventoryUpdatedConsumer(OrderDbContext context, ILogger<InventoryUpdatedConsumer> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task Consume(ConsumeContext<InventoryUpdated> context)
    {
        var message = context.Message;

        _logger.LogInformation(
            "Received InventoryUpdated event for OrderId: {OrderId}, CorrelationId: {CorrelationId}",
            message.OrderId, message.CorrelationId);

        var order = await _context.Orders
            .FirstOrDefaultAsync(o => o.Id == message.OrderId && o.CorrelationId == message.CorrelationId);

        if (order == null)
        {
            _logger.LogWarning(
                "Order not found for OrderId: {OrderId}, CorrelationId: {CorrelationId}",
                message.OrderId, message.CorrelationId);
            return;
        }

        order.Status = "Confirmed";
        order.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Order {OrderId} status updated to Confirmed", order.Id);
    }
}

