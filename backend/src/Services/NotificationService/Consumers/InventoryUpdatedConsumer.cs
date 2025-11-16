using MassTransit;
using Contracts.Events;

namespace NotificationService.Consumers;

public class InventoryUpdatedConsumer : IConsumer<InventoryUpdated>
{
    private readonly ILogger<InventoryUpdatedConsumer> _logger;

    public InventoryUpdatedConsumer(ILogger<InventoryUpdatedConsumer> logger)
    {
        _logger = logger;
    }

    public Task Consume(ConsumeContext<InventoryUpdated> context)
    {
        var message = context.Message;

        // Send mock notification via logs
        _logger.LogInformation(
            "📦 NOTIFICATION: Order {OrderId} has been confirmed! Product {ProductId} stock reserved. " +
            "Quantity: {Quantity}, Remaining stock: {NewStock}. CorrelationId: {CorrelationId}",
            message.OrderId, message.ProductId, message.Quantity, message.NewStock, message.CorrelationId);

        // In a real system, this would send email, SMS, push notification, etc.
        // For this assignment, logging is sufficient as per requirements

        return Task.CompletedTask;
    }
}

