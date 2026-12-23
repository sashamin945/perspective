import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import mainIcon from "../assets/main.svg";
import storageIcon from "../assets/repository.svg";
import settingIcon from "../assets/Settings.svg";
import { getAllMasters } from "../api/requests";
import "./AdminHome.css";
import "./AdminMasters.css";

const demoMaster = {
  id: "demo-master",
  name: "Иванов Иван Иванович",
  phone: "+7 (900) 123-45-67",
  status: "Свободен",
};

function AdminMasters() {
  const [masters, setMasters] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Все");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    status: "Свободен",
  });

  useEffect(() => {
    const loadMasters = async () => {
      try {
        const data = await getAllMasters();
        const list = Array.isArray(data)
          ? data
          : data?.masters || data?.data || [];

        setMasters(list.length > 0 ? list : [demoMaster]);
      } catch {
        setMasters([demoMaster]);
      } finally {
        setLoading(false);
      }
    };

    loadMasters();
  }, []);

  const getName = (master) =>
    master.name || master.full_name || master.fio || master.login || "Без имени";

  const getStatus = (master) => {
    const status = String(master.status || "Свободен").toLowerCase();

    return status.includes("занят") || status === "busy"
      ? "Занят"
      : "Свободен";
  };

  const filteredMasters = masters.filter((master) => {
    const matchesSearch = getName(master)
      .toLowerCase()
      .includes(search.toLowerCase());

    const status = getStatus(master);

    const matchesFilter =
      filter === "Все" ||
      (filter === "Свободные" && status === "Свободен") ||
      (filter === "Заняты" && status === "Занят");

    return matchesSearch && matchesFilter;
  });

  const handleAddMaster = (event) => {
    event.preventDefault();

    const newMaster = {
      id: `local-${Date.now()}`,
      name: form.name.trim(),
      phone: form.phone.trim(),
      status: form.status,
    };

    setMasters((current) => [...current, newMaster]);
    setForm({
      name: "",
      phone: "",
      status: "Свободен",
    });
    setModalOpen(false);
    setFilter("Все");
    setSearch("");
  };

  const handleDeleteMaster = (id) => {
    setMasters((current) => current.filter((master) => master.id !== id));
  };

  return (
    <main className="admin-home admin-masters-page">
      <header className="admin-home-header">
        <Link to="/admin-home">
          <img src={logo} alt="Перспектива" className="admin-home-logo" />
        </Link>
      </header>

      <section className="admin-home-content admin-masters-content">
        <div className="admin-masters-title">
            <Link to="/settings" className="admin-masters-back">‹</Link>
          <h1>Мастера</h1>
        </div>

        <div className="masters-search">
          <input
            type="text"
            placeholder="Поиск мастера..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="masters-filters">
          {["Все", "Свободные", "Заняты"].map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="masters-add-button"
          onClick={() => setModalOpen(true)}
        >
          <span>＋</span> Добавить мастера
        </button>

        {loading ? (
          <div className="admin-empty-message">Загрузка мастеров...</div>
        ) : filteredMasters.length === 0 ? (<div className="admin-empty-message">Мастера не найдены.</div>
        ) : (
          <div className="masters-list">
            {filteredMasters.map((master) => {
              const status = getStatus(master);

              return (
                <article className="masters-card" key={master.id}>
                  <div className="masters-card-info">
                    <div className="masters-avatar">
                      {getName(master).charAt(0).toUpperCase()}
                    </div>

                    <div className="masters-card-text">
                      <h2>{getName(master)}</h2>
                      <p>
                        {master.phone ||
                          master.phone_number ||
                          "Телефон не указан"}
                      </p>
                      <span
                        className={`masters-status ${
                          status === "Занят" ? "busy" : "free"
                        }`}
                      >
                        {status}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="masters-delete-button"
                    onClick={() => handleDeleteMaster(master.id)}
                  >
                    Удалить
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          className="masters-modal-overlay"
          onClick={() => setModalOpen(false)}
        >
          <section
            className="masters-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="masters-modal-close"
              onClick={() => setModalOpen(false)}
            >
              ×
            </button>

            <h2>Добавить мастера</h2>
            <p>Заполните информацию о новом мастере</p>

            <form onSubmit={handleAddMaster}>
              <label htmlFor="master-name">ФИО</label>
              <input
                id="master-name"
                type="text"
                placeholder="Введите ФИО"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                required
              />

              <label htmlFor="master-phone">Номер телефона</label>
              <input
                id="master-phone"
                type="tel"
                placeholder="Введите номер телефона"
                value={form.phone}
                onChange={(event) =>
                  setForm({ ...form, phone: event.target.value })
                }
                required
              />

              <label>Занятость мастера</label>
              <div className="masters-status-options">
                {["Свободен", "Занят"].map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={form.status === status ? "active" : ""}
                    onClick={() => setForm({ ...form, status })}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <button type="submit" className="masters-submit-button">
                Добавить мастера
              </button>
            </form>
          </section>
        </div>
      )}

      <nav className="admin-bottom-nav">
        <Link to="/admin-home">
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

export default AdminMasters;