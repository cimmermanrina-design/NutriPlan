import type { Ingredient } from '../types/Ingredient'
import type { CalculationResult } from '../types/CalculationResult'

const API_URL = import.meta.env.DEV
    ? (import.meta.env.VITE_API_URL || 'https://localhost:7223')
    : ''

export async function calculateDish(
  dishName: string,
  ingredients: Ingredient[]
): Promise<CalculationResult> {

  const response = await fetch(`${API_URL}/api/Calculation`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      dishName,
      ingredients: ingredients.map((ingredient) => ({
        name: ingredient.name,
        weight: ingredient.weight,
        caloriesPer100g: ingredient.caloriesPer100g,
        proteinsPer100g: ingredient.proteinsPer100g,
        fatsPer100g: ingredient.fatsPer100g,
        carbsPer100g: ingredient.carbsPer100g,
      })),
    }),
  })

  if (!response.ok) {
    throw new Error(`Ошибка расчёта: ${response.status}`)
  }

  return await response.json()
}

export async function getCalculations(): Promise<CalculationResult[]> {
  const response = await fetch(`${API_URL}/api/Calculation`)

  if (!response.ok) {
    throw new Error(`Ошибка загрузки: ${response.status}`)
  }

  return await response.json()
}
export async function saveDish(
    dishName: string,
    ingredients: Ingredient[]
): Promise<CalculationResult> {
    const response = await fetch(`${API_URL}/api/Calculation/save`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            dishName,
            ingredients: ingredients.map((ingredient) => ({
                name: ingredient.name,
                weight: ingredient.weight,
                caloriesPer100g: ingredient.caloriesPer100g,
                proteinsPer100g: ingredient.proteinsPer100g,
                fatsPer100g: ingredient.fatsPer100g,
                carbsPer100g: ingredient.carbsPer100g,
            })),
        }),
    })

    if (!response.ok) {
        throw new Error(`Ошибка сохранения: ${response.status}`)
    }

    return await response.json()
}
export async function deleteDish(id: number): Promise<void> {
    const response = await fetch(
        `${API_URL}/api/Calculation/${id}`,
        {
            method: 'DELETE',
        }
    )

    if (!response.ok) {
        throw new Error(
            `Ошибка удаления блюда: ${response.status}`
        )
    }
}