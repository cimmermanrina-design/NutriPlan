
using System;
using System.Collections.Generic;
using NutriPlan.Models;

namespace NutriPlan.Services
{
    public class CalculationService
    {
        public CalculationResult Calculate(
            string dishName,
            List<Ingredient> ingredients)
        {
            if (ingredients == null || ingredients.Count == 0)
            {
                throw new ArgumentException(
                    "Список ингредиентов не может быть пустым.");
            }

            double totalWeight = 0;
            double totalCalories = 0;
            double totalProteins = 0;
            double totalFats = 0;
            double totalCarbs = 0;

            foreach (var ingredient in ingredients)
            {
                if (ingredient.Weight <= 0 ||
                    ingredient.CaloriesPer100g < 0 ||
                    ingredient.ProteinsPer100g < 0 ||
                    ingredient.FatsPer100g < 0 ||
                    ingredient.CarbsPer100g < 0)
                {
                    throw new ArgumentException(
                        "Некорректные данные ингредиента.");
                }

                double coefficient = ingredient.Weight / 100.0;

                totalWeight += ingredient.Weight;
                totalCalories += ingredient.CaloriesPer100g * coefficient;
                totalProteins += ingredient.ProteinsPer100g * coefficient;
                totalFats += ingredient.FatsPer100g * coefficient;
                totalCarbs += ingredient.CarbsPer100g * coefficient;
            }

            return new CalculationResult
            {
                DishName = dishName,
                TotalWeight = totalWeight,
                TotalCalories = Math.Round(totalCalories, 2),
                TotalProteins = Math.Round(totalProteins, 2),
                TotalFats = Math.Round(totalFats, 2),
                TotalCarbs = Math.Round(totalCarbs, 2),
                CreatedAt = DateTime.Now
            };
        }
    }
}