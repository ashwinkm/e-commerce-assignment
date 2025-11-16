namespace Contracts.Events;

public record OrderDelivered
{
    public Guid OrderId { get; init; }
    public Guid ProductId { get; init; }
    public int Quantity { get; init; }
    public DateTime DeliveredAt { get; init; }
}

