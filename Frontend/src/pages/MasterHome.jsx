
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import addressIcon from "../assets/address.svg";
import dateIcon from "../assets/data.svg";
import mainIcon from "../assets/main.svg";
import documentIcon from "../assets/Document.svg";
import "./MasterHome.css";

const demoRequests = [
  {
    id: 1,
    title: "Установка видеокамеры",
    description:
      "Нужно установить новые видеокамеры в колледже. Старые сняты, новые нужно подключить к системе.",
    address: "Москва, ул. Ленина, 12",
    date: "12.12.2026",
    status: "new",
    statusText: "Новая",
    urgency: "Критическая",
  },
  {
    id: 2,
    title: "Замена электронного дверного замка",
    description: "Требуется заменить электронный дверной замок.",
    address: "Москва, ул. Пушкина, 45",
    date: "10.12.2026",
    status: "accepted",
    statusText: "Принята",
    urgency: "Срочная",
  },
  {
    id: 3,
    title: "Монтаж системы видеонаблюдения",
    description: "Установка и настройка оборудования.",
    address: "Москва, ул. Мира, 20",
    date: "02.12.2026",
    status: "cancelled",
    statusText: "Отменённая",
    urgency: "Обычная",
  },
];

function MasterHome() {
  const [activeTab, setActiveTab] = useState("all");
  const [requests, setRequests] = useState(demoRequests);
  const [newOrder, setNewOrder] = useState("Все");
  const [urgency, setUrgency] = useState("Все");
  const [dateOrder, setDateOrder] = useState("Сначала новые");

  const visibleRequests = useMemo(() => {
    let result = requests.filter((request) => {
      const statusMatches =
        activeTab === "all" ||
        (activeTab === "new" && request.status === "new") ||
        (activeTab === "accepted" && request.status === "accepted") ||
        (activeTab === "cancelled" && request.status === "cancelled");

      const newMatches =
        newOrder === "Все" || request.status === "new";

      const urgencyMatches =
        urgency === "Все" || request.urgency === urgency;

      return statusMatches && newMatches && urgencyMatches;
    });

    result = [...result].sort((a, b) => {
      const dateA = a.date.split(".").reverse().join("");
      const dateB = b.date.split(".").reverse().join("");

      return dateOrder === "Сначала старые"
        ? dateA.localeCompare(dateB)
        : dateB.localeCompare(dateA);
    });

    return result;
  }, [requests, activeTab, dateOrder, newOrder, urgency]);

  const tabs = [
    { id: "all", label: "Все" },
    { id: "new", label: "Свободны" },
    { id: "accepted", label: "Приняты" },
    { id: "cancelled", label: "Отменённые" },
  ];

  return (
    <main className="master-home-page">
      <header className="master-home-header">
        <img className="master-home-brand" src={logo} alt="Перспектива" />
      </header>

      <section className="master-home-panel">
        <div className="master-home-heading">
          <h1>Все заявки</h1>
          <p>Все обращения к вам в одном месте</p>
        </div>

        <div
          className="master-home-tabs"
          role="tablist"
          aria-label="Статус заявок"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={activeTab === tab.id ? "is-active" : ""}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

<div className="master-home-filters">
  <label>
    <span className="sr-only">Дата</span>
    <select
      value={dateOrder}
      onChange={(event) => setDateOrder(event.target.value)}
    >
      <option value="Сначала новые">Дата</option>
      <option value="Сначала старые">Сначала старые</option>
    </select>
  </label>

  <label>
    <span className="sr-only">Новые</span>
    <select
      value={newOrder}
      onChange={(event) => setNewOrder(event.target.value)}
    >
      <option value="Все">Новые</option>
      <option value="Новые">Только новые</option>
    </select>
  </label>

  <label>
    <span className="sr-only">Срочность</span>
    <select
      value={urgency}
      onChange={(event) => setUrgency(event.target.value)}
    >
      <option value="Все">Срочность</option>
      <option value="Критическая">Критическая</option>
      <option value="Срочная">Срочная</option>
      <option value="Обычная">Обычная</option>
    </select>
  </label>
</div>

        <div className="master-home-list">
          {visibleRequests.length ? (
            visibleRequests.map((request) => (
              <article className="master-request-card" key={request.id}>
                <span className={`master-request-status ${request.status}`}>
                  {request.statusText}
                </span>

                <h2>{request.title}</h2>

                {request.description && (
                  <p className="master-request-description">
                    {request.description}
                  </p>
                )}

                <div className="master-request-meta">
                  <span>
                    <img src={addressIcon} alt="" />
                    {request.address}
                  </span>
                  <span>
                    <img src={dateIcon} alt="" />
                    {request.date}
                  </span>
                </div>

                {request.status === "new" && (
                  <button
                    className="master-request-take"
                    type="button"
                    onClick={() => {
                      setRequests((prev) =>
                        prev.map((item) =>
                          item.id === request.id
                            ? {
                                ...item,
                                status: "accepted",
                                statusText: "Принята",
                              }
                            : item,
                        ),
                      );
                    }}
                  >
                    Взять в работу
                  </button>
                )}

                <Link
                  className="master-request-contact"
                  to={`/request-master/${request.id}`}
                >
                  Связаться с админом
                </Link>
              </article>
            ))
          ) : (
            <div className="master-home-empty">
              Заявок по выбранным фильтрам нет.
            </div>
          )}
        </div>
      </section>

      <nav className="master-home-bottom-nav" aria-label="Нижняя навигация">
        <Link className="selected" to="/master-home">
          <img src={mainIcon} alt="" />
          Главная
        </Link>

        <Link to="/master-requests">
          <img src={documentIcon} alt="" />
          Мои заявки
        </Link>
      </nav>
    </main>
  );
}

export default MasterHome;
