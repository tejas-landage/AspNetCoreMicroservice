using Microsoft.AspNetCore.Mvc;
using CombinedService.Modules.Products.Data;
using CombinedService.Modules.Products.Models;

namespace CombinedService.Modules.Products.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly ProductRepository _repository;
    private readonly ILogger<ProductsController> _logger;

    public ProductsController(ProductRepository repository, ILogger<ProductsController> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    [HttpGet]
    public IActionResult GetAll([FromQuery] string? category = null)
    {
        _logger.LogInformation("[Products Module] Fetching all products");
        var products = category is not null
            ? _repository.GetByCategory(category)
            : _repository.GetAll();
        return Ok(products);
    }

    [HttpGet("{id:int}")]
    public IActionResult GetById(int id)
    {
        var product = _repository.GetById(id);
        if (product is null)
            return NotFound(new { Message = $"Product with ID {id} not found." });
        return Ok(product);
    }

    [HttpPost]
    public IActionResult Create([FromBody] CreateProductDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var product = _repository.Create(dto);
        _logger.LogInformation("[Products Module] Created product {Id}", product.Id);
        return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
    }

    [HttpPut("{id:int}")]
    public IActionResult Update(int id, [FromBody] UpdateProductDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var product = _repository.Update(id, dto);
        if (product is null) return NotFound(new { Message = $"Product with ID {id} not found." });
        _logger.LogInformation("[Products Module] Updated product {Id}", id);
        return Ok(product);
    }

    [HttpDelete("{id:int}")]
    public IActionResult Delete(int id)
    {
        var deleted = _repository.Delete(id);
        if (!deleted) return NotFound(new { Message = $"Product with ID {id} not found." });
        _logger.LogInformation("[Products Module] Deleted product {Id}", id);
        return NoContent();
    }

    [HttpGet("health")]
    public IActionResult Health() => Ok(new { Module = "Products", Status = "Healthy", Timestamp = DateTime.UtcNow });
}
