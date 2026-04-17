using CombinedService.Modules.Orders.Models;

namespace CombinedService.Modules.Orders.Data;

public class OrderRepository
{
    private readonly List<Order> _orders = new()
    {
        new Order
        {
            Id = 1, CustomerName = "Alice Johnson", CustomerEmail = "alice@example.com",
            Status = "Delivered", TotalAmount = 1329.98m,
            CreatedAt = DateTime.UtcNow.AddDays(-30),
            Items = new List<OrderItem>
            {
                new() { ProductId = 1, ProductName = "Laptop Pro 16",   Quantity = 1, UnitPrice = 1299.99m },
                new() { ProductId = 6, ProductName = "Wireless Mouse",  Quantity = 1, UnitPrice = 29.99m }
            }
        },
        new Order
        {
            Id = 2, CustomerName = "Bob Smith", CustomerEmail = "bob@example.com",
            Status = "Shipped", TotalAmount = 589.97m,
            CreatedAt = DateTime.UtcNow.AddDays(-18),
            Items = new List<OrderItem>
            {
                new() { ProductId = 2,  ProductName = "4K Monitor 27\"",     Quantity = 1, UnitPrice = 449.99m },
                new() { ProductId = 8,  ProductName = "USB-C Hub 9-in-1",    Quantity = 1, UnitPrice = 49.99m },
                new() { ProductId = 7,  ProductName = "Mechanical Keyboard", Quantity = 1, UnitPrice = 89.99m }
            }
        },
        new Order
        {
            Id = 3, CustomerName = "Carol Davis", CustomerEmail = "carol@example.com",
            Status = "Processing", TotalAmount = 939.97m,
            CreatedAt = DateTime.UtcNow.AddDays(-10),
            Items = new List<OrderItem>
            {
                new() { ProductId = 4,  ProductName = "Smartphone X12",     Quantity = 1, UnitPrice = 899.99m },
                new() { ProductId = 12, ProductName = "Antivirus Pro 1 Year", Quantity = 1, UnitPrice = 39.99m }
            }
        },
        new Order
        {
            Id = 4, CustomerName = "David Lee", CustomerEmail = "david@example.com",
            Status = "Pending", TotalAmount = 309.97m,
            CreatedAt = DateTime.UtcNow.AddDays(-5),
            Items = new List<OrderItem>
            {
                new() { ProductId = 3,  ProductName = "Noise-Cancel Headphones", Quantity = 1, UnitPrice = 199.99m },
                new() { ProductId = 9,  ProductName = "Laptop Stand Pro",         Quantity = 1, UnitPrice = 39.99m },
                new() { ProductId = 14, ProductName = "Developer T-Shirt",        Quantity = 2, UnitPrice = 24.99m }
            }
        },
        new Order
        {
            Id = 5, CustomerName = "Emma Wilson", CustomerEmail = "emma@example.com",
            Status = "Pending", TotalAmount = 199.98m,
            CreatedAt = DateTime.UtcNow.AddDays(-3),
            Items = new List<OrderItem>
            {
                new() { ProductId = 11, ProductName = "Office Suite 2025", Quantity = 1, UnitPrice = 149.99m },
                new() { ProductId = 15, ProductName = "Clean Code",         Quantity = 1, UnitPrice = 34.99m },
                new() { ProductId = 14, ProductName = "Developer T-Shirt",  Quantity = 1, UnitPrice = 24.99m }
            }
        },
        new Order
        {
            Id = 6, CustomerName = "Frank Miller", CustomerEmail = "frank@example.com",
            Status = "Cancelled", TotalAmount = 449.99m,
            CreatedAt = DateTime.UtcNow.AddDays(-20),
            Items = new List<OrderItem>
            {
                new() { ProductId = 2, ProductName = "4K Monitor 27\"", Quantity = 1, UnitPrice = 449.99m }
            }
        },
        new Order
        {
            Id = 7, CustomerName = "Grace Kim", CustomerEmail = "grace@example.com",
            Status = "Delivered", TotalAmount = 694.96m,
            CreatedAt = DateTime.UtcNow.AddDays(-45),
            Items = new List<OrderItem>
            {
                new() { ProductId = 5,  ProductName = "Tablet Air 11",       Quantity = 1, UnitPrice = 549.99m },
                new() { ProductId = 10, ProductName = "Webcam 4K",            Quantity = 1, UnitPrice = 119.99m },
                new() { ProductId = 8,  ProductName = "USB-C Hub 9-in-1",    Quantity = 1, UnitPrice = 49.99m }
            }
        },
        new Order
        {
            Id = 8, CustomerName = "Henry Brown", CustomerEmail = "henry@example.com",
            Status = "Processing", TotalAmount = 269.97m,
            CreatedAt = DateTime.UtcNow.AddDays(-7),
            Items = new List<OrderItem>
            {
                new() { ProductId = 13, ProductName = "Tech Hoodie",       Quantity = 2, UnitPrice = 59.99m },
                new() { ProductId = 15, ProductName = "Clean Code",        Quantity = 2, UnitPrice = 34.99m },
                new() { ProductId = 14, ProductName = "Developer T-Shirt", Quantity = 2, UnitPrice = 24.99m }
            }
        },
        new Order
        {
            Id = 9, CustomerName = "Isla Turner", CustomerEmail = "isla@example.com",
            Status = "Shipped", TotalAmount = 1069.97m,
            CreatedAt = DateTime.UtcNow.AddDays(-12),
            Items = new List<OrderItem>
            {
                new() { ProductId = 1,  ProductName = "Laptop Pro 16",   Quantity = 1, UnitPrice = 1299.99m },
                new() { ProductId = 9,  ProductName = "Laptop Stand Pro", Quantity = 1, UnitPrice = 39.99m }
            }
        },
        new Order
        {
            Id = 10, CustomerName = "James Patel", CustomerEmail = "james@example.com",
            Status = "Pending", TotalAmount = 259.97m,
            CreatedAt = DateTime.UtcNow.AddDays(-1),
            Items = new List<OrderItem>
            {
                new() { ProductId = 3,  ProductName = "Noise-Cancel Headphones", Quantity = 1, UnitPrice = 199.99m },
                new() { ProductId = 12, ProductName = "Antivirus Pro 1 Year",    Quantity = 1, UnitPrice = 39.99m },
                new() { ProductId = 15, ProductName = "Clean Code",               Quantity = 1, UnitPrice = 34.99m }
            }
        }
    };

