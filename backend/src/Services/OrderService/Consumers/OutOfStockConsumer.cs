using MassTransit;
using Microsoft.EntityFrameworkCore;
using OrderService.Data;
using Contracts.Events;

namespace OrderService.Consumers;

public class OutOfStockConsumer : IConsumer<OutOfStock>
{
    private readonly OrderDbContext _context;
    private readonly ILogger<OutOfStockConsumer> _logger;

    public OutOfStockConsumer(OrderDbContext context, ILogger<OutOfStockConsumer> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task Consume(ConsumeContext<OutOfStock> context)
    {
        var message = context.Message;

        _logger.LogInformation(
            "Received OutOfStock event for OrderId: {OrderId}, CorrelationId: {CorrelationId}",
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

        order.Status = "Rejected";
        order.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Order {OrderId} status updated to Rejected due to insufficient stock", order.Id);
    }
}

