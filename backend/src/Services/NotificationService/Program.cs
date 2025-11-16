using MassTransit;
using NotificationService.Consumers;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:3000", "http://localhost:3001")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

// Configure MassTransit with RabbitMQ
var rabbitMqConfig = builder.Configuration.GetSection("RabbitMQ");
builder.Services.AddMassTransit(x =>
{
    // Set endpoint name formatter to prefix all queues with service name
    // This ensures each service gets its own queues automatically for all consumers
    x.SetEndpointNameFormatter(new KebabCaseEndpointNameFormatter("notification-service", false));

    // Register consumers with retry policies
    x.AddConsumer<InventoryUpdatedConsumer>(c =>
    {
        // Retry policy: exponential backoff with 3 retries
        c.UseMessageRetry(r => r.Exponential(3, TimeSpan.FromSeconds(2), TimeSpan.FromSeconds(30), TimeSpan.FromSeconds(2)));
    });

    x.AddConsumer<OutOfStockConsumer>(c =>
    {
        // Retry policy: exponential backoff with 3 retries
        c.UseMessageRetry(r => r.Exponential(3, TimeSpan.FromSeconds(2), TimeSpan.FromSeconds(30), TimeSpan.FromSeconds(2)));
    });

    x.AddConsumer<OrderDeliveredConsumer>(c =>
    {
        // Retry policy: exponential backoff with 3 retries
        c.UseMessageRetry(r => r.Exponential(3, TimeSpan.FromSeconds(2), TimeSpan.FromSeconds(30), TimeSpan.FromSeconds(2)));
    });

    x.UsingRabbitMq((context, cfg) =>
    {
        cfg.Host(
            rabbitMqConfig["HostName"] ?? "localhost",
            ushort.Parse(rabbitMqConfig["Port"] ?? "5672"),
            "/",
            h =>
            {
                h.Username(rabbitMqConfig["UserName"] ?? "guest");
                h.Password(rabbitMqConfig["Password"] ?? "guest");
            });

        // Configure endpoints - MassTransit will automatically create queues with service prefix
        cfg.ConfigureEndpoints(context);

        // Global retry policy for publish failures
        cfg.UseMessageRetry(r => r.Exponential(3, TimeSpan.FromSeconds(1), TimeSpan.FromSeconds(10), TimeSpan.FromSeconds(2)));
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// Use CORS
app.UseCors();

// Health check endpoint
app.MapGet("/health", () => Results.Ok(new { status = "healthy", service = "NotificationService" }))
    .WithName("HealthCheck")
    .WithTags("Health");

app.Run();
