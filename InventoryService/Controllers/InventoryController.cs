using InventoryService.Data;
using InventoryService.Models;
using Microsoft.AspNetCore.Mvc;

namespace InventoryService.Controllers;

[ApiController]
[Route("api/inventory")]
public class InventoryController : ControllerBase
{
    private readonly InventoryRepository _repository;
    private readonly ILogger<InventoryController> _logger;

    public InventoryController(InventoryRepository repository, ILogger<InventoryController> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    [HttpGet]
    public IActionResult GetAll([FromQuery] string? status, [FromQuery] string? warehouse, [FromQuery] string? category)
    {
        var items = _repository.GetAll();
        if (!string.IsNullOrWhiteSpace(status))
            items = items.Where(i => i.StockStatus.Equals(status, StringComparison.OrdinalIgnoreCase)).ToList();
        if (!string.IsNullOrWhiteSpace(warehouse))
            items = items.Where(i => i.Warehouse.Contains(warehouse, StringComparison.OrdinalIgnoreCase)).ToList();
        if (!string.IsNullOrWhiteSpace(category))
            items = items.Where(i => i.Category.Equals(category, StringComparison.OrdinalIgnoreCase)).ToList();
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public IActionResult GetById(int id)
    {
        var item = _repository.GetById(id);
        if (item is null) return NotFound(new { Message = $"Inventory item {id} not found." });
        return Ok(item);
    }

    [HttpGet("product/{productId:int}")]
    public IActionResult GetByProductId(int productId)
    {
        var item = _repository.GetByProductId(productId);
        if (item is null) return NotFound(new { Message = $"No inventory record for product {productId}." });
        return Ok(item);
    }

    [HttpGet("low-stock")]
    public IActionResult GetLowStock() => Ok(_repository.GetLowStock());

    [HttpPost]
    public IActionResult Create([FromBody] CreateInventoryItemDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var item = _repository.Create(dto);
        _logger.LogInformation("Created inventory item {Id} for product {ProductId}", item.Id, item.ProductId);
        return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
    }

    [HttpPatch("{id:int}/adjust")]
    public IActionResult AdjustStock(int id, [FromBody] AdjustStockDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var item = _repository.AdjustStock(id, dto);
        if (item is null) return NotFound(new { Message = $"Inventory item {id} not found." });
        _logger.LogInformation("Adjusted stock for item {Id}: {Adjustment} ({Reason})", id, dto.Adjustment, dto.Reason);
        return Ok(item);
    }

    [HttpDelete("{id:int}")]
    public IActionResult Delete(int id)
    {
        var deleted = _repository.Delete(id);
        if (!deleted) return NotFound(new { Message = $"Inventory item {id} not found." });
        return NoContent();
    }

    [HttpGet("stats")]
    public IActionResult Stats()
    {
        var all = _repository.GetAll();
        return Ok(new
        {
            TotalItems      = all.Count,
            InStock         = all.Count(i => i.StockStatus == "InStock"),
            LowStock        = all.Count(i => i.StockStatus == "LowStock"),
            OutOfStock      = all.Count(i => i.StockStatus == "OutOfStock"),
            TotalUnits      = all.Sum(i => i.CurrentStock),
            TotalValue      = all.Sum(i => i.CurrentStock * i.UnitCost)
        });
    }

    [HttpGet("health")]
    public IActionResult Health() =>
        Ok(new { Status = "Healthy", Service = "InventoryService", Timestamp = DateTime.UtcNow });
}
