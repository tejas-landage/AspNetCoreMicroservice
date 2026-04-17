# Creates MicroStore-Demo.docx and MicroStore-Demo.pptx for stakeholder demos.
# Requires Microsoft Word and PowerPoint installed (Windows COM).

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$wordPath  = Join-Path $root 'MicroStore-Demo.docx'
$pptPath   = Join-Path $root 'MicroStore-Demo.pptx'

function New-WordDocument {
  param([string]$Path)
  $word = $null
  $doc = $null
  try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $doc = $word.Documents.Add()

    function Add-Title($t) {
      $p = $doc.Paragraphs.Add()
      $p.Range.Text = $t
      $p.Range.Font.Name = 'Segoe UI'
      $p.Range.Font.Size = 22
      $p.Range.Font.Bold = $true
      $p.Range.InsertParagraphAfter()
    }
    function Add-H2($t) {
      $p = $doc.Paragraphs.Add()
      $p.Range.Text = $t
      $p.Range.Font.Name = 'Segoe UI'
      $p.Range.Font.Size = 14
      $p.Range.Font.Bold = $true
      $p.Range.InsertParagraphAfter()
    }
    function Add-P($t) {
      $p = $doc.Paragraphs.Add()
      $p.Range.Text = $t
      $p.Range.Font.Name = 'Segoe UI'
      $p.Range.Font.Size = 11
      $p.Range.InsertParagraphAfter()
    }
    function Add-Bullet($items) {
      foreach ($i in $items) {
        $p = $doc.Paragraphs.Add()
        $p.Range.Text = [char]0x2022 + ' ' + $i
        $p.Range.Font.Name = 'Segoe UI'
        $p.Range.Font.Size = 11
        $p.Range.InsertParagraphAfter()
      }
    }

    Add-Title 'MicroStore - Microservices Demo Application'
    Add-P 'Document version: demo handout for presentations'
    Add-P ''

    Add-H2 '1. Executive summary'
    Add-P 'MicroStore is a sample microservices application that demonstrates distributed APIs, an API gateway, and a modern Angular single-page application. It is suitable for technical demos, training, and architecture walkthroughs.'

    Add-H2 '2. Business capabilities'
    Add-Bullet @(
      'Product catalog - CRUD, categories, search'
      'Orders - line items, status workflow, revenue views'
      'Customers - profiles, active/inactive, filtering'
      'Inventory - stock levels, adjustments, low-stock alerts'
      'Dashboard - KPIs, service health, quick navigation'
      'Help Center chatbot - contextual FAQs per screen'
    )

    Add-H2 '3. Architecture overview'
    Add-P 'Client: Angular 21 (standalone components, lazy routes, session-based login).'
    Add-P 'Gateway: Ocelot API Gateway exposes a single base URL; routes forward to downstream services.'
    Add-P 'Services: Four ASP.NET Core 8 Web APIs; each runs on its own port with Swagger.'
    Add-P 'Data: In-memory repositories with seed data (no external database required for the demo).'

    Add-H2 '4. Services and ports'
    Add-Bullet @(
      'ProductService      - http://localhost:5001'
      'OrderService        - http://localhost:5002'
      'CustomerService     - http://localhost:5003'
      'InventoryService    - http://localhost:5004'
      'API Gateway (Ocelot)- http://localhost:5100'
      'Angular frontend    - http://localhost:4200'
    )

    Add-H2 '5. Technology stack'
    Add-Bullet @(
      'Backend: ASP.NET Core 8, Swashbuckle (Swagger)'
      'Gateway: Ocelot'
      'Frontend: Angular 21, RxJS, HttpClient'
      'Tooling: Visual Studio / VS Code / Cursor, .NET SDK, Node.js'
    )

    Add-H2 '6. Running the demo'
    Add-P 'From the solution folder, run: .\start-all.ps1'
    Add-P 'Wait until all windows show "Now listening" or ~30 seconds, then open the browser at http://localhost:4200'
    Add-P 'Demo login: Username Admin, Password Admin@123'

    Add-H2 '7. Suggested demo flow (10-15 minutes)'
    Add-Bullet @(
      'Show architecture slide - gateway vs microservices'
      'Log in; walk through dashboard stat cards and quick actions'
      'Products - add or edit a product; show validation'
      'Orders - create order with line items; filter by status'
      'Customers - filter active/inactive'
      'Inventory - adjust stock; show low-stock state'
      'Open Swagger for one service to show raw REST contracts'
      'Optional: stop one microservice to illustrate fault isolation'
    )

    Add-H2 '8. IDE and AI-assisted development'
    Add-P 'Typical workflow: Cursor IDE (or VS Code) with Git, .NET CLI, and Angular CLI. AI assistants (e.g. Cursor) can accelerate scaffolding, refactors, and documentation; final behavior should always be verified by building and running the application.'

    $doc.SaveAs([ref]$Path, [ref]12) # wdFormatXMLDocument = 12 (.docx)
    Write-Host "Saved: $Path" -ForegroundColor Green
  }
  finally {
    if ($doc) { $doc.Close() | Out-Null }
    if ($word) { $word.Quit() | Out-Null; [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null }
  }
}

