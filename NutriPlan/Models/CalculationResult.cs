
namespace NutriPlan.Models
{
    public class CalculationResult
    {
        public int Id { get; set; }

        public string DishName { get; set; } = string.Empty;

        public double TotalWeight { get; set; }

        public double TotalCalories { get; set; }

        public double TotalProteins { get; set; }

        public double TotalFats { get; set; }

        public double TotalCarbs { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}