using CombinedService.Modules.Products.Data;
using CombinedService.Modules.Orders.Data;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

// Register both module repositories as singletons (in-memory data store)
builder.Services.AddSingleton<ProductRepository>();
builder.Services.AddSingleton<OrderRepository>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new()
    {
        Title = "Combined Service API",
        Version = "v1",
        Description = "Single application hosting both Products and Orders modules"
    });
});
var app = builder.Build();
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Combined Service API v1");
    c.RoutePrefix = "swagger";
});
app.UseCors("AllowAll");
app.UseAuthorization();
app.MapControllers();
// Health check endpoint showing both modules
app.MapGet("/health", () => new
{
    Application = "CombinedService",
    Status = "Healthy",
    Modules = new[] { "Products", "Orders" },
    Timestamp = DateTime.UtcNow
});
app.Run();
