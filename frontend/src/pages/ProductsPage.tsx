import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { products } from '../data/products'
import { IngredientsContext } from '../context/IngredientsContext'

const categories = [
  'Все продукты',
  'Овощи',
  'Фрукты',
  'Мясо',
  'Молочные продукты',
  'Крупы',
]

function ProductsPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Все продукты')
  const context = useContext(IngredientsContext)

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