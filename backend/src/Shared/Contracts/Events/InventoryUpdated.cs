namespace Contracts.Events;

public record InventoryUpdated
{
    public Guid OrderId { get; init; }
    public Guid ProductId { get; init; }
    public int Quantity { get; init; }
    public int NewStock { get; init; }
    public Guid CorrelationId { get; init; }
    public DateTime ProcessedAt { get; init; }
}

