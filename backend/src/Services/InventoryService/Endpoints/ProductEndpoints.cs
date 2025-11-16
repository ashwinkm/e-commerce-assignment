using InventoryService.DTOs;
using InventoryService.Services;

namespace InventoryService.Endpoints;

public static class ProductEndpoints
{
    public static void MapProductEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/products").WithTags("Products");

        group.MapGet("/", GetAllProducts)
            .WithName("GetAllProducts")
            .Produces<IEnumerable<ProductResponse>>(StatusCodes.Status200OK);

        group.MapGet("/{id:guid}", GetProductById)
            .WithName("GetProductById")
            .Produces<ProductResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound);
    }

    private static async Task<IResult> GetAllProducts(
        IInventoryService inventoryService,
        ILogger<Program> logger)
    {
        try
        {
            var products = await inventoryService.GetAllProductsAsync();
            return Results.Ok(products);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error retrieving products");
            return Results.Problem("An error occurred while retrieving products", statusCode: 500);
        }
    }

    private static async Task<IResult> GetProductById(
        Guid id,
        IInventoryService inventoryService,
        ILogger<Program> logger)
    {
        try
        {
            var product = await inventoryService.GetProductByIdAsync(id);

            if (product == null)
            {
                return Results.NotFound(new { error = $"Product with id {id} not found" });
            }

            return Results.Ok(product);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error retrieving product {ProductId}", id);
            return Results.Problem("An error occurred while retrieving the product", statusCode: 500);
        }
    }
}

