import { createContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { Ingredient } from '../types/Ingredient'

interface IngredientsContextType {
  ingredients: Ingredient[]
  addIngredient: (ingredient: Ingredient) => void
  removeIngredient: (index: number) => void
  updateWeight: (index: number, weight: number) => void
  clearIngredients: () => void
}

export const IngredientsContext =
  createContext<IngredientsContextType | null>(null)

export function IngredientsProvider({
  children,
}: {
  children: ReactNode
}) {
  const [ingredients, setIngredients] = useState<Ingredient[]>(() => {
    try {
      const saved = localStorage.getItem('nutriplan-ingredients')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(
      'nutriplan-ingredients',
      JSON.stringify(ingredients)
    )
  }, [ingredients])

  function addIngredient(ingredient: Ingredient) {
    setIngredients((previous) => {
      const existing = previous.find(
        (item) => item.id === ingredient.id
      )

      if (existing) {
        return previous.map((item) =>
          item.id === ingredient.id
            ? { ...item, weight: item.weight + ingredient.weight }
            : item
        )
      }

      return [...previous, ingredient]
    })
  }

  function removeIngredient(index: number) {
    setIngredients((previous) =>
      previous.filter((_, itemIndex) => itemIndex !== index)
    )
  }

  function updateWeight(index: number, weight: number) {
    if (!Number.isFinite(weight) || weight <= 0) return

    setIngredients((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index ? { ...item, weight } : item
      )
    )
  }

  function clearIngredients() {
    setIngredients([])
  }

  return (
    <IngredientsContext.Provider
      value={{
        ingredients,
        addIngredient,
        removeIngredient,
        updateWeight,
        clearIngredients,
      }}
    >
      {children}
    </IngredientsContext.Provider>
  )
}