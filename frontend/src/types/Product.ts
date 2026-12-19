export interface Product {
  id: string
  name: string
  category: string
  caloriesPer100g: number
  proteinsPer100g: number
  fatsPer100g: number
  carbsPer100g: number
  brand?: string
  imageUrl?: string | null
  source?: string
  sourceProductId?: string
}