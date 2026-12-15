
import { useState, useContext, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { products } from '../data/products'
import { IngredientsContext } from '../context/IngredientsContext'
import { searchProducts } from '../services/productService'
import type { Product } from '../types/Product'

const categories = [
  'Все продукты',
  'Овощи',
  'Фрукты',
  'Мясо',
  'Молочные продукты',
  'Крупы',
]

function ProductsPage() {
  const [mode, setMode] = useState<'local' | 'external'>('local')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Все продукты')

  const [externalSearch, setExternalSearch] = useState('')
  const [externalProducts, setExternalProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  const requestRef = useRef<AbortController | null>(null)

  const context = useContext(IngredientsContext)

  useEffect(() => {
    return () => {
      requestRef.current?.abort()
    }
  }, [])

  if (!context) {
    throw new Error('IngredientsProvider не подключён')
  }

  const { ingredients } = context

  const totalWeight = ingredients.reduce(
    (sum, ingredient) => sum + ingredient.weight,
    0
  )

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.trim().toLowerCase())

    const matchesCategory =
      category === 'Все продукты' ||
      product.category === category

    return matchesSearch && matchesCategory
  })

  async function handleExternalSearch() {
    if (isLoading) return

    setError('')

    const query = externalSearch.trim()

    if (query.length < 2 || query.length > 100) {
      setError('Введите от 2 до 100 символов')
      return
    }

    requestRef.current?.abort()

    const controller = new AbortController()
    requestRef.current = controller

    setIsLoading(true)
    setHasSearched(true)
    setExternalProducts([])

    try {
      const result = await searchProducts(
        query,
        controller.signal
      )

      if (!controller.signal.aborted) {
        setExternalProducts(result)
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(
          err instanceof Error
            ? err.message
            : 'Не удалось выполнить поиск'
        )
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false)
      }
    }
  }

  return (
    <main
      className={`products-page ${
        ingredients.length > 0 ? 'has-selection' : ''
      }`}
    >
      <section className="page-heading">
        <span className="section-label">
          КАТАЛОГ ПРОДУКТОВ
        </span>

        <h1>Знай, что <span>ты ешь</span></h1>

        <p>Находи продукты и узнавай их пищевую ценность</p>
      </section>

      <section className="products-catalog">

        <div className="catalog-mode-switch">
          <button
            type="button"
            className={`category-button ${
              mode === 'local' ? 'active' : ''
            }`}
            onClick={() => setMode('local')}
          >
            Каталог NutriPlan
          </button>

          <button
            type="button"
            className={`category-button ${
              mode === 'external' ? 'active' : ''
            }`}
            onClick={() => setMode('external')}
          >
            Open Food Facts
          </button>
        </div>

        {mode === 'local' ? (
          <>
            <div className="catalog-controls">
              <input
                type="search"
                className="product-search"
                placeholder="Найти продукт..."
                aria-label="Поиск продуктов"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <div className="category-filters">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`category-button ${
                      category === item ? 'active' : ''
                    }`}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="catalog-results">
              Найдено продуктов: {filteredProducts.length}
            </div>

            {filteredProducts.length > 0 ? (
              <div className="products-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>
            ) : (
              <div className="catalog-empty">
                <h2>Ничего не найдено</h2>
                <p>
                  Попробуй изменить запрос или выбрать другую категорию
                </p>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="external-search-description">
              <h2>Больше продуктов — больше возможностей</h2>

              <p>
                Ищи продукты по названию или бренду
                в международной базе Open Food Facts
              </p>
            </div>

            <form
              className="external-search-form"
              onSubmit={(event) => {
                event.preventDefault()
                void handleExternalSearch()
              }}
            >
              <input
                type="search"
                className="product-search"
                placeholder="Например, Nutella или шоколад..."
                aria-label="Поиск во внешней базе"
                value={externalSearch}
                maxLength={100}
                disabled={isLoading}
                onChange={(event) =>
                  setExternalSearch(event.target.value)
                }
              />

              <button
                type="submit"
                className="external-search-button"
                disabled={isLoading}
              >
                {isLoading ? 'Ищем...' : 'Найти ↗'}
              </button>
            </form>

            <p className="external-source">
              Источник данных:{' '}
              <a
                href="https://world.openfoodfacts.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Food Facts ↗
              </a>
            </p>

            {error && (
              <div className="catalog-empty" role="alert">
                <h2>Не удалось выполнить поиск</h2>
                <p>{error}</p>
              </div>
            )}

            {isLoading && (
              <div className="catalog-empty" role="status">
                <h2>Ищем продукты...</h2>
                <p>Получаем данные из внешней базы</p>
              </div>
            )}

            {!isLoading && !error && !hasSearched && (
              <div className="catalog-empty">
                <h2>Что будем искать?</h2>
                <p>
                  Введи название продукта и нажми «Найти»
                </p>
              </div>
            )}

            {!isLoading && !error && hasSearched && (
              <>
                <div className="catalog-results">
                  Найдено продуктов: {externalProducts.length}
                </div>

                {externalProducts.length > 0 ? (
                  <div className="products-grid">
                    {externalProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="catalog-empty">
                    <h2>Ничего не найдено</h2>
                    <p>
                      Попробуй другое название или запрос
                      на английском языке
                    </p>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>

      {ingredients.length > 0 && (
        <div className="selection-panel">
          <div className="selection-counter">
            {ingredients.length}
          </div>

          <div className="selection-info">
            <h3>Твой набор продуктов</h3>

            <p>
              Выбрано: {ingredients.length}
              {' · '}
              {totalWeight.toLocaleString('ru-RU', {
                maximumFractionDigits: 2,
              })} г
            </p>
          </div>

          <Link
            to="/calculator"
            className="selection-link"
          >
            В калькулятор ↗
          </Link>
        </div>
      )}
    </main>
  )
}

export default ProductsPage
