import type { Ingredient } from '../types/Ingredient'
import type { CalculationResult } from '../types/CalculationResult'

const API_URL = ''

function mapIngredients(ingredients: Ingredient[]) {
  return ingredients.map(ingredient => ({
    name: ingredient.name,
    weight: ingredient.weight,
    caloriesPer100g: ingredient.caloriesPer100g,
    proteinsPer100g: ingredient.proteinsPer100g,
    fatsPer100g: ingredient.fatsPer100g,
    carbsPer100g: ingredient.carbsPer100g,
    source: ingredient.source ?? null,
    sourceProductId: ingredient.sourceProductId ?? null,
  }))
}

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
      ingredients: mapIngredients(ingredients),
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
      ingredients: mapIngredients(ingredients),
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