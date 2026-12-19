namespace NutriPlan.Models
{
    /// <summary>
    /// Продукт, сохранённый в базе данных NutriPlan.
    /// </summary>
    public class CatalogProduct
    {
        public int Id { get; set; }

        public string Source { get; set; } = string.Empty;

        public string SourceProductId { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;

        public string Category { get; set; } = string.Empty;

        public string Brand { get; set; } = string.Empty;

        public string ImageUrl { get; set; } = string.Empty;

        public double CaloriesPer100g { get; set; }

        public double ProteinsPer100g { get; set; }

        public double FatsPer100g { get; set; }

        public double CarbsPer100g { get; set; }

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}