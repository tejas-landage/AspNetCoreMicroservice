using CustomerService.Models;

namespace CustomerService.Data;

public class CustomerRepository
{
    private readonly List<Customer> _customers;
    private int _nextId;

    public CustomerRepository()
    {
        _customers = new List<Customer>
        {
            new() { Id = 1,  Name = "Alice Johnson",    Email = "alice.johnson@email.com",   Phone = "+1-555-0101", Address = "123 Maple Street",    City = "New York",     Country = "USA",     Status = "Active",   TotalOrders = 8,  TotalSpent = 1240.50m,  CreatedAt = DateTime.UtcNow.AddMonths(-14) },
            new() { Id = 2,  Name = "Bob Martinez",     Email = "bob.martinez@email.com",    Phone = "+1-555-0102", Address = "456 Oak Avenue",      City = "Los Angeles",  Country = "USA",     Status = "Active",   TotalOrders = 5,  TotalSpent = 780.00m,   CreatedAt = DateTime.UtcNow.AddMonths(-11) },
            new() { Id = 3,  Name = "Carol Williams",   Email = "carol.w@email.com",         Phone = "+44-20-5555", Address = "78 Baker Street",     City = "London",       Country = "UK",      Status = "Active",   TotalOrders = 12, TotalSpent = 2150.75m,  CreatedAt = DateTime.UtcNow.AddMonths(-20) },
            new() { Id = 4,  Name = "David Chen",       Email = "david.chen@techcorp.com",   Phone = "+65-9555-01", Address = "10 Orchard Road",     City = "Singapore",    Country = "Singapore", Status = "Active", TotalOrders = 3,  TotalSpent = 440.00m,   CreatedAt = DateTime.UtcNow.AddMonths(-6)  },
            new() { Id = 5,  Name = "Eva Schmidt",      Email = "eva.schmidt@webmail.de",    Phone = "+49-30-5555", Address = "Unter den Linden 5",  City = "Berlin",       Country = "Germany", Status = "Active",   TotalOrders = 7,  TotalSpent = 1090.25m,  CreatedAt = DateTime.UtcNow.AddMonths(-9)  },
            new() { Id = 6,  Name = "Frank Nguyen",     Email = "frank.n@startup.io",        Phone = "+1-555-0106", Address = "321 Pine Road",       City = "San Francisco",Country = "USA",     Status = "Inactive", TotalOrders = 1,  TotalSpent = 59.99m,    CreatedAt = DateTime.UtcNow.AddMonths(-3)  },
            new() { Id = 7,  Name = "Grace Kim",        Email = "grace.kim@corp.kr",         Phone = "+82-2-5555",  Address = "15 Gangnam-daero",    City = "Seoul",        Country = "South Korea", Status = "Active", TotalOrders = 9, TotalSpent = 1875.00m,  CreatedAt = DateTime.UtcNow.AddMonths(-18) },
            new() { Id = 8,  Name = "Harry Patel",      Email = "h.patel@gmail.com",         Phone = "+91-98-5555", Address = "42 MG Road",          City = "Mumbai",       Country = "India",   Status = "Active",   TotalOrders = 4,  TotalSpent = 620.50m,   CreatedAt = DateTime.UtcNow.AddMonths(-7)  },
            new() { Id = 9,  Name = "Isabella Torres",  Email = "isa.torres@outlook.com",    Phone = "+34-91-5555", Address = "Calle Mayor 99",      City = "Madrid",       Country = "Spain",   Status = "Active",   TotalOrders = 6,  TotalSpent = 945.00m,   CreatedAt = DateTime.UtcNow.AddMonths(-12) },
            new() { Id = 10, Name = "James Wilson",     Email = "james.w@business.au",       Phone = "+61-2-5555",  Address = "88 George Street",    City = "Sydney",       Country = "Australia", Status = "Active", TotalOrders = 11, TotalSpent = 3200.00m,  CreatedAt = DateTime.UtcNow.AddMonths(-24) },
            new() { Id = 11, Name = "Karen Lee",        Email = "karen.lee@company.com",     Phone = "+1-555-0111", Address = "500 Commerce Blvd",   City = "Chicago",      Country = "USA",     Status = "Active",   TotalOrders = 2,  TotalSpent = 310.00m,   CreatedAt = DateTime.UtcNow.AddMonths(-2)  },
            new() { Id = 12, Name = "Liam O'Brien",     Email = "liam.obrien@irishmail.ie",  Phone = "+353-1-5555", Address = "7 O'Connell Street",  City = "Dublin",       Country = "Ireland", Status = "Inactive", TotalOrders = 0,  TotalSpent = 0m,        CreatedAt = DateTime.UtcNow.AddMonths(-1)  },
        };
        _nextId = _customers.Max(c => c.Id) + 1;
    }

    public List<Customer> GetAll() => _customers.ToList();

    public Customer? GetById(int id) => _customers.FirstOrDefault(c => c.Id == id);

    public Customer? GetByEmail(string email) =>
        _customers.FirstOrDefault(c => c.Email.Equals(email, StringComparison.OrdinalIgnoreCase));

    public Customer Create(CreateCustomerDto dto)
    {
        var customer = new Customer
        {
            Id          = _nextId++,
            Name        = dto.Name,
            Email       = dto.Email,
            Phone       = dto.Phone,
            Address     = dto.Address,
            City        = dto.City,
            Country     = dto.Country,
            Status      = dto.Status,
            CreatedAt   = DateTime.UtcNow
        };
        _customers.Add(customer);
        return customer;
    }

    public Customer? Update(int id, CreateCustomerDto dto)
    {
        var customer = GetById(id);
        if (customer is null) return null;
        customer.Name    = dto.Name;
        customer.Email   = dto.Email;
        customer.Phone   = dto.Phone;
        customer.Address = dto.Address;
        customer.City    = dto.City;
        customer.Country = dto.Country;
        customer.Status  = dto.Status;
        return customer;
    }

    public bool Delete(int id)
    {
        var customer = GetById(id);
        if (customer is null) return false;
        _customers.Remove(customer);
        return true;
    }
}
