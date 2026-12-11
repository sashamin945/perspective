import { useState } from "react";
import logo from "../assets/logo.png";
import "./MyRequests.css";

function MyRequests() {
  const [activeFilter, setActiveFilter] = useState("Активные");
  const [menuOpen, setMenuOpen] = useState(false);

  const requests = [
    {
      id: 1,
      title: "Установка видеокамеры",
      address: "Москва, ул. Ленина, 12",
      date: "12.12.2026",
      price: "15 000 – 20 000 ₽",
      status: "new",
      statusText: "Новая",
    },
    {
      id: 2,
      title: "Замена электронного дверного замка",
      address: "Москва, ул. Пушкина, 45",
      date: "10.12.2026",
      price: "от 10 000 ₽",
      status: "accepted",
      statusText: "Принята",
    },
    {
      id: 3,
      title: "Установка видеонаблюдения",
      address: "Москва, ул. Гагарина, 8",
      date: "05.12.2026",
      price: "от 20 000 ₽",
      status: "completed",
      statusText: "Завершена",
    },
    {
      id: 4,
      title: "Монтаж системы видеонаблюдения",
      address: "Москва, ул. Мира, 20",
      date: "02.12.2026",
      price: "от 10 000 ₽",
      status: "cancelled",
      statusText: "Отменена",
    },
  ];

  const filters = [
    { label: "Активные", value: "Активные" },
    { label: "Завершённые", value: "Завершённые" },
    { label: "Отменённые", value: "Отменённые" },
  ];

  const filteredRequests = requests.filter((request) => {
    if (activeFilter === "Активные") {
      return ["new", "accepted", "progress"].includes(request.status);
    }

    if (activeFilter === "Завершённые") {
      return request.status === "completed";
    }

    if (activeFilter === "Отменённые") {
      return request.status === "cancelled";
    }

    return true;
  });

  return (
    <main className="my-requests">
      <header className="requests-header">
        <div className="requests-brand">
          <img src={logo} alt="Логотип Перспектива" className="requests-logo" />
        </div>

        <button
          className={`menu-button ${menuOpen ? "menu-button--open" : ""}`}
          type="button"
          aria-label="Открыть меню"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </header>

      {menuOpen && (
        <nav className="requests-menu">
          <button type="button" onClick={() => setMenuOpen(false)}>
            Главная
          </button>
          <button type="button" onClick={() => setMenuOpen(false)}>
            Мои заявки
          </button>
          <button type="button" onClick={() => setMenuOpen(false)}>
            Профиль
          </button>
        </nav>
      )}

      <section className="requests-content">
        <h1 className="requests-title">Мои заявки</h1>
        <p className="requests-subtitle">Все ваши обращения в одном месте</p>

        <div className="requests-filters">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={`filter-button ${
                activeFilter === filter.value ? "filter-button--active" : ""
              }`}
              onClick={() => setActiveFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="requests-list">
          {filteredRequests.length > 0 ? (
            filteredRequests.map((request) => (
              <article className="request-card" key={request.id}>
                <div className="request-card__top">
                  <span
                    className={`request-status request-status--${request.status}`}
                  >
                    {request.statusText}
                  </span>
                </div>

                <h2 className="request-card__title">{request.title}</h2>
                <div className="request-info">
                  <svg viewBox="0 0 24 24" className="request-info__icon">
                    <path
                      d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <circle
                      cx="12"
                      cy="9"
                      r="2.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                  <span>{request.address}</span>
                </div>
                <div className="request-info">
                  <svg viewBox="0 0 24 24" className="request-info__icon">
                    <path
                      d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <circle
                      cx="12"
                      cy="9"
                      r="2.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                  <strong>{request.price}</strong>
                </div>

                <div className="request-info">
                  <svg viewBox="0 0 24 24" className="request-info__icon">
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="16"
                      rx="3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M7 3v4M17 3v4M3 10h18"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                  <span>{request.date}</span>
                </div>
              </article>
            ))
          ) : (
            <div className="requests-empty">
              <h2>Заявок пока нет</h2>
              <p>В этой категории пока нет заявок.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default MyRequests;
