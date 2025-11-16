using MassTransit;
using Contracts.Events;

namespace NotificationService.Consumers;

public class OutOfStockConsumer : IConsumer<OutOfStock>
{
    private readonly ILogger<OutOfStockConsumer> _logger;

    public OutOfStockConsumer(ILogger<OutOfStockConsumer> logger)
    {
        _logger = logger;
    }

    public Task Consume(ConsumeContext<OutOfStock> context)
    {
        var message = context.Message;

        // Send mock notification via logs
        _logger.LogWarning(
            "⚠️ NOTIFICATION: Order {OrderId} has been rejected due to insufficient stock! " +
            "Product {ProductId} requested quantity: {RequestedQuantity}, " +
            "available stock: {AvailableStock}. CorrelationId: {CorrelationId}",
            message.OrderId, message.ProductId, message.RequestedQuantity,
            message.AvailableStock, message.CorrelationId);

        // In a real system, this would send email, SMS, push notification, etc.
        // For this assignment, logging is sufficient as per requirements

        return Task.CompletedTask;
    }
}

