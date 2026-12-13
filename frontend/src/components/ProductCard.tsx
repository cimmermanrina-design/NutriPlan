import { useState, useContext } from 'react'
import type { Product } from '../types/Product'
import { IngredientsContext } from '../context/IngredientsContext'

interface ProductCardProps {
    product: Product
}

function ProductCard({ product }: ProductCardProps) {
    const context = useContext(IngredientsContext)
    const [isAdding, setIsAdding] = useState(false)
    const [weight, setWeight] = useState('100')

    if (!context) {
        throw new Error('IngredientsProvider не подключён')
    }

    const {
        ingredients,
        addIngredient,
        removeIngredient,
        updateWeight,
    } = context

    const ingredientIndex = ingredients.findIndex(
        (item) => item.id === product.id
    )

    const isAdded = ingredientIndex !== -1
    const addedIngredient = ingredients[ingredientIndex]

    function handleAdd() {
        const ingredientWeight = Number(weight)

        if (
            !Number.isFinite(ingredientWeight) ||
            ingredientWeight <= 0
        ) {
            return
        }

        addIngredient({
            ...product,
            weight: ingredientWeight,
        })

        setIsAdding(false)
        setWeight('100')
    }

    function handleRemove() {
        removeIngredient(ingredientIndex)
        setIsAdding(false)
        setWeight('100')
    }

    return (
        <article className={`product-card ${isAdded ? 'product-card-added' : ''}`}>
            <span className="product-category">
                {product.category}
            </span>

            <h2 className="product-name">
                {product.name}
            </h2>

            <div className="product-calories">
                <strong>{product.caloriesPer100g}</strong>
                <span>ккал / 100 г</span>
            </div>

            <div className="product-nutrients">
                <div className="nutrient">
                    <span>Белки</span>
                    <strong>{product.proteinsPer100g} г</strong>
                </div>

                <div className="nutrient">
                    <span>Жиры</span>
                    <strong>{product.fatsPer100g} г</strong>
                </div>

                <div className="nutrient">
                    <span>Углеводы</span>
                    <strong>{product.carbsPer100g} г</strong>
                </div>
            </div>

            {isAdded ? (
                <div className="product-add-controls">
                    <div className="product-weight-row">
                        <input
                            type="number"
                            min="1"
                            step="any"
                            value={addedIngredient.weight}
                            aria-label={`Вес: ${product.name}`}
                            onChange={(event) =>
                                updateWeight(
                                    ingredientIndex,
                                    Number(event.target.value)
                                )
                            }
                        />

                        <span>г</span>

                        <button
                            type="button"
                            className="product-remove-button"
                            onClick={handleRemove}
                            aria-label={`Удалить ${product.name}`}
                        >
                            ×
                        </button>
                    </div>

                    <div className="product-added-label">
                        ✓ Добавлено
                    </div>
                </div>
            ) : isAdding ? (
                <div className="product-add-controls">
                    <div className="product-weight-row">
                        <input
                            type="number"
                            min="1"
                            step="any"
                            value={weight}
                            aria-label={`Вес: ${product.name}`}
                            onChange={(event) =>
                                setWeight(event.target.value)
                            }
                            autoFocus
                        />

                        <span>г</span>

                        <button
                            type="button"
                            className="product-remove-button"
                            onClick={() => setIsAdding(false)}
                            aria-label="Отменить добавление"
                        >
                            ×
                        </button>
                    </div>

                    <button
                        type="button"
                        className="product-button"
                        onClick={handleAdd}
                        disabled={
                            !Number.isFinite(Number(weight)) ||
                            Number(weight) <= 0
                        }
                    >
                        Добавить
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    className="product-button"
                    onClick={() => setIsAdding(true)}
                >
                    + В калькулятор
                </button>
            )}
        </article>
    )
}

export default ProductCard