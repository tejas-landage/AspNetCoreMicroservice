using CustomerService.Data;
using CustomerService.Models;
using Microsoft.AspNetCore.Mvc;

namespace CustomerService.Controllers;

[ApiController]
[Route("api/customers")]
public class CustomersController : ControllerBase
{
    private readonly CustomerRepository _repository;
    private readonly ILogger<CustomersController> _logger;

    public CustomersController(CustomerRepository repository, ILogger<CustomersController> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    [HttpGet]
    public IActionResult GetAll([FromQuery] string? status, [FromQuery] string? city)
    {
        var customers = _repository.GetAll();
        if (!string.IsNullOrWhiteSpace(status))
            customers = customers.Where(c => c.Status.Equals(status, StringComparison.OrdinalIgnoreCase)).ToList();
        if (!string.IsNullOrWhiteSpace(city))
            customers = customers.Where(c => c.City.Contains(city, StringComparison.OrdinalIgnoreCase)).ToList();
        return Ok(customers);
    }

    [HttpGet("{id:int}")]
    public IActionResult GetById(int id)
    {
        var customer = _repository.GetById(id);
        if (customer is null) return NotFound(new { Message = $"Customer {id} not found." });
        return Ok(customer);
    }

    [HttpPost]
    public IActionResult Create([FromBody] CreateCustomerDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var existing = _repository.GetByEmail(dto.Email);
        if (existing is not null)
            return Conflict(new { Message = $"A customer with email '{dto.Email}' already exists." });

        var customer = _repository.Create(dto);
        _logger.LogInformation("Created customer {Id} — {Name}", customer.Id, customer.Name);
        return CreatedAtAction(nameof(GetById), new { id = customer.Id }, customer);
    }

    [HttpPut("{id:int}")]
    public IActionResult Update(int id, [FromBody] CreateCustomerDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var customer = _repository.Update(id, dto);
        if (customer is null) return NotFound(new { Message = $"Customer {id} not found." });
        _logger.LogInformation("Updated customer {Id}", id);
        return Ok(customer);
    }

    [HttpDelete("{id:int}")]
    public IActionResult Delete(int id)
    {
        var deleted = _repository.Delete(id);
        if (!deleted) return NotFound(new { Message = $"Customer {id} not found." });
        _logger.LogInformation("Deleted customer {Id}", id);
        return NoContent();
    }

    [HttpGet("stats")]
    public IActionResult Stats()
    {
        var all = _repository.GetAll();
        return Ok(new
        {
            Total        = all.Count,
            Active       = all.Count(c => c.Status == "Active"),
            Inactive     = all.Count(c => c.Status == "Inactive"),
            TotalRevenue = all.Sum(c => c.TotalSpent)
        });
    }

    [HttpGet("health")]
    public IActionResult Health() =>
        Ok(new { Status = "Healthy", Service = "CustomerService", Timestamp = DateTime.UtcNow });
}
