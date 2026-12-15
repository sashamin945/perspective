import { Link } from "react-router-dom";
import "./MobilePages.css";

function AdminHome() {
  return (
    <main className="mobile-page">
      <header className="mobile-header">
        <div className="brand-word">ПЕРСПЕКТИВА</div>
        <Link className="header-link" to="/profile">Профиль</Link>
      </header>
      <section className="welcome-block">
        <p className="eyebrow">ПАНЕЛЬ АДМИНИСТРАТОРА</p>
        <h1>Главная</h1>
        <p className="muted">Управляйте заявками и работой мастеров.</p>
      </section>
      <section className="summary-grid">
        <article className="summary-card"><span>Всего заявок</span><strong>12</strong></article>
        <article className="summary-card"><span>Новые</span><strong>4</strong></article>
        <article className="summary-card"><span>В работе</span><strong>5</strong></article>
        <article className="summary-card"><span>Завершено</span><strong>3</strong></article>
      </section>
      <Link className="primary-action full-action" to="/admin-requests">Перейти ко всем заявкам</Link>
      <Link className="secondary-action full-action" to="/create-request">＋ Создать заявку</Link>
      <nav className="bottom-nav">
        <Link className="nav-active" to="/admin-home">Главная</Link>
        <Link to="/admin-requests">Заявки</Link>
        <Link to="/profile">Профиль</Link>
      </nav>
    </main>
  );
}
export default AdminHome;
