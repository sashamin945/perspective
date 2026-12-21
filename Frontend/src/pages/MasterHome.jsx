import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import addressIcon from "../assets/address.svg";
import dateIcon from "../assets/data.svg";
import mainIcon from "../assets/main.svg";
import documentIcon from "../assets/Document.svg";
import Button from "../components/Button";
import storageIcon from "../assets/repository.svg";
import "./MasterHome.css";

const demoRequests = [
  {
    id: 12,
    title: "Установка видеокамеры",
    description:
      "Нужно установить новые видеокамеры в колледже. Старые сняты, новые нужно подключить к системе.",
    address: "Москва, ул. Ленина, 12",
    date: "12.12.2026",
    createdAt: "2026-12-12",
    status: "new",
    urgency: "Высокая",
  },
  {
    id: 13,
    title: "Замена электронного дверного замка",
    description: "Необходимо заменить электронный замок.",
    address: "Москва, ул. Пушкина, 45",
    date: "10.12.2026",
    createdAt: "2026-12-10",
    status: "accepted",
    master: "Иван Иванов",
    urgency: "Средняя",
  },
  {
    id: 14,
    title: "Проверка системы видеонаблюдения",
    description: "Проверить работу камер и подключение к системе.",
    address: "Москва, ул. Центральная, 8",
    date: "09.12.2026",
    createdAt: "2026-12-09",
    status: "cancelled",
    urgency: "Низкая",
  },
  {
    id: 15,
    title: "Проверка дверного замка",
    description: "Проверить исправность электронного замка.",
    address: "Москва, ул. Гагарина, 7",
    date: "18.12.2026",
    createdAt: "2026-12-18",
    status: "new",
    urgency: "Средняя",
  },
];

const urgencyOptions = [
  { value: "all", label: "Срочность" },
  { value: "Высокая", label: "Высокая" },
  { value: "Средняя", label: "Средняя" },
  { value: "Низкая", label: "Низкая" },
];

const getToday = () => {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
};

const getRequestDate = (request) => {
  if (request.createdAt) return request.createdAt;

  if (request.date) {
    return request.date.split(".").reverse().join("-");
  }

  return "";
};

const isNewRequest = (request) => {
  return getRequestDate(request) === getToday();
};

function MasterHome() {
  const [activeTab, setActiveTab] = useState("all");
  const [requests, setRequests] = useState(demoRequests);
  const [dateFilter, setDateFilter] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState("all");
  const [isUrgencyOpen, setIsUrgencyOpen] = useState(false);

  const selectedUrgency =
    urgencyOptions.find((option) => option.value === urgencyFilter)?.label ||
    "Срочность";

  const visibleRequests = useMemo(() => {
    return requests
      .filter((request) => {
        const isActive =
          request.status !== "cancelled" &&
          request.status !== "completed";

        const isFree = !request.master && isActive;

        const matchesTab =
          activeTab === "all" ||
          (activeTab === "free" && isFree);

        const matchesDate =
          !dateFilter || getRequestDate(request) === dateFilter;

        const matchesUrgency =
          urgencyFilter === "all" ||
          request.urgency === urgencyFilter;

        return matchesTab && matchesDate && matchesUrgency;
      })
      .sort((a, b) =>
        getRequestDate(b).localeCompare(getRequestDate(a))
      );
  }, [requests, activeTab, dateFilter, urgencyFilter]);

  const takeRequest = (id) => {
    setRequests((current) =>
      current.map((request) =>
        request.id === id
          ? {
              ...request,
              status: "accepted",
              master: "Вы",
            }
          : request
      )
    );
  };

  const getUrgencyClass = (value) => {
    if (value === "Высокая") return "high";
    if (value === "Средняя") return "medium";
    return "low";
  };

  const chooseUrgency = (value) => {
    setUrgencyFilter(value);
    setIsUrgencyOpen(false);
  };

  return (
    <main className="master-home-page">
      <header className="master-home-header">
        <img
          className="master-home-brand"
          src={logo}
          alt="Перспектива"
        />
      </header>

      <section className="master-home-panel">
        <div className="master-home-heading">
          <h1>Все заявки</h1>
          <p>Все обращения к вам в одном месте</p>
        </div>

        <div className="master-home-filters">
          <div className="master-home-tabs">
            <button
              type="button"
              className={activeTab === "all" ? "is-active" : ""}
              onClick={() => setActiveTab("all")}
            >
              Все
            </button>

            <button
              type="button"
              className={activeTab === "free" ? "is-active" : ""}
              onClick={() =>
                setActiveTab(activeTab === "free" ? "all" : "free")
              }
            >
              Свободные
            </button>
          </div>

          <label className="master-date-filter">
            <span>
              {dateFilter
                ? new Date(`${dateFilter}T00:00:00`).toLocaleDateString(
                    "ru-RU"
                  )
                : "Дата"}
            </span>

            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Выбрать дату заявок"
            />
          </label>

          <div className="master-urgency-control">
            <button
              type="button"
              className={`master-urgency-trigger ${
                urgencyFilter !== "all" ? "selected" : ""
              }`}
              onClick={() => setIsUrgencyOpen((open) => !open)}
              aria-expanded={isUrgencyOpen}
              aria-haspopup="listbox"
            >
              <span>{selectedUrgency}</span>
              <span
                className={`master-urgency-arrow ${
                  isUrgencyOpen ? "open" : ""
                }`}
              />
            </button>

            {isUrgencyOpen && (
              <div className="master-urgency-menu" role="listbox">
                {urgencyOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={urgencyFilter === option.value}
                    className={
                      urgencyFilter === option.value ? "active" : ""
                    }
                    onClick={() => chooseUrgency(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="master-home-list">
          {visibleRequests.length > 0 ? (
            visibleRequests.map((request) => {
              const isActive =
                request.status !== "cancelled" &&
                request.status !== "completed";

              const isFree = !request.master && isActive;
              const isNew = isFree && isNewRequest(request);

              return (
                <article
                  className="master-request-card"
                  key={request.id}
                >
                  <div className="master-request-top">
                    <div className="master-request-badges">
                      {request.status === "cancelled" && (
                        <span className="master-status cancelled">
                          Отменённая
                        </span>
                      )}

                      {request.status === "completed" && (
                        <span className="master-status completed">
                          Завершена
                        </span>
                      )}

                      {request.master &&
                        request.status === "accepted" && (
                          <span className="master-status working">
                            Выполняет
                          </span>
                        )}

                      {isFree && (
                        <>
                          {isNew && (
                            <span className="master-status new">
                              Новая
                            </span>
                          )}

                          <span className="master-status free">
                            Свободная
                          </span>
                        </>
                      )}
                    </div>

                    <span className="master-request-number">
                      №{request.id}
                    </span>
                  </div>

                  <div className="master-urgency-row">
                    <span
                      className={`master-urgency ${getUrgencyClass(
                        request.urgency
                      )}`}
                    >
                      {request.urgency} срочность
                    </span>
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
                    {isFree && (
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
              );
            })
          ) : (
            <div className="master-home-empty">
              Заявок в этой категории пока нет.
            </div>
          )}
        </div>
      </section>

      <nav
        className="master-home-bottom-nav"
        aria-label="Нижняя навигация"
      >
        <Link className="selected" to="/master-home">
          <img src={mainIcon} alt="" />
          Главная
        </Link>

        <Link to="/master-requests">
          <img src={documentIcon} alt="" />
          Мои заявки
        </Link>

        <Link to="/master-storage">
          <img src={storageIcon} alt="" />
          Склад
        </Link>
      </nav>
    </main>
  );
}

export default MasterHome;
