
import { Link } from 'react-router-dom'
import { Apple, Calculator, ChartPie, ArrowUpRight } from 'lucide-react'
import avocado from '../assets/food/avocado.png'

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

        <div className="hero-food" aria-hidden="true">
          {Array.from({ length: 7 }, (_, index) => (
            <img
              key={index}
              src={avocado}
              className="hero-avocado"
              alt=""
            />
          ))}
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

      <section className="home-features">
        <div className="home-features-container">

          <div className="home-features-heading">
            <span className="section-label">
              ВОЗМОЖНОСТИ NUTRIPLAN
            </span>

            <h2>
              Всё для твоего <span>рациона</span>
            </h2>
          </div>

          <div className="home-features-grid">

            <Link to="/products" className="home-feature-card">
              <div className="home-feature-top">
                <span>01</span>
                <ArrowUpRight size={24} strokeWidth={1.5} />
              </div>

              <Apple
                className="home-feature-icon"
                size={72}
                strokeWidth={1.2}
              />

              <div className="home-feature-info">
                <h3>Продукты</h3>
                <p>
                  Узнавай пищевую ценность продуктов
                  и выбирай ингредиенты для своих блюд
                </p>
              </div>
            </Link>

            <Link to="/calculator" className="home-feature-card">
              <div className="home-feature-top">
                <span>02</span>
                <ArrowUpRight size={24} strokeWidth={1.5} />
              </div>

              <Calculator
                className="home-feature-icon"
                size={72}
                strokeWidth={1.2}
              />

              <div className="home-feature-info">
                <h3>Калькулятор</h3>
                <p>
                  Рассчитывай калорийность и КБЖУ
                  любимых блюд без сложных формул
                </p>
              </div>
            </Link>

            <Link to="/history" className="home-feature-card">
              <div className="home-feature-top">
                <span>03</span>
                <ArrowUpRight size={24} strokeWidth={1.5} />
              </div>

              <ChartPie
                className="home-feature-icon"
                size={72}
                strokeWidth={1.2}
              />

              <div className="home-feature-info">
                <h3>Мой рацион</h3>
                <p>
                  Сохраняй блюда, отслеживай питание
                  и анализируй баланс КБЖУ за день
                </p>
              </div>
            </Link>

          </div>
        </div>
      </section>
    </main>
  )
}

export default HomePage
