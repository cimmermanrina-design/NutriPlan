
namespace NutriPlan.Models
{
    /// <summary>
    /// Продукт, полученный из внешнего API.
    /// </summary>
    public class ExternalProduct
    {
        public string Id { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;

        public string Brand { get; set; } = string.Empty;

        public string Category { get; set; } = string.Empty;

        public double CaloriesPer100g { get; set; }

        public double ProteinsPer100g { get; set; }

        public double FatsPer100g { get; set; }

        public double CarbsPer100g { get; set; }

        public string? ImageUrl { get; set; }

        public string Source { get; set; } = "Open Food Facts";
    }
}
