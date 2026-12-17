
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import {
  getAllTickets,
  getAllMasters,
  assignMaster as assignMasterApi,
} from "../api/requests";
import "./AdminRequests.css";

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("ru-RU");
}

function getStatusInfo(status) {
  const statuses = {
    new: { className: "new", text: "Новая" },
    assigned: { className: "progress", text: "Назначена" },
    in_progress: { className: "progress", text: "В работе" },
    completed: { className: "completed", text: "Завершена" },
    cancelled: { className: "cancelled", text: "Отменена" },
  };

  return statuses[status] || { className: "", text: status };
}

function AdminRequests() {
  const [requests, setRequests] = useState([]);
  const [masters, setMasters] = useState([]);
  const [filter, setFilter] = useState("Все");
  const [assigning, setAssigning] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const [ticketsData, mastersData] = await Promise.all([
          getAllTickets(),
          getAllMasters(),
        ]);

        setRequests(ticketsData);
        setMasters(mastersData);
      } catch (err) {
        setError(err.message || "Не удалось загрузить данные");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const visible = useMemo(
    () =>
      requests.filter((r) => {
        if (filter === "Активные") {
          return ["new", "assigned", "in_progress"].includes(r.status);
        }
        if (filter === "Завершённые") return r.status === "completed";
        if (filter === "Отменённые") return r.status === "cancelled";
        return true;
      }),
    [requests, filter],
  );

  const assignMaster = async (ticketId, masterId) => {
    try {
      setError("");

      const updatedTicket = await assignMasterApi(ticketId, masterId);

      setRequests((old) =>
        old.map((r) =>
          r.id === ticketId ? { ...r, ...updatedTicket } : r,
        ),
      );

      setAssigning(null);
    } catch (err) {
      setError(err.message || "Не удалось назначить мастера");
    }
  };

  return (
    <main className="admin-requests-page">
      <header className="ar-header">
        <Link to="/admin-home" className="ar-logo-wrap">
          <img src={logo} alt="Перспектива" />
        </Link>

        <button
          className={`ar-menu ${menuOpen ? "is-open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Открыть меню"
        >
          <i />
          <i />
          <i />
        </button>
      </header>

      {menuOpen && (
        <nav className="ar-pop-menu">
          <Link to="/admin-home">Главная</Link>
          <Link to="/admin-requests">Заявки</Link>
          <Link to="/profile">Профиль</Link>
        </nav>
      )}

      <section className="ar-content">
        <div className="ar-heading">
          <div>
            <p className="ar-eyebrow">АДМИНИСТРИРОВАНИЕ</p>
            <h1>Все заявки</h1>
            <p className="ar-subtitle">
              Контроль обращений и назначение мастеров
            </p>
          </div>

          <span className="ar-count">{visible.length}</span>
        </div>

        <Link className="ar-create" to="/create-request">
          ＋ Новая заявка
        </Link>

        <div className="ar-filters">
          {["Все", "Активные", "Завершённые", "Отменённые"].map((name) => (
            <button
              key={name}
              className={filter === name ? "active" : ""}
              onClick={() => setFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>

        {loading && <p>Загрузка заявок...</p>}

        {error && <p className="ar-empty">{error}</p>}

        {!loading && !error && (
          <div className="ar-list">
            {visible.map((r) => {
              const status = getStatusInfo(r.status);
              const master = masters.find(
                (m) => m.id === r.master_id,
              );

              return (
                <article className="ar-card" key={r.id}>
                  <div className="ar-card-top">
                    <span className={`ar-status ${status.className}`}>
                      {status.text}
                    </span>
                    <span className="ar-id">
                      №{r.ticket_number || r.id}
                    </span>
                  </div>

                  <h2>Заявка №{r.ticket_number || r.id}</h2>
                  <p className="ar-description">
                    {r.problem_text || "Описание не указано"}
                  </p>

                  <div className="ar-details">
                    <span>
                      Заказчик: <b>{r.client_name}</b>
                    </span>
                    <span>
                      Телефон: <b>{r.client_phone || "—"}</b>
                    </span>
                    <span>
                      Адрес: <b>{r.address || "—"}</b>
                    </span>
                    <span>
                      Дата: <b>{formatDate(r.created_at)}</b>
                    </span>
                  </div>

                  <div className="ar-assignment">
                    <span>
                      Мастер: <b>{master?.name || "Не назначен"}</b>
                    </span>

                    <button
                      onClick={() =>
                        setAssigning(assigning === r.id ? null : r.id)
                      }
                    >
                      Назначить
                    </button>
                  </div>

                  {assigning === r.id && (
                    <div className="ar-assign-options">
                      {masters
                        .filter((m) => m.is_active)
                        .map((m) => (
                          <button
                            key={m.id}
                            onClick={() => assignMaster(r.id, m.id)}
                          >
                            {m.name}
                          </button>
                        ))}

                      {r.master_id !== null && (
                        <button onClick={() => setError("Снятие назначения пока не поддерживается сервером.")}>
                          Снять назначение
                        </button>
                      )}

                      {!masters.some((m) => m.is_active) && (
                        <p>Нет активных мастеров</p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}

            {!visible.length && (
              <div className="ar-empty">
                В этой категории пока нет заявок.
              </div>
            )}
          </div>
        )}
      </section>

      <nav className="ar-bottom-nav">
        <Link to="/admin-home">Главная</Link>
        <Link className="selected" to="/admin-requests">
          Заявки
        </Link>
        <Link to="/profile">Профиль</Link>
      </nav>
    </main>
  );
}

export default AdminRequests;
