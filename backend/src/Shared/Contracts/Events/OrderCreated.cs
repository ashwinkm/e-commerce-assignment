namespace Contracts.Events;

public record OrderCreated
{
    public Guid OrderId { get; init; }
    public Guid ProductId { get; init; }
    public int Quantity { get; init; }
    public Guid CorrelationId { get; init; }
    public DateTime CreatedAt { get; init; }
}

