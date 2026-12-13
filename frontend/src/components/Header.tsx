import { Link, NavLink } from 'react-router-dom'

function Header() {
  return (
    <header className="header">
      <Link to="/" className="logo">
        NUTRIPLAN
      </Link>

      <nav className="navigation">
        <Link to="/#about">О сервисе</Link>

        <NavLink to="/products">
          Продукты
        </NavLink>

        <NavLink to="/calculator">
          Калькулятор
        </NavLink>

        <NavLink to="/history">
          Мой рацион
        </NavLink>
      </nav>
    </header>
  )
}

export default Header