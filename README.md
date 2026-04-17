# MicroStore — ASP.NET Core Microservices + Angular

A complete microservices demo application built with **ASP.NET Core 8** Web APIs and an **Angular 19** frontend.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  Angular Frontend                    │
│              http://localhost:4200                   │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP
                       ▼
┌─────────────────────────────────────────────────────┐
│              API Gateway (Ocelot)                    │
│              http://localhost:5000                   │
└──────────┬───────────────────────────┬──────────────┘
           │                           │
           ▼                           ▼
┌──────────────────┐       ┌──────────────────────┐
│  ProductService  │       │    OrderService       │
│ localhost:5001   │       │  localhost:5002        │
│                  │       │                       │
│  GET /products   │       │  GET /orders          │
│  POST /products  │       │  POST /orders         │
│  PUT /products   │       │  PATCH /orders/status │
│  DELETE /products│       │  DELETE /orders       │
└──────────────────┘       └──────────────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 19 (standalone components, lazy loading) |
| API Gateway | ASP.NET Core 8 + Ocelot |
| Product Service | ASP.NET Core 8 Web API |
| Order Service | ASP.NET Core 8 Web API |
| API Docs | Swagger / OpenAPI |
| Data | In-memory (no database required) |

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/) and npm
- PowerShell (Windows) or Terminal (macOS/Linux)

## Quick Start (Windows PowerShell)

Run the startup script to launch all services at once:

```powershell
.\start-all.ps1
```

Then open [http://localhost:4200](http://localhost:4200) in your browser.

## Manual Start

Open 4 separate terminal windows and run each command:

**Terminal 1 — ProductService**
```bash
cd ProductService
dotnet run
```

**Terminal 2 — OrderService**
```bash
cd OrderService
dotnet run
```

**Terminal 3 — ApiGateway**
```bash
cd ApiGateway
dotnet run
```

**Terminal 4 — Angular Frontend**
```bash
cd frontend
npm start
```

## Service URLs

| Service | URL |
|---------|-----|
| Angular App | http://localhost:4200 |
| API Gateway | http://localhost:5000 |
| ProductService | http://localhost:5001 |
| ProductService Swagger | http://localhost:5001/swagger |
| OrderService | http://localhost:5002 |
| OrderService Swagger | http://localhost:5002/swagger |

## API Endpoints

### Product Service (via Gateway: `localhost:5000`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List all products |
| GET | `/api/products?category=Electronics` | Filter by category |
| GET | `/api/products/{id}` | Get product by ID |
| POST | `/api/products` | Create new product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |
| GET | `/api/products/health` | Health check |

### Order Service (via Gateway: `localhost:5000`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | List all orders |
| GET | `/api/orders/{id}` | Get order by ID |
| POST | `/api/orders` | Create new order |
| PATCH | `/api/orders/{id}/status` | Update order status |
| DELETE | `/api/orders/{id}` | Delete order |
| GET | `/api/orders/health` | Health check |

## Sample API Requests

### Create a Product
```json
POST http://localhost:5000/api/products
{
  "name": "Gaming Headset",
  "description": "7.1 surround sound gaming headset",
  "price": 79.99,
  "stock": 100,
  "category": "Accessories"
}
```

### Create an Order
```json
POST http://localhost:5000/api/orders
{
  "customerName": "Jane Doe",
  "customerEmail": "jane@example.com",
  "items": [
    {
      "productId": 1,
      "productName": "Laptop Pro",
      "quantity": 1,
      "unitPrice": 1299.99
    }
  ]
}
```

### Update Order Status
```json
PATCH http://localhost:5000/api/orders/1/status
{
  "status": "Shipped"
}
```

## Project Structure

```
MicroservicesApplication/
├── MicroservicesApplication.sln     # Solution file
├── start-all.ps1                    # Quick start script
│
├── ProductService/                  # Product Microservice
│   ├── Controllers/
│   │   └── ProductsController.cs
│   ├── Models/
│   │   └── Product.cs
│   ├── Data/
│   │   └── ProductRepository.cs
│   └── Program.cs
│
├── OrderService/                    # Order Microservice
│   ├── Controllers/
│   │   └── OrdersController.cs
│   ├── Models/
│   │   └── Order.cs
│   ├── Data/
│   │   └── OrderRepository.cs
│   └── Program.cs
│
├── ApiGateway/                      # Ocelot API Gateway
│   ├── Program.cs
│   └── ocelot.json                  # Route configuration
│
└── frontend/                        # Angular 19 App
    └── src/
        ├── app/
        │   ├── components/
        │   │   ├── dashboard/       # Overview & stats
        │   │   ├── products/        # Product CRUD
        │   │   ├── orders/          # Order management
        │   │   └── nav/             # Navigation bar
        │   ├── models/              # TypeScript interfaces
        │   ├── services/            # HTTP services
        │   ├── app.routes.ts
        │   └── app.config.ts
        └── environments/
            └── environment.ts
```
