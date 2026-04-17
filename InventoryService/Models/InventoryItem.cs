using System.ComponentModel.DataAnnotations;

namespace InventoryService.Models;

public class InventoryItem
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public int CurrentStock { get; set; }
    public int MinStock { get; set; }       // reorder threshold
    public int MaxStock { get; set; }       // warehouse capacity
    public string Warehouse { get; set; } = string.Empty;
    public string StockStatus { get; set; } = "InStock"; // InStock, LowStock, OutOfStock
    public decimal UnitCost { get; set; }
    public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
}

public class AdjustStockDto
{
    [Required] public int Adjustment { get; set; }   // positive = restock, negative = deduct
    [Required] public string Reason { get; set; } = string.Empty; // Sale, Return, Restock, Damage
}

public class CreateInventoryItemDto
{
    [Required] public int ProductId { get; set; }
    [Required] public string ProductName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    [Required] public int CurrentStock { get; set; }
    public int MinStock { get; set; } = 10;
    public int MaxStock { get; set; } = 500;
    public string Warehouse { get; set; } = "Main Warehouse";
    public decimal UnitCost { get; set; }
}
