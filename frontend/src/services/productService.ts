
import type { Product } from '../types/Product'

const API_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_API_URL || 'https://localhost:7223')
  : ''

export async function searchProducts(
  query: string,
  signal?: AbortSignal
): Promise<Product[]> {
  const searchQuery = query.trim()

  if (searchQuery.length < 2 || searchQuery.length > 100) {
    throw new Error('Введите от 2 до 100 символов')
  }

  const response = await fetch(
    `${API_URL}/api/Products/search?query=${encodeURIComponent(searchQuery)}`,
    { signal }
  )

  if (!response.ok) {
    if (response.status === 504) {
      throw new Error('Сервис поиска не ответил вовремя. Попробуйте ещё раз')
    }

    if (response.status === 502) {
      throw new Error('Внешняя база продуктов временно недоступна')
    }

    throw new Error(`Ошибка поиска: ${response.status}`)
  }

  const products: Product[] = await response.json()

  return products.map(product => ({
    ...product,
    id: `off-${product.id}`,
    category: 'Из внешней базы',
    source: 'Open Food Facts'
  }))
}
