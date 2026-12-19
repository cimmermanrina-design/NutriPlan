namespace NutriPlan.Models
{
    /// <summary>
    /// Ингредиент сохранённого блюда.
    /// </summary>
    public class DishIngredient
    {
        public int Id { get; set; }

        public int? ProductId { get; set; }

        public CatalogProduct? Product { get; set; }

        public int DishId { get; set; }

        public string Name { get; set; } = string.Empty;

        public double Weight { get; set; }

        public double CaloriesPer100g { get; set; }

        public double ProteinsPer100g { get; set; }

        public double FatsPer100g { get; set; }

        public double CarbsPer100g { get; set; }

        public SavedDish Dish { get; set; } = null!;
    }
}