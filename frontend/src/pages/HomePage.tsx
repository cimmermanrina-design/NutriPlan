
import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            ТВОЙ РАЦИОН — ТВОИ ПРАВИЛА
          </span>

          <h1 className="hero-title">
            NUTRIPLAN
          </h1>

          <p className="hero-description">
            Узнавай больше о том, что ты ешь.
            Рассчитывай пищевую ценность блюд
            и создавай свой идеальный рацион
          </p>

          <Link to="/calculator" className="hero-button">
            Начать расчёт ↗
          </Link>
        </div>
      </section>

      <section className="about" id="about">
        <div className="about-container">

          <div className="about-heading">
            <span className="section-label">
              О СЕРВИСЕ
            </span>

            <h2>
              Еда — больше,
              <br />
              чем просто
              <br />
              <span>калории</span>
            </h2>
          </div>

          <div className="about-content">
            <p className="about-intro">
              NutriPlan — твой помощник в мире
              осознанного питания
            </p>

            <p className="about-description">
              Узнавай пищевую ценность продуктов,
              рассчитывай калорийность любимых блюд
              и следи за балансом белков, жиров
              и углеводов
            </p>

            <p className="about-description">
              Без сложных формул и лишних ограничений.
              Только ты, твои предпочтения и удобные
              инструменты для планирования питания
            </p>

            <Link to="/calculator" className="about-link">
              Попробовать NutriPlan ↗
            </Link>
          </div>

        </div>
      </section>
    </main>
  )
}

export default HomePage
