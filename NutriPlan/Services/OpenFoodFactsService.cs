
using System.Text.Json;
using NutriPlan.Models;

namespace NutriPlan.Services
{
    /// <summary>
    /// Сервис взаимодействия с Open Food Facts API.
    /// </summary>
    public class OpenFoodFactsService
    {
        private readonly HttpClient _httpClient;

        public OpenFoodFactsService(
            IHttpClientFactory httpClientFactory)
        {
            _httpClient = httpClientFactory
                .CreateClient("OpenFoodFacts");
        }

        /// <summary>
        /// Поиск продуктов по названию.
        /// </summary>
        public async Task<List<ExternalProduct>> SearchProductsAsync(
            string query,
            CancellationToken cancellationToken = default)
        {
            var products = new List<ExternalProduct>();

            if (string.IsNullOrWhiteSpace(query))
                return products;

            var encodedQuery = Uri.EscapeDataString(query.Trim());

            var url = $"cgi/search.pl?search_terms={encodedQuery}" +
                      "&search_simple=1&action=process&json=1" +
                      "&page_size=10" +
                      "&fields=code,product_name,product_name_ru," +
                      "brands,categories,image_front_small_url,nutriments";

            using var response = await _httpClient.GetAsync(
                url, cancellationToken);

            response.EnsureSuccessStatusCode();

            using var stream = await response.Content
                .ReadAsStreamAsync(cancellationToken);

            using var document = await JsonDocument.ParseAsync(
                stream, cancellationToken: cancellationToken);

            if (!document.RootElement.TryGetProperty(
                "products", out var items) ||
                items.ValueKind != JsonValueKind.Array)
            {
                return products;
            }

            var usedIds = new HashSet<string>();

            foreach (var item in items.EnumerateArray())
            {
                if (item.ValueKind != JsonValueKind.Object)
                    continue;

                var id = GetString(item, "code");
                var name = GetString(item, "product_name_ru");

                if (string.IsNullOrWhiteSpace(name))
                    name = GetString(item, "product_name");

                if (string.IsNullOrWhiteSpace(id) ||
                    string.IsNullOrWhiteSpace(name))
                {
                    continue;
                }

                if (!item.TryGetProperty(
                    "nutriments", out var nutrients) ||
                    nutrients.ValueKind != JsonValueKind.Object)
                {
                    continue;
                }

                var calories = GetNumber(
                    nutrients, "energy-kcal_100g");

                var proteins = GetNumber(
                    nutrients, "proteins_100g");

                var fats = GetNumber(
                    nutrients, "fat_100g");

                var carbs = GetNumber(
                    nutrients, "carbohydrates_100g");

                // Пропускаем продукты с неполными
                // или некорректными данными КБЖУ.
                if (calories is null ||
                    proteins is null ||
                    fats is null ||
                    carbs is null)
                {
                    continue;
                }

                if (!usedIds.Add(id))
                    continue;

                products.Add(new ExternalProduct
                {
                    Id = id,
                    Name = name,
                    Brand = GetString(item, "brands"),
                    Category = GetString(item, "categories"),
                    CaloriesPer100g = calories.Value,
                    ProteinsPer100g = proteins.Value,
                    FatsPer100g = fats.Value,
                    CarbsPer100g = carbs.Value,
                    ImageUrl = GetString(
                        item, "image_front_small_url"),
                    Source = "Open Food Facts"
                });
            }

            return products;
        }

        private static string GetString(
            JsonElement element, string propertyName)
        {
            if (element.TryGetProperty(
                propertyName, out var value) &&
                value.ValueKind == JsonValueKind.String)
            {
                return value.GetString() ?? string.Empty;
            }

            return string.Empty;
        }

        private static double? GetNumber(
            JsonElement element, string propertyName)
        {
            if (element.TryGetProperty(
                propertyName, out var value) &&
                value.ValueKind == JsonValueKind.Number &&
                value.TryGetDouble(out var number) &&
                double.IsFinite(number) &&
                number >= 0)
            {
                return number;
            }

            return null;
        }
    }
}
