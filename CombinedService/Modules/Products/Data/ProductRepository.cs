using CombinedService.Modules.Products.Models;

namespace CombinedService.Modules.Products.Data;

public class ProductRepository
{
    private readonly List<Product> _products = new()
    {
        // Electronics
        new Product { Id = 1,  Name = "Laptop Pro 16",        Description = "High-performance 16-inch laptop with Intel Core i9 and 32 GB RAM",        Price = 1299.99m, Stock = 50,  Category = "Electronics" },
        new Product { Id = 2,  Name = "4K Monitor 27\"",      Description = "27-inch 4K UHD IPS display with HDR400 and 144 Hz refresh rate",          Price = 449.99m,  Stock = 75,  Category = "Electronics" },
        new Product { Id = 3,  Name = "Noise-Cancel Headphones", Description = "Over-ear ANC headphones with 30-hour battery and premium sound",       Price = 199.99m,  Stock = 120, Category = "Electronics" },
        new Product { Id = 4,  Name = "Smartphone X12",       Description = "Flagship Android phone with 6.7-inch AMOLED display and 200 MP camera",   Price = 899.99m,  Stock = 90,  Category = "Electronics" },
        new Product { Id = 5,  Name = "Tablet Air 11",        Description = "Lightweight 11-inch tablet with 2K display and all-day battery",           Price = 549.99m,  Stock = 60,  Category = "Electronics" },
        // Accessories
        new Product { Id = 6,  Name = "Wireless Mouse",       Description = "Ergonomic wireless mouse with silent click and 18-month battery life",     Price = 29.99m,   Stock = 200, Category = "Accessories" },
        new Product { Id = 7,  Name = "Mechanical Keyboard",  Description = "TKL RGB mechanical keyboard with Cherry MX Red switches",                  Price = 89.99m,   Stock = 150, Category = "Accessories" },
        new Product { Id = 8,  Name = "USB-C Hub 9-in-1",    Description = "USB-C hub with 4K HDMI, SD card, 100 W PD charging and 3× USB-A",         Price = 49.99m,   Stock = 300, Category = "Accessories" },
        new Product { Id = 9,  Name = "Laptop Stand Pro",     Description = "Adjustable aluminium laptop stand with cable management slot",              Price = 39.99m,   Stock = 180, Category = "Accessories" },
        new Product { Id = 10, Name = "Webcam 4K",            Description = "4K 30fps webcam with built-in ring light and noise-cancelling mic",        Price = 119.99m,  Stock = 95,  Category = "Accessories" },
        // Software
        new Product { Id = 11, Name = "Office Suite 2025",    Description = "Lifetime licence for the complete productivity office suite",               Price = 149.99m,  Stock = 999, Category = "Software" },
        new Product { Id = 12, Name = "Antivirus Pro 1 Year", Description = "Advanced real-time protection for up to 5 devices for 12 months",          Price = 39.99m,   Stock = 999, Category = "Software" },
        // Clothing
        new Product { Id = 13, Name = "Tech Hoodie",          Description = "Premium cotton-blend hoodie with hidden cable management pockets",          Price = 59.99m,   Stock = 250, Category = "Clothing" },
        new Product { Id = 14, Name = "Developer T-Shirt",    Description = "Soft 100% organic cotton tee with a subtle code-themed print",             Price = 24.99m,   Stock = 400, Category = "Clothing" },
        // Books
        new Product { Id = 15, Name = "Clean Code",           Description = "Timeless guide to writing readable, maintainable software by Robert Martin", Price = 34.99m, Stock = 300, Category = "Books" },
    };

    private int _nextId = 16;

    public IEnumerable<Product> GetAll() => _products;

    public Product? GetById(int id) => _products.FirstOrDefault(p => p.Id == id);

    public IEnumerable<Product> GetByCategory(string category) =>
        _products.Where(p => p.Category.Equals(category, StringComparison.OrdinalIgnoreCase));

    public Product Create(CreateProductDto dto)
    {
        var product = new Product
        {
            Id = _nextId++,
            Name = dto.Name,
            Description = dto.Description,
            Price = dto.Price,
            Stock = dto.Stock,
            Category = dto.Category,
            CreatedAt = DateTime.UtcNow
        };
        _products.Add(product);
        return product;
    }

    public Product? Update(int id, UpdateProductDto dto)
    {
        var product = GetById(id);
        if (product is null) return null;
        product.Name = dto.Name;
        product.Description = dto.Description;
        product.Price = dto.Price;
        product.Stock = dto.Stock;
        product.Category = dto.Category;
        return product;
    }

    public bool Delete(int id)
    {
        var product = GetById(id);
        if (product is null) return false;
        _products.Remove(product);
        return true;
    }
}
