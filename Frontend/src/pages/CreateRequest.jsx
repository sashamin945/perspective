import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.svg";
import { createTicket } from "../api/requests";
import "./CreateRequest.css";

function CreateRequest() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    category: "Видеокамеры",
    title: "",
    description: "",
    priority: "normal",
    address: "",
    customer: "",
    phone: "",
    comment: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      setIsLoading(true);

      await createTicket({
        ...form,
        client_name: form.customer,
        client_phone: form.phone,
        problem_text: form.description,
      });

      navigate("/admin-home");
    } catch (error) {
      setError(error.message || "Не удалось создать заявку");
    } finally {
      setIsLoading(false);
    }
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
          <Link
            to="/admin-home"
            className="create-request-back"
            aria-label="Назад"
          >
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
            Срочность
            <select
              name="priority"
              value={form.priority}
              onChange={updateField}
              required
            >
              <option value="low">Низкая</option>
              <option value="normal">Средняя</option>
              <option value="high">Высокая</option>
            </select>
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

          {error && <p className="create-request-error">{error}</p>}

          <button
            type="submit"
            className="create-request-submit"
            disabled={isLoading}
          >
            {isLoading ? "Публикация..." : "Опубликовать"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default CreateRequest;