    private int _nextId = 11;

    public IEnumerable<Order> GetAll() => _orders;

    public Order? GetById(int id) => _orders.FirstOrDefault(o => o.Id == id);

    public IEnumerable<Order> GetByCustomerEmail(string email) =>
        _orders.Where(o => o.CustomerEmail.Equals(email, StringComparison.OrdinalIgnoreCase));

    public Order Create(CreateOrderDto dto)
    {
        var items = dto.Items.Select(i => new OrderItem
        {
            ProductId = i.ProductId,
            ProductName = i.ProductName,
            Quantity = i.Quantity,
            UnitPrice = i.UnitPrice
        }).ToList();

        var order = new Order
        {
            Id = _nextId++,
            CustomerName = dto.CustomerName,
            CustomerEmail = dto.CustomerEmail,
            Items = items,
            TotalAmount = items.Sum(i => i.Quantity * i.UnitPrice),
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };
        _orders.Add(order);
        return order;
    }

    public Order? Update(int id, CreateOrderDto dto)
    {
        var order = GetById(id);
        if (order is null) return null;
        var items = dto.Items.Select(i => new OrderItem
        {
            ProductId = i.ProductId,
            ProductName = i.ProductName,
            Quantity = i.Quantity,
            UnitPrice = i.UnitPrice
        }).ToList();
        order.CustomerName = dto.CustomerName;
        order.CustomerEmail = dto.CustomerEmail;
        order.Items = items;
        order.TotalAmount = items.Sum(i => i.Quantity * i.UnitPrice);
        return order;
    }

    public Order? UpdateStatus(int id, string status)
    {
        var order = GetById(id);
        if (order is null) return null;
        order.Status = status;
        return order;
    }

    public bool Delete(int id)
    {
        var order = GetById(id);
        if (order is null) return false;
        _orders.Remove(order);
        return true;
    }
}
