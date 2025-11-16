using OrderService.DTOs;
using OrderService.Services;

namespace OrderService.Endpoints;

public static class OrderEndpoints
{
    public static void MapOrderEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/orders").WithTags("Orders");

        group.MapPost("/", CreateOrder)
            .WithName("CreateOrder")
            .Produces<OrderResponse>(StatusCodes.Status202Accepted)
            .Produces(StatusCodes.Status400BadRequest);

        group.MapGet("/", GetAllOrders)
            .WithName("GetAllOrders")
            .Produces<IEnumerable<OrderResponse>>(StatusCodes.Status200OK);

        group.MapGet("/{id:guid}", GetOrder)
            .WithName("GetOrder")
            .Produces<OrderResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound);

        group.MapPut("/{id:guid}/deliver", MarkAsDelivered)
            .WithName("MarkAsDelivered")
            .Produces<OrderResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status400BadRequest);
    }

    private static async Task<IResult> CreateOrder(
        CreateOrderRequest request,
        IOrderService orderService,
        ILogger<Program> logger)
    {
        if (request.Quantity <= 0)
        {
            return Results.BadRequest(new { error = "Quantity must be greater than 0" });
        }

        try
        {
            var order = await orderService.CreateOrderAsync(request);
            var response = new OrderResponse
            {
                Id = order.Id,
                ProductId = order.ProductId,
                Quantity = order.Quantity,
                Status = order.Status,
                CreatedAt = order.CreatedAt,
                UpdatedAt = order.UpdatedAt
            };

            return Results.Accepted($"/api/orders/{order.Id}", response);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error creating order");
            return Results.Problem("An error occurred while creating the order", statusCode: 500);
        }
    }

    private static async Task<IResult> GetOrder(
        Guid id,
        IOrderService orderService,
        ILogger<Program> logger)
    {
        var order = await orderService.GetOrderByIdAsync(id);

        if (order == null)
        {
            return Results.NotFound(new { error = $"Order with id {id} not found" });
        }

        var response = new OrderResponse
        {
            Id = order.Id,
            ProductId = order.ProductId,
            Quantity = order.Quantity,
            Status = order.Status,
            CreatedAt = order.CreatedAt,
            UpdatedAt = order.UpdatedAt
        };

        return Results.Ok(response);
    }

    private static async Task<IResult> GetAllOrders(
        IOrderService orderService,
        ILogger<Program> logger)
    {
        try
        {
            var orders = await orderService.GetAllOrdersAsync();
            var responses = orders.Select(order => new OrderResponse
            {
                Id = order.Id,
                ProductId = order.ProductId,
                Quantity = order.Quantity,
                Status = order.Status,
                CreatedAt = order.CreatedAt,
                UpdatedAt = order.UpdatedAt
            });

            return Results.Ok(responses);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error fetching all orders");
            return Results.Problem("An error occurred while fetching orders", statusCode: 500);
        }
    }

    private static async Task<IResult> MarkAsDelivered(
        Guid id,
        IOrderService orderService,
        ILogger<Program> logger)
    {
        try
        {
            var order = await orderService.MarkAsDeliveredAsync(id);

            if (order == null)
            {
                return Results.NotFound(new { error = $"Order with id {id} not found" });
            }

            var response = new OrderResponse
            {
                Id = order.Id,
                ProductId = order.ProductId,
                Quantity = order.Quantity,
                Status = order.Status,
                CreatedAt = order.CreatedAt,
                UpdatedAt = order.UpdatedAt
            };

            return Results.Ok(response);
        }
        catch (InvalidOperationException ex)
        {
            logger.LogWarning(ex, "Cannot mark order {OrderId} as delivered", id);
            return Results.BadRequest(new { error = ex.Message });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error marking order as delivered");
            return Results.Problem("An error occurred while marking order as delivered", statusCode: 500);
        }
    }
}

