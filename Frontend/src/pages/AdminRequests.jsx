import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import "./AdminRequests.css";

const initialRequests = [
  { id: 1, title: "Установка видеокамеры", description: "Установить и подключить новые камеры видеонаблюдения.", customer: "Колледж № 1", phone: "+7 (900) 111-22-33", address: "ул. Ленина, 12", date: "12.12.2026", status: "new", statusText: "Новая", master: "Не назначен" },
  { id: 2, title: "Замена электронного замка", description: "Требуется заменить электронный дверной замок.", customer: "Бизнес-центр", phone: "+7 (900) 222-33-44", address: "ул. Пушкина, 45", date: "10.12.2026", status: "progress", statusText: "В работе", master: "Алексей Иванов" },
  { id: 3, title: "Монтаж видеонаблюдения", description: "Монтаж и настройка системы видеонаблюдения.", customer: "Склад", phone: "+7 (900) 333-44-55", address: "ул. Гагарина, 8", date: "05.12.2026", status: "completed", statusText: "Завершена", master: "Иван Петров" },
  { id: 4, title: "Проверка системы доступа", description: "Диагностика оборудования и проверка доступа.", customer: "Офис", phone: "+7 (900) 444-55-66", address: "ул. Мира, 20", date: "02.12.2026", status: "cancelled", statusText: "Отменена", master: "Не назначен" },
];

function AdminRequests() {
  const [requests, setRequests] = useState(initialRequests);
  const [filter, setFilter] = useState("Все");
  const [assigning, setAssigning] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const visible = useMemo(() => requests.filter((r) => {
    if (filter === "Активные") return ["new", "progress"].includes(r.status);
    if (filter === "Завершённые") return r.status === "completed";
    if (filter === "Отменённые") return r.status === "cancelled";
    return true;
  }), [requests, filter]);

  const assignMaster = (id, master) => {
    setRequests((old) => old.map((r) => r.id === id ? { ...r, master, status: master === "Не назначен" ? "new" : "progress", statusText: master === "Не назначен" ? "Новая" : "В работе" } : r));
    setAssigning(null);
  };

  return (
    <main className="admin-requests-page">
      <header className="ar-header">
        <Link to="/admin-home" className="ar-logo-wrap"><img src={logo} alt="Перспектива" /></Link>
        <button className={`ar-menu ${menuOpen ? "is-open" : ""}`} onClick={() => setMenuOpen(!menuOpen)} aria-label="Открыть меню"><i/><i/><i/></button>
      </header>
      {menuOpen && <nav className="ar-pop-menu"><Link to="/admin-home">Главная</Link><Link to="/admin-requests">Заявки</Link><Link to="/profile">Профиль</Link></nav>}
      <section className="ar-content">
        <div className="ar-heading">
          <div><p className="ar-eyebrow">АДМИНИСТРИРОВАНИЕ</p><h1>Все заявки</h1><p className="ar-subtitle">Контроль обращений и назначение мастеров</p></div>
          <span className="ar-count">{visible.length}</span>
        </div>
        <Link className="ar-create" to="/create-request">＋ Новая заявка</Link>
        <div className="ar-filters">
          {["Все", "Активные", "Завершённые", "Отменённые"].map((name) => <button key={name} className={filter === name ? "active" : ""} onClick={() => setFilter(name)}>{name}</button>)}
        </div>
        <div className="ar-list">
          {visible.map((r) => <article className="ar-card" key={r.id}>
            <div className="ar-card-top"><span className={`ar-status ${r.status}`}>{r.statusText}</span><span className="ar-id">№{r.id}</span></div>
            <h2>{r.title}</h2><p className="ar-description">{r.description}</p>
            <div className="ar-details"><span>Заказчик: <b>{r.customer}</b></span><span>Телефон: <b>{r.phone}</b></span><span>Адрес: <b>{r.address}</b></span><span>Дата: <b>{r.date}</b></span></div>
            <div className="ar-assignment"><span>Мастер: <b>{r.master}</b></span><button onClick={() => setAssigning(assigning === r.id ? null : r.id)}>Назначить</button></div>
            {assigning === r.id && <div className="ar-assign-options"><button onClick={() => assignMaster(r.id, "Алексей Иванов")}>Алексей Иванов</button><button onClick={() => assignMaster(r.id, "Иван Петров")}>Иван Петров</button><button onClick={() => assignMaster(r.id, "Не назначен")}>Снять назначение</button></div>}
          </article>)}
          {!visible.length && <div className="ar-empty">В этой категории пока нет заявок.</div>}
        </div>
      </section>
      <nav className="ar-bottom-nav"><Link to="/admin-home">Главная</Link><Link className="selected" to="/admin-requests">Заявки</Link><Link to="/profile">Профиль</Link></nav>
    </main>
  );
}
export default AdminRequests;
