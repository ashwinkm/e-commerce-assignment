using Microsoft.EntityFrameworkCore;
using InventoryService.Data;
using InventoryService.DTOs;
using InventoryService.Models;

namespace InventoryService.Services;

public class InventoryService : IInventoryService
{
    private readonly InventoryDbContext _context;
    private readonly ILogger<InventoryService> _logger;

    public InventoryService(InventoryDbContext context, ILogger<InventoryService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<IEnumerable<ProductResponse>> GetAllProductsAsync()
    {
        var products = await _context.Products.ToListAsync();
        return products.Select(p => new ProductResponse
        {
            Id = p.Id,
            Name = p.Name,
            Description = p.Description,
            Category = p.Category,
            ImageUrl = p.ImageUrl,
            Stock = p.Stock,
            Price = p.Price
        });
    }

    public async Task<ProductResponse?> GetProductByIdAsync(Guid productId)
    {
        var product = await _context.Products.FindAsync(productId);

        if (product == null)
        {
            return null;
        }

        return new ProductResponse
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            Category = product.Category,
            ImageUrl = product.ImageUrl,
            Stock = product.Stock,
            Price = product.Price
        };
    }

    public async Task<bool> ReserveStockAsync(Guid productId, int quantity)
    {
        // Use atomic SQL update with condition check for concurrency safety
        try
        {
            // First check if product exists and get current stock
            var product = await _context.Products.FindAsync(productId);

            if (product == null)
            {
                _logger.LogWarning("Product {ProductId} not found", productId);
                return false;
            }

            if (product.Stock < quantity)
            {
                _logger.LogWarning(
                    "Insufficient stock for Product {ProductId}. Requested: {Quantity}, Available: {Stock}",
                    productId, quantity, product.Stock);
                return false;
            }

            // Use atomic update with optimistic concurrency
            var rowsAffected = await _context.Database.ExecuteSqlRawAsync(
                @"UPDATE ""Products"" 
                  SET ""Stock"" = ""Stock"" - {0}, ""UpdatedAt"" = {1} 
                  WHERE ""Id"" = {2} AND ""Stock"" >= {0}",
                quantity, DateTime.UtcNow, productId);

            if (rowsAffected == 0)
            {
                _logger.LogWarning(
                    "Stock reservation failed for Product {ProductId}. Stock may have been updated by another transaction.",
                    productId);
                return false;
            }

            _logger.LogInformation(
                "Stock reserved for Product {ProductId}. Quantity: {Quantity}",
                productId, quantity);

            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error reserving stock for Product {ProductId}", productId);
            return false;
        }
    }
}

