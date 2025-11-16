namespace OrderService.DTOs;

public record CreateOrderRequest
{
    public Guid ProductId { get; init; }
    public int Quantity { get; init; }
    public string? IdempotencyKey { get; init; }
}

