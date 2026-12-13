import { useState, useContext, useEffect } from 'react'
import { products } from '../data/products'
import { calculateDish, saveDish } from '../services/calculationService'
import type { CalculationResult } from '../types/CalculationResult'
import NutritionChart from '../components/NutritionChart'
import { useLocation } from 'react-router-dom'
import { IngredientsContext } from '../context/IngredientsContext'

function CalculatorPage() {
    const location = useLocation()
    const context = useContext(IngredientsContext)

    const [dishName, setDishName] = useState('')
    const [selectedProduct, setSelectedProduct] = useState<string>(
        location.state?.productId ?? ''
    )
    const [weight, setWeight] = useState('100')
    const [result, setResult] = useState<CalculationResult | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [saveError, setSaveError] = useState('')
    const [activeNutrient, setActiveNutrient] = useState<number | null>(null)

    const [autoCalculate, setAutoCalculate] = useState(false)
    const [calculationVersion, setCalculationVersion] = useState(0)

    const ingredients = context?.ingredients

    // Сброс статуса сохранения при изменении блюда
    useEffect(() => {
        setSaved(false)
        setSaveError('')
    }, [ingredients, dishName])

    // Автоматический перерасчёт КБЖУ
    useEffect(() => {
        if (!autoCalculate || !ingredients?.length || !dishName.trim()) {
            setResult(null)
            setLoading(false)
            setError('')
            return
        }

        let cancelled = false

        setLoading(true)
        setError('')
        setResult(null)
        setActiveNutrient(null)

        const timer = window.setTimeout(async () => {
            try {
                const calculation = await calculateDish(
                    dishName.trim(),
                    ingredients
                )

                if (!cancelled) {
                    setResult(calculation)
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Не удалось выполнить расчёт'
                    )
                }
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }, 300)

        return () => {
            cancelled = true
            window.clearTimeout(timer)
        }
    }, [autoCalculate, ingredients, dishName, calculationVersion])

    if (!context || !ingredients) {
        throw new Error('IngredientsProvider не подключён')
    }

    const {
        addIngredient: addToIngredients,
        removeIngredient: removeFromIngredients,
    } = context

    // Добавление ингредиента
    function addIngredient() {
        if (saving) return

        const product = products.find(
            (item) => item.id === selectedProduct
        )

        const ingredientWeight = Number(weight)

        if (
            !product ||
            !Number.isFinite(ingredientWeight) ||
            ingredientWeight <= 0
        ) {
            return
        }

        addToIngredients({
            ...product,
            weight: ingredientWeight,
        })

        setSelectedProduct('')
        setWeight('100')
        setResult(null)
        setError('')
        setActiveNutrient(null)
    }

    // Удаление ингредиента
    function removeIngredient(index: number) {
        if (saving) return

        removeFromIngredients(index)

        if (ingredients?.length === 1) {
            setAutoCalculate(false)
        }

        setResult(null)
        setError('')
        setActiveNutrient(null)
    }

    // Сохранение блюда в рацион
    async function handleSave() {
        if (
            !result ||
            !ingredients?.length ||
            !dishName.trim() ||
            loading ||
            saving ||
            saved
        ) {
            return
        }

        setSaving(true)
        setSaveError('')

        try {
            await saveDish(dishName.trim(), ingredients)
            setSaved(true)
        } catch (err) {
            setSaveError(
                err instanceof Error
                    ? err.message
                    : 'Не удалось сохранить блюдо'
            )
        } finally {
            setSaving(false)
        }
    }

    // Запуск расчёта КБЖУ
    function handleCalculate() {
        if (
            !dishName.trim() ||
            !ingredients?.length ||
            loading ||
            saving
        ) {
            return
        }

        setAutoCalculate(true)
        setCalculationVersion((previous) => previous + 1)
    }

    return (
        <main className="calculator-page">
            <section className="page-heading">
                <span className="section-label">
                    КАЛЬКУЛЯТОР КБЖУ
                </span>

                <h1>
                    Считай с <span>удовольствием</span>
                </h1>

                <p>
                    Добавляй ингредиенты и узнавай
                    пищевую ценность своих блюд
                </p>
            </section>

            <section className="calculator-layout">

                <div className="calculator-form">
                    <h2>Состав блюда</h2>

                    <div className="form-field">
                        <label htmlFor="dish-name">
                            Название блюда
                        </label>

                        <input
                            id="dish-name"
                            type="text"
                            placeholder="Например, курица с овощами"
                            value={dishName}
                            disabled={saving}
                            onChange={(event) =>
                                setDishName(event.target.value)
                            }
                        />
                    </div>

                    <div className="ingredient-controls">

                        <div className="form-field">
                            <label htmlFor="product">
                                Продукт
                            </label>

                            <select
                                id="product"
                                value={selectedProduct}
                                disabled={saving}
                                onChange={(event) =>
                                    setSelectedProduct(event.target.value)
                                }
                            >
                                <option value="">
                                    Выбери продукт
                                </option>

                                {products.map((product) => (
                                    <option
                                        key={product.id}
                                        value={product.id}
                                    >
                                        {product.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field">
                            <label htmlFor="weight">
                                Вес, г
                            </label>

                            <input
                                id="weight"
                                type="number"
                                min="1"
                                step="any"
                                value={weight}
                                disabled={saving}
                                onChange={(event) =>
                                    setWeight(event.target.value)
                                }
                            />
                        </div>

                        <button
                            type="button"
                            className="add-ingredient-button"
                            onClick={addIngredient}
                            disabled={
                                saving ||
                                !selectedProduct ||
                                !Number.isFinite(Number(weight)) ||
                                Number(weight) <= 0
                            }
                        >
                            + Добавить ингредиент
                        </button>
                    </div>

                    <div className="ingredients-list">
                        {ingredients.length === 0 ? (
                            <p className="ingredients-empty">
                                Пока нет ингредиентов
                            </p>
                        ) : (
                            ingredients.map((ingredient, index) => (
                                <div
                                    className="ingredient-item"
                                    key={`${ingredient.id}-${index}`}
                                >
                                    <div className="ingredient-info">
                                        <h3>{ingredient.name}</h3>
                                        <span>{ingredient.weight} г</span>
                                    </div>

                                    <button
                                        type="button"
                                        className="remove-ingredient-button"
                                        onClick={() => removeIngredient(index)}
                                        aria-label={`Удалить ${ingredient.name}`}
                                        disabled={saving}
                                    >
                                        ×
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    <button
                        type="button"
                        className="calculate-button"
                        onClick={handleCalculate}
                        disabled={
                            !dishName.trim() ||
                            ingredients.length === 0 ||
                            loading ||
                            saving
                        }
                    >
                        {loading
                            ? 'Выполняется расчёт...'
                            : 'Рассчитать КБЖУ ↗'}
                    </button>
                </div>

                <div className="calculator-result">
                    <h2>Пищевая ценность</h2>

                    {error ? (
                        <div className="result-empty">
                            <p>{error}</p>
                        </div>
                    ) : result ? (
                        <div className="result-content">
                            <h3>{result.dishName}</h3>

                            <NutritionChart
                                result={result}
                                activeNutrient={activeNutrient}
                                onNutrientHover={setActiveNutrient}
                            />

                            <p>
                                Общий вес: {result.totalWeight} г
                            </p>

                            <div className="result-nutrients">

                                <div
                                    className={
                                        activeNutrient === 0
                                            ? 'nutrient-active'
                                            : ''
                                    }
                                    onMouseEnter={() =>
                                        setActiveNutrient(0)
                                    }
                                    onMouseLeave={() =>
                                        setActiveNutrient(null)
                                    }
                                >
                                    <span>Белки</span>
                                    <strong>
                                        {result.totalProteins.toFixed(1)} г
                                    </strong>
                                </div>

                                <div
                                    className={
                                        activeNutrient === 1
                                            ? 'nutrient-active'
                                            : ''
                                    }
                                    onMouseEnter={() =>
                                        setActiveNutrient(1)
                                    }
                                    onMouseLeave={() =>
                                        setActiveNutrient(null)
                                    }
                                >
                                    <span>Жиры</span>
                                    <strong>
                                        {result.totalFats.toFixed(1)} г
                                    </strong>
                                </div>

                                <div
                                    className={
                                        activeNutrient === 2
                                            ? 'nutrient-active'
                                            : ''
                                    }
                                    onMouseEnter={() =>
                                        setActiveNutrient(2)
                                    }
                                    onMouseLeave={() =>
                                        setActiveNutrient(null)
                                    }
                                >
                                    <span>Углеводы</span>
                                    <strong>
                                        {result.totalCarbs.toFixed(1)} г
                                    </strong>
                                </div>

                            </div>

                            <button
                                type="button"
                                className="save-dish-button"
                                onClick={handleSave}
                                disabled={saving || saved || loading}
                            >
                                {saving
                                    ? 'Сохраняем...'
                                    : saved
                                        ? '✓ Блюдо сохранено'
                                        : 'Сохранить в мой рацион ↗'}
                            </button>

                            {saveError && (
                                <p className="save-dish-error">
                                    {saveError}
                                </p>
                            )}

                        </div>
                    ) : (
                        <div className="result-empty">
                            <p>
                                {loading
                                    ? 'Выполняется расчёт...'
                                    : 'Добавь ингредиенты и рассчитай пищевую ценность своего блюда'}
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </main>
    )
}

export default CalculatorPage