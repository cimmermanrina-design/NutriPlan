
namespace NutriPlan.Models
{
    public class Ingredient
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public double Weight { get; set; }

        public double CaloriesPer100g { get; set; }

        public double ProteinsPer100g { get; set; }

        public double FatsPer100g { get; set; }

        public double CarbsPer100g { get; set; }
    }
}