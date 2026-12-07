namespace NutriPlan.Models
{
    /// <summary>
    /// Результат расчёта пищевой ценности блюда.
    /// </summary>
    public class CalculationResult
    {
        /// <summary>
        /// Уникальный идентификатор расчёта в текущей истории.
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Название блюда.
        /// </summary>
        public string DishName { get; set; } = string.Empty;

        /// <summary>
        /// Общий вес блюда в граммах.
        /// </summary>
        public double TotalWeight { get; set; }

        /// <summary>
        /// Общая калорийность блюда, ккал.
        /// </summary>
        public double TotalCalories { get; set; }

        /// <summary>
        /// Общее количество белков в блюде, г.
        /// </summary>
        public double TotalProteins { get; set; }

        /// <summary>
        /// Общее количество жиров в блюде, г.
        /// </summary>
        public double TotalFats { get; set; }

        /// <summary>
        /// Общее количество углеводов в блюде, г.
        /// </summary>
        public double TotalCarbs { get; set; }

        /// <summary>
        /// Дата и время выполнения расчёта.
        /// </summary>
        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}