using Microsoft.OpenApi.Models;
using System.Reflection;

var builder = WebApplication.CreateBuilder(args);

// Регистрация контроллеров
builder.Services.AddControllers();

// Регистрация сервиса расчёта КБЖУ
builder.Services.AddScoped<NutriPlan.Services.CalculationService>();

// Регистрация сервиса внешнего API продуктов
builder.Services.AddScoped<NutriPlan.Services.OpenFoodFactsService>();

// Настройка клиента для Open Food Facts API
builder.Services.AddHttpClient("OpenFoodFacts", client =>
{
    client.BaseAddress = new Uri("https://world.openfoodfacts.org/");
    client.Timeout = TimeSpan.FromSeconds(15);

    client.DefaultRequestHeaders.UserAgent.ParseAdd("NutriPlan/1.0");
    client.DefaultRequestHeaders.Accept.ParseAdd("application/json");
});

// Настройка CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("NutriPlanFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Настройка Swagger
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "NutriPlan API",
        Version = "v1",
        Description = "REST API для расчёта калорийности, белков, жиров и углеводов блюд на основе их ингредиентов."
    });

    // Подключение XML-документации
    var xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);

    options.IncludeXmlComments(xmlPath);
});

var app = builder.Build();

// Подключение Swagger
app.UseSwagger();

app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "NutriPlan API v1");
    options.DocumentTitle = "NutriPlan — документация API";
});

app.UseHttpsRedirection();

// Подключение клиентской части React
app.UseDefaultFiles();
app.UseStaticFiles();

app.UseRouting();

// Подключение CORS
app.UseCors("NutriPlanFrontend");

app.UseAuthorization();

// Подключение серверного API
app.MapControllers();

// Обработка неизвестных маршрутов API
app.MapFallback("/api/{**path}", () => Results.NotFound());

// Поддержка маршрутизации React
app.MapFallbackToFile("index.html");

app.Run();