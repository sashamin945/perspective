
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import addressIcon from "../assets/address.svg";
import dateIcon from "../assets/data.svg";
import mainIcon from "../assets/main.svg";
import documentIcon from "../assets/Document.svg";
import Button from "../components/Button";
import Badge from "../components/Badge";
import Select from "../components/Select";
import "./MasterHome.css";

const demoRequests = [
  {
    id: 12,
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
    id: 13,
    title: "Замена электронного дверного замка",
    description: "Требуется заменить электронный дверной замок.",
    address: "Москва, ул. Пушкина, 45",
    date: "10.12.2026",
    status: "accepted",
    statusText: "Принята",
    urgency: "Срочная",
  },
  {
    id: 14,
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
  const [dateOrder, setDateOrder] = useState("");
  const [urgency, setUrgency] = useState("");

  const tabs = [
    { id: "all", label: "Все" },
    { id: "accepted", label: "Приняты" },
    { id: "cancelled", label: "Отменённые" },
  ];

  const visibleRequests = useMemo(() => {
    let result = requests.filter((request) => {
      const statusMatches =
        activeTab === "all" || request.status === activeTab;

      const urgencyMatches =
        !urgency || request.urgency === urgency;

      return statusMatches && urgencyMatches;
    });

    result = [...result].sort((a, b) => {
      const dateA = a.date.split(".").reverse().join("");
      const dateB = b.date.split(".").reverse().join("");

      if (dateOrder === "oldest") {
        return dateA.localeCompare(dateB);
      }

      return dateB.localeCompare(dateA);
    });

    return result;
  }, [requests, activeTab, dateOrder, urgency]);

  const takeRequest = (id) => {
    setRequests((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: "accepted", statusText: "Принята" }
          : item
      )
    );
  };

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

        <div className="master-home-tabs" role="tablist" aria-label="Статус заявок">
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
          <Select
            value={dateOrder}
            onChange={(event) => setDateOrder(event.target.value)}
            placeholder="Дата"
            options={[
              { value: "newest", label: "Сначала новые" },
              { value: "oldest", label: "Сначала старые" },
            ]}
          />

          <Select
            value={urgency}
            onChange={(event) => setUrgency(event.target.value)}
            placeholder="Срочность"
            options={[
              { value: "Критическая", label: "Критическая" },
              { value: "Срочная", label: "Срочная" },
              { value: "Обычная", label: "Обычная" },
            ]}
          />
        </div>

        <div className="master-home-list">
          {visibleRequests.length > 0 ? (
            visibleRequests.map((request) => (
              <article className="master-request-card" key={request.id}>
                <div className="master-request-top">
                  <Badge
                    status={request.status}
                    size="small"
                  >
                    {request.statusText}
                  </Badge>
                  <span className="master-request-number">№{request.id}</span>
                </div>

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

                <div className="master-request-actions">
                  {request.status === "new" && (
                    <Button
                      variant="primary"
                      size="small"
                      fullWidth
                      onClick={() => takeRequest(request.id)}
                    >
                      Взять в работу
                    </Button>
                  )}

                  <Link
                    className="master-request-contact"
                    to={`/request-master/${request.id}`}
                  >
                    Связаться с админом
                  </Link>
                </div>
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
