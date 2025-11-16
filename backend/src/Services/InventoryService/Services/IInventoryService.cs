using InventoryService.DTOs;
using InventoryService.Models;

namespace InventoryService.Services;

public interface IInventoryService
{
    Task<IEnumerable<ProductResponse>> GetAllProductsAsync();
    Task<ProductResponse?> GetProductByIdAsync(Guid productId);
    Task<bool> ReserveStockAsync(Guid productId, int quantity);
}

