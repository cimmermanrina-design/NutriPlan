import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
} from 'recharts'

interface NutritionChartProps {
    result: {
        totalCalories: number
        totalProteins: number
        totalFats: number
        totalCarbs: number
    }
    activeNutrient: number | null
    onNutrientHover: (index: number | null) => void
}

function NutritionChart({
    result,
    activeNutrient,
    onNutrientHover,
}: NutritionChartProps) {
    const data = [
        {
            name: 'Белки',
            value: result.totalProteins,
            fill: '#FAF8EB',
        },
        {
            name: 'Жиры',
            value: result.totalFats,
            fill: '#E7A09A',
        },
        {
            name: 'Углеводы',
            value: result.totalCarbs,
            fill: '#EECA83',
        },
    ]

    const totalNutrients =
        result.totalProteins +
        result.totalFats +
        result.totalCarbs

    const isEmpty = totalNutrients === 0

    return (
        <div className="nutrition-chart">
            <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                    {isEmpty ? (
                        <Pie
                            data={[{ value: 1 }]}
                            dataKey="value"
                            cx="50%"
                            cy="50%"
                            innerRadius="78%"
                            outerRadius="95%"
                            stroke="none"
                            fill="#FAF8EB"
                            opacity={0.15}
                            isAnimationActive={false}
                        />
                    ) : (
                        <Pie
                            data={data}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius="78%"
                            outerRadius="95%"
                            paddingAngle={3}
                            stroke="none"
                            startAngle={90}
                            endAngle={-270}
                            onMouseEnter={(_, index) =>
                                onNutrientHover(index)
                            }
                            onMouseLeave={() =>
                                onNutrientHover(null)
                            }
                        >
                            {data.map((entry, index) => (
                                <Cell
                                    key={entry.name}
                                    fill={entry.fill}
                                    opacity={
                                        activeNutrient === null ||
                                        activeNutrient === index
                                            ? 1
                                            : 0.25
                                    }
                                    style={{
                                        transition: 'opacity 0.25s ease',
                                        cursor: 'pointer',
                                    }}
                                />
                            ))}
                        </Pie>
                    )}

                    {!isEmpty && (
                        <Tooltip
                            formatter={(value) => `${value} г`}
                            contentStyle={{
                                backgroundColor: '#FAF8EB',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '11px',
                            }}
                            itemStyle={{
                                color: '#28251F',
                            }}
                        />
                    )}
                </PieChart>
            </ResponsiveContainer>

            <div className="chart-center">
                <strong>
                    {result.totalCalories.toLocaleString('ru-RU', {
                        maximumFractionDigits: 1,
                    })}
                </strong>

                <span>ккал</span>
            </div>
        </div>
    )
}

export default NutritionChart