function New-PowerPointDeck {
  param([string]$Path)
  $ppt = $null
  $pres = $null
  try {
    $ppt = New-Object -ComObject PowerPoint.Application
    $ppt.Visible = [int]1
    $pres = $ppt.Presentations.Add()

    $slideLayoutTitle = 1       # ppLayoutTitle
    $slideLayoutText = 2        # ppLayoutText

    function Add-SlideTitleBody($title, $lines) {
      $slide = $pres.Slides.Add($pres.Slides.Count + 1, $slideLayoutText)
      $slide.Shapes.Title.TextFrame.TextRange.Text = $title
      $tf = $slide.Shapes.Item(2).TextFrame.TextRange
      $tf.Text = ($lines -join "`r")
      $tf.Font.Size = 18
    }

    $s1 = $pres.Slides.Add(1, $slideLayoutTitle)
    $s1.Shapes.Title.TextFrame.TextRange.Text = 'MicroStore'
    $s1.Shapes.Item(2).TextFrame.TextRange.Text = 'Microservices Demo - ASP.NET Core 8 + Angular 21 + Ocelot'

    Add-SlideTitleBody 'What is MicroStore?' @(
      'Sample e-commerce style platform split into independent APIs'
      'Single-page app talks to one gateway URL'
      'Four domain services + gateway + Angular UI'
      'In-memory data - fast setup for demos'
    )

    Add-SlideTitleBody 'Architecture' @(
      'Browser to Angular (port 4200)'
      'Angular to API Gateway (port 5100)'
      'Gateway routes to: Products 5001, Orders 5002, Customers 5003, Inventory 5004'
      'Each service is independently deployable and has Swagger'
    )

    Add-SlideTitleBody 'Screens & features' @(
      'Login (session storage) - Admin / Admin@123'
      'Dashboard - KPIs, architecture panel, quick links'
      'Products, Orders, Customers, Inventory - full CRUD patterns'
      'Help Center - contextual FAQ accordion + search'
      'Responsive layout, toasts, loaders, delete confirmations'
    )

    Add-SlideTitleBody 'Tech stack' @(
      'ASP.NET Core 8 Web API'
      'Ocelot API Gateway'
      'Angular 21 (standalone, lazy loading)'
      'Development: Cursor / VS Code, .NET SDK, Node.js'
    )

    Add-SlideTitleBody 'Live demo checklist' @(
      'Run start-all.ps1, wait for services'
      'Open http://localhost:4200'
      'Sign in, then dashboard, then drill into each module'
      'Show Swagger on one port'
      'Optional: stop one service to show graceful failure'
    )

    Add-SlideTitleBody 'Thank you' @(
      'Questions?'
      'Repository: MicroservicesApplication'
      'Frontend: localhost:4200 | Gateway: localhost:5100'
    )

    $pres.SaveAs($Path)
    Write-Host "Saved: $Path" -ForegroundColor Green
  }
  finally {
    if ($pres) { $pres.Close() | Out-Null }
    if ($ppt) { $ppt.Quit() | Out-Null; [System.Runtime.InteropServices.Marshal]::ReleaseComObject($ppt) | Out-Null }
  }
}

Write-Host 'Creating Word document...' -ForegroundColor Cyan
try {
  New-WordDocument -Path $wordPath
} catch {
  Write-Warning "Word failed: $_"
}

Write-Host 'Creating PowerPoint deck...' -ForegroundColor Cyan
try {
  New-PowerPointDeck -Path $pptPath
} catch {
  Write-Warning "PowerPoint failed: $_"
}

Write-Host "`nOutput folder: $root" -ForegroundColor Yellow
