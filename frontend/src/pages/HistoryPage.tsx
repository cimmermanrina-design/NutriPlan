import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
    getCalculations,
    deleteDish,
} from '../services/calculationService'
import type { CalculationResult } from '../types/CalculationResult'
import NutritionChart from '../components/NutritionChart'

function getLocalDate(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
}

function HistoryPage() {
    const [dishes, setDishes] = useState<CalculationResult[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [deleteError, setDeleteError] = useState('')
    const [deletingId, setDeletingId] = useState<number | null>(null)

    const [selectedDate, setSelectedDate] = useState(
        getLocalDate(new Date())
    )

    const [activeNutrient, setActiveNutrient] =
        useState<number | null>(null)

    // Фильтрация блюд по выбранной дате
    const filteredDishes = dishes.filter(
        (dish) =>
            getLocalDate(new Date(dish.createdAt)) === selectedDate
    )

    // Расчёт суммарного КБЖУ за день
    const dailyTotals = filteredDishes.reduce(
        (totals, dish) => ({
            totalCalories:
                totals.totalCalories + dish.totalCalories,

            totalProteins:
                totals.totalProteins + dish.totalProteins,

            totalFats:
                totals.totalFats + dish.totalFats,

            totalCarbs:
                totals.totalCarbs + dish.totalCarbs,

            totalWeight:
                totals.totalWeight + dish.totalWeight,
        }),
        {
            totalCalories: 0,
            totalProteins: 0,
            totalFats: 0,
            totalCarbs: 0,
            totalWeight: 0,
        }
    )

    // Общая масса белков, жиров и углеводов
    const totalNutrients =
        dailyTotals.totalProteins +
        dailyTotals.totalFats +
        dailyTotals.totalCarbs

    const nutrients = [
        {
            name: 'Белки',
            value: dailyTotals.totalProteins,
            color: '#FAF8EB',
        },
        {
            name: 'Жиры',
            value: dailyTotals.totalFats,
            color: '#E7A09A',
        },
        {
            name: 'Углеводы',
            value: dailyTotals.totalCarbs,
            color: '#EECA83',
        },
    ]

    // Загрузка сохранённых блюд
    useEffect(() => {
        let cancelled = false

        async function loadDishes() {
            try {
                const data = await getCalculations()

                if (!cancelled) {
                    setDishes(data)
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Не удалось загрузить рацион'
                    )
                }
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }

        loadDishes()

        return () => {
            cancelled = true
        }
    }, [])

    // Изменение выбранной даты
    function handleDateChange(date: string) {
        if (!date || date > getLocalDate(new Date())) return

        setSelectedDate(date)
        setActiveNutrient(null)
        setDeleteError('')
    }

    // Удаление блюда
    async function handleDelete(dish: CalculationResult) {
        if (deletingId !== null) return

        const confirmed = window.confirm(
            `Удалить блюдо «${dish.dishName}» из рациона?`
        )

        if (!confirmed) return

        setDeletingId(dish.id)
        setDeleteError('')

        try {
            await deleteDish(dish.id)

            setDishes((previous) =>
                previous.filter((item) => item.id !== dish.id)
            )

            setActiveNutrient(null)
        } catch (err) {
            setDeleteError(
                err instanceof Error
                    ? err.message
                    : 'Не удалось удалить блюдо'
            )
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <main className="history-page">

            <section className="page-heading">
                <span className="section-label">
                    МОЙ РАЦИОН
                </span>

                <h1>
                    Питание в <span>твоём</span> ритме
                </h1>

                <p>
                    Сохраняй любимые блюда, отслеживай
                    свой рацион и следи за балансом КБЖУ
                </p>
            </section>

            <section className="history-content">

                {/* Выбор даты */}

                <div className="history-date-panel">
                    <h2>Твой день</h2>

                    <div className="history-date-controls">
                        <button
                            type="button"
                            className="history-today-button"
                            onClick={() =>
                                handleDateChange(
                                    getLocalDate(new Date())
                                )
                            }
                        >
                            Сегодня
                        </button>

                        <input
                            type="date"
                            className="history-date-input"
                            value={selectedDate}
                            max={getLocalDate(new Date())}
                            onChange={(event) =>
                                handleDateChange(event.target.value)
                            }
                            aria-label="Выбрать дату рациона"
                        />
                    </div>
                </div>

                {/* Дневная статистика */}

                {!loading && !error && (
                    <div className="daily-summary">

                        <div className="daily-summary-header">
                            <span>ТВОЙ РАЦИОН В ЦИФРАХ</span>

                            <h3>Всего за день</h3>
                        </div>

                        <div className="daily-summary-layout">

                            <div className="daily-summary-chart">
                                <NutritionChart
                                    result={dailyTotals}
                                    activeNutrient={activeNutrient}
                                    onNutrientHover={setActiveNutrient}
                                />
                            </div>

                            <div className="daily-summary-nutrients">
                                {nutrients.map((nutrient, index) => {
                                    const percentage =
                                        totalNutrients > 0
                                            ? (
                                                nutrient.value /
                                                totalNutrients
                                            ) * 100
                                            : 0

                                    return (
                                        <div
                                            key={nutrient.name}
                                            className={
                                                activeNutrient === index
                                                    ? 'daily-nutrient daily-nutrient-active'
                                                    : 'daily-nutrient'
                                            }
                                            onMouseEnter={() =>
                                                setActiveNutrient(index)
                                            }
                                            onMouseLeave={() =>
                                                setActiveNutrient(null)
                                            }
                                        >
                                            <div className="daily-nutrient-heading">
                                                <span>
                                                    {nutrient.name}
                                                </span>

                                                <strong>
                                                    {nutrient.value.toFixed(1)} г
                                                </strong>
                                            </div>

                                            <div className="daily-nutrient-track">
                                                <div
                                                    className="daily-nutrient-progress"
                                                    style={{
                                                        width: `${percentage}%`,
                                                        backgroundColor:
                                                            nutrient.color,
                                                    }}
                                                />
                                            </div>

                                            <span className="daily-nutrient-percent">
                                                {percentage.toFixed(1)}%
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="daily-summary-footer">
                            <div>
                                <span>Общий вес</span>

                                <strong>
                                    {dailyTotals.totalWeight.toLocaleString(
                                        'ru-RU',
                                        {
                                            maximumFractionDigits: 1,
                                        }
                                    )} г
                                </strong>
                            </div>

                            <div>
                                <span>Блюд за день</span>

                                <strong>
                                    {filteredDishes.length}
                                </strong>
                            </div>
                        </div>

                    </div>
                )}

                {/* История питания */}

                <div className="history-heading">
                    <h2>История питания</h2>

                    {!loading && !error && (
                        <span>
                            Всего блюд: {filteredDishes.length}
                        </span>
                    )}
                </div>

                {deleteError && (
                    <p
                        className="history-delete-error"
                        role="alert"
                    >
                        {deleteError}
                    </p>
                )}

                {loading ? (
                    <div className="history-empty">
                        <p>Загружаем твой рацион...</p>
                    </div>
                ) : error ? (
                    <div className="history-empty">
                        <h3>Не удалось загрузить рацион</h3>

                        <p>{error}</p>
                    </div>
                ) : filteredDishes.length === 0 ? (
                    <div className="history-empty">
                        <h3>В этот день пока нет блюд</h3>

                        <p>
                            {selectedDate === getLocalDate(new Date())
                                ? 'Рассчитай пищевую ценность блюда и сохрани его в свой рацион'
                                : 'За выбранную дату нет сохранённых записей'}
                        </p>

                        <Link
                            to="/calculator"
                            className="history-calculator-link"
                        >
                            В калькулятор ↗
                        </Link>
                    </div>
                ) : (
                    <div className="history-grid">
                        {[...filteredDishes]
                            .sort(
                                (a, b) =>
                                    new Date(b.createdAt).getTime() -
                                    new Date(a.createdAt).getTime()
                            )
                            .map((dish) => (
                                <article
                                    className="history-card"
                                    key={dish.id}
                                >
                                    <div className="history-card-header">
                                        <div>
                                            <h3>{dish.dishName}</h3>

                                            <span className="history-card-date">
                                                {new Date(
                                                    dish.createdAt
                                                ).toLocaleString('ru-RU', {
                                                    day: 'numeric',
                                                    month: 'long',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            className="history-delete-button"
                                            onClick={() =>
                                                handleDelete(dish)
                                            }
                                            disabled={deletingId !== null}
                                            aria-label={`Удалить ${dish.dishName}`}
                                            title="Удалить блюдо"
                                        >
                                            {deletingId === dish.id ? (
                                                '...'
                                            ) : (
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="20"
                                                    height="20"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.7"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    aria-hidden="true"
                                                >
                                                    <path d="M3 6h18" />
                                                    <path d="M19 6v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6" />
                                                    <path d="M8 6V3h8v3" />
                                                    <path d="M10 11v6" />
                                                    <path d="M14 11v6" />
                                                </svg>
                                            )}
                                        </button>
                                    </div>

                                    <div className="history-card-calories">
                                        <strong>
                                            {dish.totalCalories.toFixed(1)}
                                        </strong>

                                        <span>ккал</span>
                                    </div>

                                    <p className="history-card-weight">
                                        Общий вес: {dish.totalWeight} г
                                    </p>

                                    <div className="history-card-nutrients">
                                        <div>
                                            <span>Белки</span>

                                            <strong>
                                                {dish.totalProteins.toFixed(1)} г
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Жиры</span>

                                            <strong>
                                                {dish.totalFats.toFixed(1)} г
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Углеводы</span>

                                            <strong>
                                                {dish.totalCarbs.toFixed(1)} г
                                            </strong>
                                        </div>
                                    </div>
                                </article>
                            ))}
                    </div>
                )}

            </section>
        </main>
    )
}

export default HistoryPage