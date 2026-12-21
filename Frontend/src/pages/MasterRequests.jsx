
import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import mainIcon from "../assets/main.svg";
import documentIcon from "../assets/Document.svg";
import addressIcon from "../assets/address.svg";
import dataIcon from "../assets/data.svg";
import storageIcon from "../assets/repository.svg";
import "./MasterRequests.css";

const assigned = [
  {
    id: 21,
    title: "Замена электронного дверного замка",
    address: "ул. Пушкина, 45",
    date: "15.12.2026",
    status: "В работе",
    description: "Заменить замок и проверить работу системы доступа.",
    customer: "Иванов Иван Иванович",
    phone: "+7 (900) 123-45-67",
  },
  {
    id: 22,
    title: "Установка видеокамеры",
    address: "ул. Ленина, 12",
    date: "16.12.2026",
    status: "Завершенные",
    description: "Установить камеру и подключить к регистратору.",
    customer: "Иванов Иван Иванович",
    phone: "+7 (900) 123-45-67",
  },
  {
    id: 23,
    title: "Диагностика системы видеонаблюдения",
    address: "ул. Мира, 20",
    date: "18.12.2026",
    status: "Отмененные",
    description: "Проверить оборудование и устранить неисправность.",
    customer: "Иванов Иван Иванович",
    phone: "+7 (900) 123-45-67",
  },
];

function MasterRequests() {
  const [items, setItems] = useState(assigned);
  const [filter, setFilter] = useState("В работе");

  const visible = items.filter((item) => item.status === filter);

  const deleteRequest = (id) => {
    setItems((old) => old.filter((item) => item.id !== id));
  };

  return (
    <main className="master-requests-page">
      <header className="master-home-header">
        <Link to="/master-home">
          <img className="master-home-brand" src={logo} alt="Перспектива" />
        </Link>
      </header>

      <section className="mr-content">
        <div className="mr-heading">
          <div>
            <h1>Мои заявки</h1>
            <p>Заявки, назначенные вам администратором</p>
          </div>
        </div>

        <div className="mr-filters">
          {["В работе", "Завершенные", "Отмененные"].map((name) => (
            <button
              key={name}
              type="button"
              className={filter === name ? "active" : ""}
              onClick={() => setFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="mr-list">
          {visible.length > 0 ? (
            visible.map((item) => (
              <article className="mr-card" key={item.id}>
                <div className="mr-card-top">
                  <span
                    className={
                      item.status === "В работе"
                        ? "working"
                        : item.status === "Завершенные"
                          ? "completed"
                          : "assigned"
                    }
                  >
                    {item.status}
                  </span>
                  <small>№{item.id}</small>
                </div>

                <h2>{item.title}</h2>
                <p>{item.description}</p>

                <div className="mr-meta">
                  <span>
                    <img src={addressIcon} alt="" />
                    {item.address}
                  </span>
                  <span>
                    <img src={dataIcon} alt="" />
                    {item.date}
                  </span>
                </div>

                <div className="mr-customer">
                  <p>ФИО заказчика: {item.customer}</p>
                  <p>Номер телефона: {item.phone}</p>
                </div>

                <div className="mr-actions">
                  <Link to={`/request-master/${item.id}`}>
                    Связаться с админом
                  </Link>

                  <button
                    type="button"
                    onClick={() => deleteRequest(item.id)}
                  >
                    Удалить заявку
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="mr-empty">
              Заявок в этой категории пока нет.
            </div>
          )}
        </div>
      </section>

      <nav className="mr-bottom-nav">
        <Link to="/master-home">
          <img src={mainIcon} alt="" />
          Главная
        </Link>

        <Link className="selected" to="/master-requests">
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

export default MasterRequests;
