using MassTransit;
using InventoryService.Data;
using InventoryService.Services;
using Contracts.Events;

namespace InventoryService.Consumers;

public class OrderCreatedConsumer : IConsumer<OrderCreated>
{
    private readonly InventoryDbContext _context;
    private readonly IPublishEndpoint _publishEndpoint;
    private readonly IInventoryService _inventoryService;
    private readonly ILogger<OrderCreatedConsumer> _logger;

    public OrderCreatedConsumer(
        InventoryDbContext context,
        IPublishEndpoint publishEndpoint,
        IInventoryService inventoryService,
        ILogger<OrderCreatedConsumer> logger)
    {
        _context = context;
        _publishEndpoint = publishEndpoint;
        _inventoryService = inventoryService;
        _logger = logger;
    }

    public async Task Consume(ConsumeContext<OrderCreated> context)
    {
        var message = context.Message;

        _logger.LogInformation(
            "Received OrderCreated event for OrderId: {OrderId}, ProductId: {ProductId}, Quantity: {Quantity}, CorrelationId: {CorrelationId}",
            message.OrderId, message.ProductId, message.Quantity, message.CorrelationId);

        // Check if product exists
        var product = await _context.Products.FindAsync(message.ProductId);

        if (product == null)
        {
            _logger.LogWarning("Product {ProductId} not found for Order {OrderId}", message.ProductId, message.OrderId);

            // Publish OutOfStock event
            var outOfStockEvent = new OutOfStock
            {
                OrderId = message.OrderId,
                ProductId = message.ProductId,
                RequestedQuantity = message.Quantity,
                AvailableStock = 0,
                CorrelationId = message.CorrelationId,
                ProcessedAt = DateTime.UtcNow
            };

            await _publishEndpoint.Publish(outOfStockEvent);
            _logger.LogInformation("Published OutOfStock event for Order {OrderId}", message.OrderId);
            return;
        }

        // Try to reserve stock
        var stockReserved = await _inventoryService.ReserveStockAsync(message.ProductId, message.Quantity);

        if (stockReserved)
        {
            // Get updated product to get current stock
            var updatedProduct = await _context.Products.FindAsync(message.ProductId);

            // Publish InventoryUpdated event
            var inventoryUpdatedEvent = new InventoryUpdated
            {
                OrderId = message.OrderId,
                ProductId = message.ProductId,
                Quantity = message.Quantity,
                NewStock = updatedProduct!.Stock,
                CorrelationId = message.CorrelationId,
                ProcessedAt = DateTime.UtcNow
            };

            await _publishEndpoint.Publish(inventoryUpdatedEvent);
            _logger.LogInformation(
                "Published InventoryUpdated event for Order {OrderId}. New stock: {NewStock}",
                message.OrderId, updatedProduct.Stock);
        }
        else
        {
            // Publish OutOfStock event
            var outOfStockEvent = new OutOfStock
            {
                OrderId = message.OrderId,
                ProductId = message.ProductId,
                RequestedQuantity = message.Quantity,
                AvailableStock = product.Stock,
                CorrelationId = message.CorrelationId,
                ProcessedAt = DateTime.UtcNow
            };

            await _publishEndpoint.Publish(outOfStockEvent);
            _logger.LogInformation(
                "Published OutOfStock event for Order {OrderId}. Available stock: {AvailableStock}",
                message.OrderId, product.Stock);
        }
    }
}

