namespace Contracts.Events;

public record OutOfStock
{
    public Guid OrderId { get; init; }
    public Guid ProductId { get; init; }
    public int RequestedQuantity { get; init; }
    public int AvailableStock { get; init; }
    public Guid CorrelationId { get; init; }
    public DateTime ProcessedAt { get; init; }
}

