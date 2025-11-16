using MassTransit;
using Contracts.Events;

namespace NotificationService.Consumers;

public class OrderDeliveredConsumer : IConsumer<OrderDelivered>
{
    private readonly ILogger<OrderDeliveredConsumer> _logger;

    public OrderDeliveredConsumer(ILogger<OrderDeliveredConsumer> logger)
    {
        _logger = logger;
    }

    public Task Consume(ConsumeContext<OrderDelivered> context)
    {
        var message = context.Message;

        // Send mock notification via logs
        _logger.LogInformation(
            "✅ NOTIFICATION: Order {OrderId} has been delivered! Product {ProductId}, Quantity: {Quantity}. Delivered at: {DeliveredAt}",
            message.OrderId, message.ProductId, message.Quantity, message.DeliveredAt);

        // In a real system, this would send email, SMS, push notification, etc.
        // For this assignment, logging is sufficient as per requirements

        return Task.CompletedTask;
    }
}

