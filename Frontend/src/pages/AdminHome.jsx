import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import mainIcon from "../assets/main.svg";
import addressIcon from "../assets/address.svg";
import dataIcon from "../assets/data.svg";
import settingIcon from "../assets/Settings.svg";
import storageIcon from "../assets/repository.svg";
import { getAllTickets, deleteTicket } from "../api/requests";
import "./AdminHome.css";

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isNewRequest = (request) => {
  return request.createdAt === getToday();
};

const urgencyOptions = [
  { value: "all", label: "Срочность" },
  { value: "Высокая", label: "Высокая" },
  { value: "Средняя", label: "Средняя" },
  { value: "Низкая", label: "Низкая" },
];


const formatTicket = (ticket) => {
  const created = new Date(ticket.created_at);

  const year = created.getFullYear();
  const month = String(created.getMonth() + 1).padStart(2, "0");
  const day = String(created.getDate()).padStart(2, "0");

  const priorities = {
    high: "Высокая",
    normal: "Средняя",
    low: "Низкая",
  };

  return {
    id: ticket.id,
    title: ticket.title,
    description: ticket.problem_text,
    address: ticket.address,
    date: created.toLocaleDateString("ru-RU"),
    createdAt: `${year}-${month}-${day}`,
    customer: ticket.client_name,
    phone: ticket.client_phone,
    status: ticket.status === "assigned" ? "accepted" : ticket.status,
    master: ticket.master_name || "",
    urgency: priorities[ticket.priority] || "Средняя",
  };
};

