using InventoryService.Models;

namespace InventoryService.Data;

public static class InventoryDbSeeder
{
    public static void Seed(InventoryDbContext context)
    {
        if (context.Products.Any())
        {
            return; // Database already seeded
        }

        var products = new List<Product>
        {
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Laptop",
                Description = "High-performance laptop for work and gaming",
                Category = "Computers",
                ImageUrl = "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop",
                Stock = 50,
                Price = 999.99m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Smartphone",
                Description = "Latest generation smartphone with advanced camera",
                Category = "Mobile",
                ImageUrl = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop",
                Stock = 100,
                Price = 699.99m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Headphones",
                Description = "Wireless noise-cancelling headphones",
                Category = "Audio",
                ImageUrl = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
                Stock = 75,
                Price = 199.99m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Tablet",
                Description = "10-inch tablet with stylus support",
                Category = "Computers",
                ImageUrl = "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop",
                Stock = 30,
                Price = 449.99m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Smart Watch",
                Description = "Fitness tracking smartwatch with heart rate monitor",
                Category = "Wearables",
                ImageUrl = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop",
                Stock = 60,
                Price = 299.99m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Wireless Mouse",
                Description = "Ergonomic wireless mouse with precision tracking",
                Category = "Accessories",
                ImageUrl = "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=300&fit=crop",
                Stock = 120,
                Price = 49.99m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Mechanical Keyboard",
                Description = "RGB backlit mechanical keyboard with cherry switches",
                Category = "Accessories",
                ImageUrl = "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=300&fit=crop",
                Stock = 80,
                Price = 129.99m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "USB-C Hub",
                Description = "7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader",
                Category = "Accessories",
                ImageUrl = "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&h=300&fit=crop",
                Stock = 45,
                Price = 79.99m,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        };

        context.Products.AddRange(products);
        context.SaveChanges();
    }
}

