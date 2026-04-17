using InventoryService.Models;

namespace InventoryService.Data;

public class InventoryRepository
{
    private readonly List<InventoryItem> _items;
    private int _nextId;

    public InventoryRepository()
    {
        _items = new List<InventoryItem>
        {
            new() { Id=1,  ProductId=1,  ProductName="Wireless Noise-Cancelling Headphones", Category="Electronics",    CurrentStock=45,  MinStock=15, MaxStock=300, Warehouse="Warehouse A", UnitCost=149.99m, LastUpdated=DateTime.UtcNow.AddDays(-3)  },
            new() { Id=2,  ProductId=2,  ProductName="Mechanical Keyboard RGB",               Category="Electronics",    CurrentStock=8,   MinStock=10, MaxStock=200, Warehouse="Warehouse A", UnitCost=79.99m,  LastUpdated=DateTime.UtcNow.AddDays(-1)  },
            new() { Id=3,  ProductId=3,  ProductName="4K Ultra HD Monitor 27\"",              Category="Electronics",    CurrentStock=0,   MinStock=5,  MaxStock=100, Warehouse="Warehouse B", UnitCost=299.99m, LastUpdated=DateTime.UtcNow.AddDays(-7)  },
            new() { Id=4,  ProductId=4,  ProductName="Ergonomic Office Chair",                Category="Furniture",      CurrentStock=22,  MinStock=8,  MaxStock=150, Warehouse="Warehouse C", UnitCost=199.99m, LastUpdated=DateTime.UtcNow.AddDays(-5)  },
            new() { Id=5,  ProductId=5,  ProductName="Standing Desk Adjustable",              Category="Furniture",      CurrentStock=6,   MinStock=10, MaxStock=80,  Warehouse="Warehouse C", UnitCost=349.99m, LastUpdated=DateTime.UtcNow.AddDays(-2)  },
            new() { Id=6,  ProductId=6,  ProductName="Yoga Mat Premium Non-Slip",             Category="Sports",         CurrentStock=130, MinStock=20, MaxStock=500, Warehouse="Warehouse D", UnitCost=24.99m,  LastUpdated=DateTime.UtcNow.AddDays(-10) },
            new() { Id=7,  ProductId=7,  ProductName="Resistance Band Set",                   Category="Sports",         CurrentStock=75,  MinStock=25, MaxStock=400, Warehouse="Warehouse D", UnitCost=19.99m,  LastUpdated=DateTime.UtcNow.AddDays(-4)  },
            new() { Id=8,  ProductId=8,  ProductName="Smart Fitness Tracker",                 Category="Electronics",    CurrentStock=5,   MinStock=10, MaxStock=200, Warehouse="Warehouse A", UnitCost=49.99m,  LastUpdated=DateTime.UtcNow.AddDays(-1)  },
            new() { Id=9,  ProductId=9,  ProductName="Stainless Steel Water Bottle",          Category="Sports",         CurrentStock=200, MinStock=30, MaxStock=600, Warehouse="Warehouse D", UnitCost=14.99m,  LastUpdated=DateTime.UtcNow.AddDays(-15) },
            new() { Id=10, ProductId=10, ProductName="JavaScript: The Good Parts",            Category="Books",          CurrentStock=55,  MinStock=10, MaxStock=250, Warehouse="Warehouse E", UnitCost=24.99m,  LastUpdated=DateTime.UtcNow.AddDays(-20) },
            new() { Id=11, ProductId=11, ProductName="Clean Code — Robert C. Martin",         Category="Books",          CurrentStock=42,  MinStock=10, MaxStock=250, Warehouse="Warehouse E", UnitCost=34.99m,  LastUpdated=DateTime.UtcNow.AddDays(-18) },
            new() { Id=12, ProductId=12, ProductName="Professional Camera Backpack",          Category="Accessories",    CurrentStock=3,   MinStock=5,  MaxStock=100, Warehouse="Warehouse B", UnitCost=89.99m,  LastUpdated=DateTime.UtcNow.AddDays(-2)  },
            new() { Id=13, ProductId=13, ProductName="USB-C Hub 7-in-1",                      Category="Electronics",    CurrentStock=60,  MinStock=15, MaxStock=300, Warehouse="Warehouse A", UnitCost=39.99m,  LastUpdated=DateTime.UtcNow.AddDays(-6)  },
            new() { Id=14, ProductId=14, ProductName="Bamboo Desk Organiser",                 Category="Furniture",      CurrentStock=88,  MinStock=20, MaxStock=400, Warehouse="Warehouse C", UnitCost=29.99m,  LastUpdated=DateTime.UtcNow.AddDays(-9)  },
            new() { Id=15, ProductId=15, ProductName="Wireless Charging Pad 15W",             Category="Electronics",    CurrentStock=0,   MinStock=10, MaxStock=300, Warehouse="Warehouse A", UnitCost=29.99m,  LastUpdated=DateTime.UtcNow.AddDays(-1)  },
        };

        // Compute StockStatus for each seeded item
        foreach (var item in _items)
            item.StockStatus = ComputeStatus(item);

        _nextId = _items.Max(i => i.Id) + 1;
    }

    private static string ComputeStatus(InventoryItem item) =>
        item.CurrentStock == 0          ? "OutOfStock" :
        item.CurrentStock < item.MinStock ? "LowStock"   :
        "InStock";

    public List<InventoryItem> GetAll() => _items.ToList();

    public List<InventoryItem> GetLowStock() =>
        _items.Where(i => i.StockStatus is "LowStock" or "OutOfStock").ToList();

    public InventoryItem? GetById(int id) => _items.FirstOrDefault(i => i.Id == id);

    public InventoryItem? GetByProductId(int productId) =>
        _items.FirstOrDefault(i => i.ProductId == productId);

    public InventoryItem Create(CreateInventoryItemDto dto)
    {
        var item = new InventoryItem
        {
            Id          = _nextId++,
            ProductId   = dto.ProductId,
            ProductName = dto.ProductName,
            Category    = dto.Category,
            CurrentStock = dto.CurrentStock,
            MinStock    = dto.MinStock,
            MaxStock    = dto.MaxStock,
            Warehouse   = dto.Warehouse,
            UnitCost    = dto.UnitCost,
            LastUpdated = DateTime.UtcNow
        };
        item.StockStatus = ComputeStatus(item);
        _items.Add(item);
        return item;
    }

    public InventoryItem? AdjustStock(int id, AdjustStockDto dto)
    {
        var item = GetById(id);
        if (item is null) return null;
        item.CurrentStock = Math.Max(0, item.CurrentStock + dto.Adjustment);
        item.StockStatus  = ComputeStatus(item);
        item.LastUpdated  = DateTime.UtcNow;
        return item;
    }

    public bool Delete(int id)
    {
        var item = GetById(id);
        if (item is null) return false;
        _items.Remove(item);
        return true;
    }
}