function AdminHome() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState("all");
  const [isUrgencyOpen, setIsUrgencyOpen] = useState(false);

  const selectedUrgency =
    urgencyOptions.find((option) => option.value === urgencyFilter)?.label ||
    "Срочность";

  useEffect(() => {
    const loadRequests = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllTickets();

        setRequests(data.map(formatTicket));
      } catch (err) {
        console.error("Ошибка загрузки заявок:", err);
        setError(err.message || "Не удалось загрузить заявки");
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, []);

  useEffect(() => {
    const closeMenu = (event) => {
      if (!event.target.closest(".admin-urgency-control")) {
        setIsUrgencyOpen(false);
      }
    };

    document.addEventListener("click", closeMenu);

    return () => {
      document.removeEventListener("click", closeMenu);
    };
  }, []);

  const chooseUrgency = (value) => {
    setUrgencyFilter(value);
    setIsUrgencyOpen(false);
  };

  const filteredRequests = requests
    .filter((request) => {
      const isActive =
        request.status !== "cancelled" &&
        request.status !== "completed";

      const isFree = !request.master && isActive;

      const matchesTab =
        activeTab === "all" || (activeTab === "free" && isFree);

      const matchesDate =
        !dateFilter || request.createdAt === dateFilter;

      const matchesUrgency =
        urgencyFilter === "all" ||
        request.urgency === urgencyFilter;

      return matchesTab && matchesDate && matchesUrgency;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const assignMaster = (id) => {
    setRequests((current) =>
      current.map((request) =>
        request.id === id
          ? { ...request, status: "accepted", master: "Иван Иванов" }
          : request
      )
    );
  };

  const closeRequest = (id) => {
    setRequests((current) =>
      current.map((request) =>
        request.id === id
          ? { ...request, status: "completed" }
          : request
      )
    );
  };

 const deleteRequest = async (id) => {
  try {
    setError("");

    await deleteTicket(id);

    setRequests((current) =>
      current.filter((request) => request.id !== id)
    );
  } catch (err) {
    console.error("Ошибка удаления заявки:", err);
    setError(err.message || "Не удалось удалить заявку");
  }
};

  const getUrgencyClass = (urgency) => {
    if (urgency === "Высокая") return "high";
    if (urgency === "Средняя") return "medium";
    return "low";
  };

  return (
    <main className="admin-home">
      <header className="admin-home-header">
        <Link to="/admin-home">
          <img
            src={logo}
            alt="Перспектива"
            className="admin-home-logo"
          />
        </Link>
      </header>

      <section className="admin-home-content">
        <div className="admin-home-heading">
          <h1>Все заявки</h1>
          <p>Все обращения теперь в одном месте</p>
        </div>

        <div className="admin-filters-row">
          <div className="admin-home-tabs">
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

          <label className="admin-date-filter">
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

          <div className="admin-urgency-control">
            <button
              type="button"
              className={`admin-urgency-trigger ${
                urgencyFilter !== "all" ? "selected" : ""
              }`}
              onClick={() => setIsUrgencyOpen((open) => !open)}
              aria-expanded={isUrgencyOpen}
              aria-haspopup="listbox"
            >
              <span>{selectedUrgency}</span>
              <span
                className={`admin-urgency-arrow ${
                  isUrgencyOpen ? "open" : ""
                }`}
              />
            </button>

            {isUrgencyOpen && (
              <div className="admin-urgency-menu" role="listbox">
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

        <Link className="admin-add-request" to="/create-request">
          <span>＋</span> Добавить заявку
        </Link>

        <div className="admin-request-list">
          {loading ? (
            <div className="admin-empty-message">
              Загрузка заявок...
            </div>
          ) : error ? (
            <div className="admin-empty-message">
              {error}
            </div>
          ) : filteredRequests.length > 0 ? (
            filteredRequests.map((request) => {
              const isActive =
                request.status !== "cancelled" &&
                request.status !== "completed";

              const isFree = !request.master && isActive;
              const isNew = isFree && isNewRequest(request);

              return (
                <article
                  className="admin-request-card"
                  key={request.id}
                >
                  <div className="admin-card-top">
                    <div className="admin-card-badges">
                      {request.status === "cancelled" && (
                        <span className="admin-status cancelled">
                          Отменённая
                        </span>
                      )}

                      {request.status === "completed" && (
                        <span className="admin-status completed">
                          Завершена
                        </span>
                      )}

                      {request.master &&
                        request.status === "accepted" && (
                          <span className="admin-status working">
                            Выполняет
                          </span>
                        )}

                      {isFree && (
                        <>
                          {isNew && (
                            <span className="admin-status new">
                              Новая
                            </span>
                          )}

                          <span className="admin-status free">
                            Свободная
                          </span>
                        </>
                      )}
                    </div>

                    <small>№{request.id}</small>
                  </div>

                  {request.master && (
                    <div className="admin-master-name">
                      Выполняет: {request.master}
                    </div>
                  )}

                  <div className="admin-urgency-row">
                    <span
                      className={`admin-urgency ${getUrgencyClass(
                        request.urgency
                      )}`}
                    >
                      {request.urgency} срочность
                    </span>
                  </div>

                  <h2>{request.title}</h2>

                  <p className="admin-request-description">
                    {request.description}
                  </p>

                  <div className="admin-request-info">
                    <span>
                      <img src={addressIcon} alt="" />
                      {request.address}
                    </span>

                    <span>
                      <img src={dataIcon} alt="" />
                      {request.date}
                    </span>
                  </div>

                  <div className="admin-customer-info">
                    <p>ФИО заказчика: {request.customer}</p>
                    <p>Номер телефона: {request.phone}</p>
                  </div>

                  <div className="admin-card-actions">
                    {isFree && (
                      <button
                        type="button"
                        className="admin-action-button assign"
                        onClick={() => assignMaster(request.id)}
                      >
                        Назначить мастера
                      </button>
                    )}

                    {request.status === "accepted" && (
                      <button
                        type="button"
                        className="admin-action-button assign"
                        onClick={() => closeRequest(request.id)}
                      >
                        Закрыть заявку
                      </button>
                    )}

                    {request.status === "completed" && (
                      <span className="admin-completed-label">
                        Заявка завершена
                      </span>
                    )}

                    <button
                      type="button"
                      className="admin-action-button delete"
                      onClick={() => deleteRequest(request.id)}
                    >
                      Удалить заявку
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="admin-empty-message">
              Заявок в этой категории пока нет.
            </div>
          )}
        </div>
      </section>

      <nav className="admin-bottom-nav">
        <Link className="selected" to="/admin-home">
          <img src={mainIcon} alt="" />
          Главная
        </Link>

        <Link to="/admin-storage">
          <img src={storageIcon} alt="" />
          Склад
        </Link>

        <Link to="/settings">
          <img src={settingIcon} alt="" />
          Настройки
        </Link>
      </nav>
    </main>
  );
}

export default AdminHome;