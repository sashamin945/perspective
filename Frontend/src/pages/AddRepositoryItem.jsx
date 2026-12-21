import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.svg";
import mainIcon from "../assets/main.svg";
import storageIcon from "../assets/repository.svg";
import settingsIcon from "../assets/Settings.svg";
import "./AddRepositoryItem.css";

function AddRepositoryItem() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    article: "",
    quantity: "",
  });

  const handleSave = (event) => {
    event.preventDefault();
    
    
const starterItems = [
  { id: 1, name: "Дверная ручка", article: "29286295", quantity: 100 },
  { id: 2, name: "Электронный домофон", article: "15026384", quantity: 100 },
  { id: 3, name: "Видеокамера", article: "49378246", quantity: 0 },
];

const savedItems = JSON.parse(
  localStorage.getItem("repositoryItems") || JSON.stringify(starterItems)
);

    const newItem = {
      id: Date.now(),
      name: form.name.trim(),
      article: form.article.trim(),
      quantity: Math.max(0, Number.parseInt(form.quantity, 10) || 0),
    };

    localStorage.setItem(
      "repositoryItems",
      JSON.stringify([...savedItems, newItem])
    );

    navigate("/admin-storage");
  };

  return (
    <main className="add-repository-page">
      <header className="add-repository-header">
        <img src={logo} alt="Перспектива" />
      </header>

      <section className="add-repository-content">
        <div className="add-repository-heading">
          <button
            type="button"
            className="add-repository-back"
            onClick={() => navigate("/admin-storage")}
            aria-label="Назад"
          >
            ‹
          </button>

          <h1>Добавить товар</h1>
        </div>

        <form className="add-repository-form" onSubmit={handleSave}>
          <label>
            Название
            <input
              type="text"
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              required
            />
          </label>

          <label>
            Артикул
            <input
              type="text"
              value={form.article}
              onChange={(event) =>
                setForm({ ...form, article: event.target.value })
              }
              required
            />
          </label>

          <label>
            Количество
            <input
              type="number"
              min="0"
              step="1"
              value={form.quantity}
              onChange={(event) =>
                setForm({ ...form, quantity: event.target.value })
              }
              required
            />
          </label>

          <div className="add-repository-buttons">
            <button type="submit" className="add-repository-save">
              Сохранить
            </button>

            <button
              type="button"
              className="add-repository-cancel"
              onClick={() => navigate("/admin-storage")}
            >
              Отмена
            </button>
          </div>
        </form>
      </section>

      <nav className="add-repository-bottom-nav">
        <Link to="/admin-home">
          <img src={mainIcon} alt="" />
          <span>Главная</span>
        </Link>

        <Link to="/admin-storage" className="selected">
          <img src={storageIcon} alt="" />
          <span>Склад</span>
        </Link>

        <Link to="/profile">
          <img src={settingsIcon} alt="" />
          <span>Настройки</span>
        </Link>
      </nav>
    </main>
  );
}

export default AddRepositoryItem;