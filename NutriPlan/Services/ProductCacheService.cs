using Microsoft.EntityFrameworkCore;
using NutriPlan.Data;
using NutriPlan.Models;

namespace NutriPlan.Services
{
    /// <summary>
    /// Сервис кеширования продуктов из Open Food Facts.
    /// </summary>
    public class ProductCacheService
    {
        private readonly NutriPlanDbContext? _dbContext;

        private const string SourceName = "Open Food Facts";

        public ProductCacheService(
            NutriPlanDbContext? dbContext)
        {
            _dbContext = dbContext;
        }

        // Сохранение полученных продуктов
        public async Task SaveAsync(
            List<ExternalProduct> products,
            CancellationToken cancellationToken = default)
        {
            if (_dbContext == null)
                return;

            var updatedAt = DateTime.UtcNow;

            foreach (var product in products)
            {
                if (string.IsNullOrWhiteSpace(product.Id))
                    continue;

                var imageUrl = product.ImageUrl ?? string.Empty;

                await _dbContext.Database
                    .ExecuteSqlInterpolatedAsync($"""
                    INSERT INTO "Products" (
                        "Source",
                        "SourceProductId",
                        "Name",
                        "Category",
                        "Brand",
                        "ImageUrl",
                        "CaloriesPer100g",
                        "ProteinsPer100g",
                        "FatsPer100g",
                        "CarbsPer100g",
                        "UpdatedAt"
                    )
                    VALUES (
                        {SourceName},
                        {product.Id},
                        {product.Name},
                        {product.Category},
                        {product.Brand},
                        {imageUrl},
                        {product.CaloriesPer100g},
                        {product.ProteinsPer100g},
                        {product.FatsPer100g},
                        {product.CarbsPer100g},
                        {updatedAt}
                    )
                    ON CONFLICT ("Source", "SourceProductId")
                    DO UPDATE SET
                        "Name" = EXCLUDED."Name",
                        "Category" = EXCLUDED."Category",
                        "Brand" = EXCLUDED."Brand",
                        "ImageUrl" = EXCLUDED."ImageUrl",
                        "CaloriesPer100g" = EXCLUDED."CaloriesPer100g",
                        "ProteinsPer100g" = EXCLUDED."ProteinsPer100g",
                        "FatsPer100g" = EXCLUDED."FatsPer100g",
                        "CarbsPer100g" = EXCLUDED."CarbsPer100g",
                        "UpdatedAt" = EXCLUDED."UpdatedAt";
                    """, cancellationToken);
            }
        }

        // Поиск ранее сохранённых продуктов
        public async Task<List<ExternalProduct>> SearchAsync(
            string query,
            CancellationToken cancellationToken = default)
        {
            if (_dbContext == null ||
                string.IsNullOrWhiteSpace(query))
            {
                return new List<ExternalProduct>();
            }

            var normalizedQuery = query.Trim().ToLower();

            return await _dbContext.Products
                .AsNoTracking()
                .Where(product =>
                    product.Source == SourceName &&
                    (
                        product.Name.ToLower()
                            .Contains(normalizedQuery) ||
                        product.Brand.ToLower()
                            .Contains(normalizedQuery) ||
                        product.Category.ToLower()
                            .Contains(normalizedQuery)
                    ))
                .OrderByDescending(product => product.UpdatedAt)
                .Take(10)
                .Select(product => new ExternalProduct
                {
                    Id = product.SourceProductId,
                    Name = product.Name,
                    Brand = product.Brand,
                    Category = product.Category,
                    CaloriesPer100g = product.CaloriesPer100g,
                    ProteinsPer100g = product.ProteinsPer100g,
                    FatsPer100g = product.FatsPer100g,
                    CarbsPer100g = product.CarbsPer100g,
                    ImageUrl = product.ImageUrl,
                    Source = product.Source
                })
                .ToListAsync(cancellationToken);
        }
    }
}