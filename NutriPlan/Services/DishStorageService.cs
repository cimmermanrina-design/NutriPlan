using Microsoft.EntityFrameworkCore;
using NutriPlan.Data;
using NutriPlan.Models;

namespace NutriPlan.Services
{
    /// <summary>
    /// Сервис хранения блюд в PostgreSQL
    /// или оперативной памяти сервера.
    /// </summary>
    public class DishStorageService
    {
        private readonly NutriPlanDbContext? _dbContext;

        private static readonly List<SavedDish> _memoryDishes = new();
        private static readonly object _lock = new();
        private static int _nextId = 1;

        public DishStorageService(NutriPlanDbContext? dbContext)
        {
            _dbContext = dbContext;
        }

        // Получение блюд конкретного посетителя
        public async Task<List<CalculationResult>> GetAsync(
            string ownerKey)
        {
            if (_dbContext != null)
            {
                var dishes = await _dbContext.Dishes
                    .AsNoTracking()
                    .Where(dish => dish.OwnerKey == ownerKey)
                    .OrderByDescending(dish => dish.CreatedAt)
                    .ToListAsync();

                return dishes.Select(ToResult).ToList();
            }

            lock (_lock)
            {
                return _memoryDishes
                    .Where(dish => dish.OwnerKey == ownerKey)
                    .OrderByDescending(dish => dish.CreatedAt)
                    .Select(ToResult)
                    .ToList();
            }
        }

        // Сохранение блюда
        public async Task<CalculationResult> SaveAsync(
            string ownerKey,
            CalculationResult result,
            List<Ingredient> ingredients)
        {
            var dish = new SavedDish
            {
                OwnerKey = ownerKey,
                DishName = result.DishName,
                TotalWeight = result.TotalWeight,
                TotalCalories = result.TotalCalories,
                TotalProteins = result.TotalProteins,
                TotalFats = result.TotalFats,
                TotalCarbs = result.TotalCarbs,
                CreatedAt = DateTime.UtcNow,

                Ingredients = ingredients.Select(ingredient =>
                    new DishIngredient
                    {
                        Name = ingredient.Name,
                        Weight = ingredient.Weight,
                        CaloriesPer100g = ingredient.CaloriesPer100g,
                        ProteinsPer100g = ingredient.ProteinsPer100g,
                        FatsPer100g = ingredient.FatsPer100g,
                        CarbsPer100g = ingredient.CarbsPer100g
                    }).ToList()
            };

            if (_dbContext != null)
            {
                // Создание посетителя, если его ещё нет в БД
                await _dbContext.Database.ExecuteSqlInterpolatedAsync($"""
                    INSERT INTO "Visitors" ("OwnerKey", "CreatedAt")
                    VALUES ({ownerKey}, {DateTime.UtcNow})
                    ON CONFLICT ("OwnerKey") DO NOTHING;
                    """);

                // Получение идентификаторов внешних продуктов
                var externalProductIds = ingredients
                    .Where(ingredient =>
                        ingredient.Source == "Open Food Facts" &&
                        !string.IsNullOrWhiteSpace(ingredient.SourceProductId))
                    .Select(ingredient => ingredient.SourceProductId!)
                    .Distinct()
                    .ToList();

                if (externalProductIds.Count > 0)
                {
                    var productIds = await _dbContext.Products
                        .AsNoTracking()
                        .Where(product =>
                            product.Source == "Open Food Facts" &&
                            externalProductIds.Contains(product.SourceProductId))
                        .ToDictionaryAsync(
                            product => product.SourceProductId,
                            product => product.Id);

                    // Связывание ингредиентов с продуктами из БД
                    for (int i = 0; i < ingredients.Count; i++)
                    {
                        var ingredient = ingredients[i];

                        if (ingredient.Source == "Open Food Facts" &&
                            ingredient.SourceProductId != null &&
                            productIds.TryGetValue(
                                ingredient.SourceProductId,
                                out var productId))
                        {
                            dish.Ingredients[i].ProductId = productId;
                        }
                    }
                }

                // Сохранение блюда вместе с ингредиентами
                _dbContext.Dishes.Add(dish);
                await _dbContext.SaveChangesAsync();

                return ToResult(dish);
            }

            lock (_lock)
            {
                dish.Id = _nextId++;

                _memoryDishes.Add(dish);

                return ToResult(dish);
            }
        }

        // Удаление блюда конкретного посетителя
        public async Task<bool> DeleteAsync(
            string ownerKey,
            int id)
        {
            if (_dbContext != null)
            {
                var deletedCount = await _dbContext.Dishes
                    .Where(dish =>
                        dish.Id == id &&
                        dish.OwnerKey == ownerKey)
                    .ExecuteDeleteAsync();

                return deletedCount > 0;
            }

            lock (_lock)
            {
                return _memoryDishes.RemoveAll(dish =>
                    dish.Id == id &&
                    dish.OwnerKey == ownerKey) > 0;
            }
        }

        // Преобразование модели БД в результат расчёта
        private static CalculationResult ToResult(SavedDish dish)
        {
            return new CalculationResult
            {
                Id = dish.Id,
                DishName = dish.DishName,
                TotalWeight = dish.TotalWeight,
                TotalCalories = dish.TotalCalories,
                TotalProteins = dish.TotalProteins,
                TotalFats = dish.TotalFats,
                TotalCarbs = dish.TotalCarbs,
                CreatedAt = dish.CreatedAt
            };
        }
    }
}