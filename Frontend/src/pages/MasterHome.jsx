import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import addressIcon from "../assets/address.svg";
import dateIcon from "../assets/data.svg";
import mainIcon from "../assets/main.svg";
import documentIcon from "../assets/Document.svg";
import Button from "../components/Button";
import storageIcon from "../assets/repository.svg";
import { getAllTickets, respondToTicket } from "../api/requests";
import "./MasterHome.css";

const formatTicket = (ticket) => {
  const createdDate = new Date(ticket.created_at);

  return {
    id: ticket.id,
    title: ticket.title,
    description: ticket.problem_text,
    address: ticket.address,
    date: createdDate.toLocaleDateString("ru-RU"),
    createdAt: [
      createdDate.getFullYear(),
      String(createdDate.getMonth() + 1).padStart(2, "0"),
      String(createdDate.getDate()).padStart(2, "0"),
    ].join("-"),
    status: ticket.status,
    master: ticket.master_name,
    masterId: ticket.master_id,
    urgency:
      ticket.priority === "high"
        ? "Высокая"
        : ticket.priority === "low"
          ? "Низкая"
          : "Средняя",
  };
};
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
  const [requests, setRequests] = useState([]);
  const [dateFilter, setDateFilter] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState("all");
  const [isUrgencyOpen, setIsUrgencyOpen] = useState(false);
  useEffect(() => {
    const loadRequests = async () => {
      try {
        const data = await getAllTickets();
        setRequests(data.map(formatTicket));
      } catch (error) {
        console.error("Ошибка загрузки заявок:", error);
        alert(error.message);
      }
    };

    loadRequests();
  }, []);

  const selectedUrgency =
    urgencyOptions.find((option) => option.value === urgencyFilter)?.label ||
    "Срочность";

  const visibleRequests = useMemo(() => {
    return requests
      .filter((request) => {
        const isActive =
          request.status !== "cancelled" && request.status !== "completed";

        const isFree = request.status === "new" && !request.masterId;

        const matchesTab =
          activeTab === "all" || (activeTab === "free" && isFree);

        const matchesDate =
          !dateFilter || getRequestDate(request) === dateFilter;

        const matchesUrgency =
          urgencyFilter === "all" || request.urgency === urgencyFilter;

        return matchesTab && matchesDate && matchesUrgency;
      })
      .sort((a, b) => getRequestDate(b).localeCompare(getRequestDate(a)));
  }, [requests, activeTab, dateFilter, urgencyFilter]);

  const takeRequest = async (id) => {
    try {
      const updatedTicket = await respondToTicket(id);

      setRequests((current) =>
        current.map((request) =>
          request.id === id ? formatTicket(updatedTicket) : request,
        ),
      );
    } catch (error) {
      alert(error.message);
    }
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
        <img className="master-home-brand" src={logo} alt="Перспектива" />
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
                ? new Date(`${dateFilter}T00:00:00`).toLocaleDateString("ru-RU")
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
                    className={urgencyFilter === option.value ? "active" : ""}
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

              const isFree = request.status === "new" && !request.masterId;
              const isNew = request.status === "new";

              return (
                <article className="master-request-card" key={request.id}>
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
                        ["assigned", "in_progress"].includes(
                          request.status,
                        ) && (
                          <span className="master-status working">
                            Выполняет
                          </span>
                        )}

                      {isFree && (
                        <>
                          {isNew && (
                            <span className="master-status new">Новая</span>
                          )}

                          <span className="master-status free">Свободная</span>
                        </>
                      )}
                    </div>

                    <span className="master-request-number">№{request.id}</span>
                  </div>

                  <div className="master-urgency-row">
                    <span
                      className={`master-urgency ${getUrgencyClass(
                        request.urgency,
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

      <nav className="master-home-bottom-nav" aria-label="Нижняя навигация">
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
