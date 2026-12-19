namespace NutriPlan.Models
{
    /// <summary>
    /// Модель ингредиента блюда.
    /// </summary>
    public class Ingredient
    {
        /// <summary>
        /// Идентификатор ингредиента.
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Источник данных о продукте.
        /// </summary>
        public string? Source { get; set; }

        /// <summary>
        /// Исходный идентификатор продукта в каталоге.
        /// </summary>
        public string? SourceProductId { get; set; }

        /// <summary>
        /// Название ингредиента.
        /// </summary>
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Вес ингредиента в граммах.
        /// </summary>
        public double Weight { get; set; }

        /// <summary>
        /// Калорийность на 100 граммов продукта, ккал.
        /// </summary>
        public double CaloriesPer100g { get; set; }

        /// <summary>
        /// Количество белков на 100 граммов продукта, г.
        /// </summary>
        public double ProteinsPer100g { get; set; }

        /// <summary>
        /// Количество жиров на 100 граммов продукта, г.
        /// </summary>
        public double FatsPer100g { get; set; }

        /// <summary>
        /// Количество углеводов на 100 граммов продукта, г.
        /// </summary>
        public double CarbsPer100g { get; set; }
    }
}