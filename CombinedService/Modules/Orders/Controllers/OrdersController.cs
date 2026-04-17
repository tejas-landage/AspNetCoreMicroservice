using Microsoft.AspNetCore.Mvc;
using CombinedService.Modules.Orders.Data;
using CombinedService.Modules.Orders.Models;

namespace CombinedService.Modules.Orders.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly OrderRepository _repository;
    private readonly ILogger<OrdersController> _logger;

    public OrdersController(OrderRepository repository, ILogger<OrdersController> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    [HttpGet]
    public IActionResult GetAll([FromQuery] string? email = null)
    {
        _logger.LogInformation("[Orders Module] Fetching all orders");
        var orders = email is not null
            ? _repository.GetByCustomerEmail(email)
            : _repository.GetAll();
        return Ok(orders);
    }

    [HttpGet("{id:int}")]
    public IActionResult GetById(int id)
    {
        var order = _repository.GetById(id);
        if (order is null)
            return NotFound(new { Message = $"Order with ID {id} not found." });
        return Ok(order);
    }

    [HttpPost]
    public IActionResult Create([FromBody] CreateOrderDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var order = _repository.Create(dto);
        _logger.LogInformation("[Orders Module] Created order {Id}", order.Id);
        return CreatedAtAction(nameof(GetById), new { id = order.Id }, order);
    }

    [HttpPut("{id:int}")]
    public IActionResult Update(int id, [FromBody] CreateOrderDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var order = _repository.Update(id, dto);
        if (order is null) return NotFound(new { Message = $"Order with ID {id} not found." });
        _logger.LogInformation("[Orders Module] Updated order {Id}", id);
        return Ok(order);
    }

    [HttpPatch("{id:int}/status")]
    public IActionResult UpdateStatus(int id, [FromBody] UpdateOrderStatusDto dto)
    {
        var validStatuses = new[] { "Pending", "Processing", "Shipped", "Delivered", "Cancelled" };
        if (!validStatuses.Contains(dto.Status))
            return BadRequest(new { Message = "Invalid status. Valid values: Pending, Processing, Shipped, Delivered, Cancelled" });

        var order = _repository.UpdateStatus(id, dto.Status);
        if (order is null) return NotFound(new { Message = $"Order with ID {id} not found." });
        _logger.LogInformation("[Orders Module] Updated order {Id} status to {Status}", id, dto.Status);
        return Ok(order);
    }

    [HttpDelete("{id:int}")]
    public IActionResult Delete(int id)
    {
        var deleted = _repository.Delete(id);
        if (!deleted) return NotFound(new { Message = $"Order with ID {id} not found." });
        _logger.LogInformation("[Orders Module] Deleted order {Id}", id);
        return NoContent();
    }

    [HttpGet("health")]
    public IActionResult Health() => Ok(new { Module = "Orders", Status = "Healthy", Timestamp = DateTime.UtcNow });
}
