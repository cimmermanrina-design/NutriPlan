namespace NutriPlan.Models
{
    /// <summary>
    /// Блюдо, сохранённое в базе данных.
    /// </summary>
    public class SavedDish
    {
        public int Id { get; set; }

        public Visitor Visitor { get; set; } = null!;

        public string OwnerKey { get; set; } = string.Empty;

        public string DishName { get; set; } = string.Empty;

        public double TotalWeight { get; set; }

        public double TotalCalories { get; set; }

        public double TotalProteins { get; set; }

        public double TotalFats { get; set; }

        public double TotalCarbs { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public List<DishIngredient> Ingredients { get; set; } = new();
    }
}