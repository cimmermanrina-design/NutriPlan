
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              NUTRIPLAN
            </Link>

            <p>Твой рацион — твои правила</p>
          </div>

          <nav className="footer-navigation">
            <Link to="/#about">О сервисе ↗</Link>
            <Link to="/products">Продукты ↗</Link>
            <Link to="/calculator">Калькулятор ↗</Link>
            <Link to="/history">Мой рацион ↗</Link>
          </nav>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} NutriPlan</span>
          <span>С заботой о твоём рационе ♡</span>
        </div>

      </div>
    </footer>
  )
}

export default Footer
