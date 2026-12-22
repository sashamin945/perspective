
import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import "./CreateRequest.css";

function CreateRequest() {
  const [form, setForm] = useState({
    category: "Видеокамеры",
    title: "",
    description: "",
    address: "",
    customer: "",
    phone: "",
    comment: "",
  });

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
  };

  return (
    <main className="create-request-page">
      <header className="create-request-header">
        <Link to="/admin-home" aria-label="На главную">
          <img src={logo} alt="Перспектива" className="create-request-logo" />
        </Link>
      </header>

      <section className="create-request-content">
        <div className="create-request-heading">
          <Link to="/admin-home" className="create-request-back" aria-label="Назад">
            ‹
          </Link>
          <h1>Добавление заявки</h1>
        </div>

        <form className="create-request-form" onSubmit={handleSubmit}>
          <label>
            Категория
            <select
              name="category"
              value={form.category}
              onChange={updateField}
              required
            >
              <option value="Видеокамеры">Видеокамеры</option>
              <option value="Дверные замки">Дверные замки</option>
              <option value="Домофоны">Домофоны</option>
              <option value="Другое">Другое</option>
            </select>
          </label>

          <label>
            Название / краткое описание
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={updateField}
              placeholder="Установка видеокамер"
              required
            />
          </label>

          <label>
            Подробное описание
            <textarea
              name="description"
              value={form.description}
              onChange={updateField}
              placeholder="Опишите задачу подробнее..."
              required
            />
          </label>

          <label>
            Адрес
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={updateField}
              placeholder="г. Москва, ул. Колумба, 34"
              required
            />
          </label>

          <label>
            Имя заказчика
            <input
              type="text"
              name="customer"
              value={form.customer}
              onChange={updateField}
              placeholder="Иван Иванов"
              required
            />
          </label>

          <label>
            Номер телефона заказчика
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={updateField}
              placeholder="+7 988 400 56 56"
              required
            />
          </label>

          <label>
            Доп. комментарий
            <textarea
              name="comment"
              value={form.comment}
              onChange={updateField}
              placeholder="Если есть, что уточнить..."
            />
          </label>

          <button type="submit" className="create-request-submit">
            Опубликовать
          </button>
        </form>
      </section>
    </main>
  );
}

export default CreateRequest;