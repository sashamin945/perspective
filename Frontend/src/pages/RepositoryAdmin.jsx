import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import mainIcon from "../assets/main.svg";
import storageIcon from "../assets/repository.svg";
import settingsIcon from "../assets/Settings.svg";
import "./RepositoryAdmin.css";

const starterItems = [
  { id: 1, name: "Дверная ручка", article: "29286295", quantity: 100 },
  { id: 2, name: "Электронный домофон", article: "15026384", quantity: 100 },
  { id: 3, name: "Видеокамера", article: "49378246", quantity: 0 },
];

function RepositoryAdmin() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("repositoryItems");

    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return starterItems;
      }
    }

    return starterItems;
  });

  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  useEffect(() => {
    localStorage.setItem("repositoryItems", JSON.stringify(items));
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("ru");

    return items.filter((item) => {
      const matchesSearch = `${item.name} ${item.article}`
        .toLocaleLowerCase("ru")
        .includes(query);

      const matchesAvailability =
        availabilityFilter === "all" ||
        (availabilityFilter === "available" && item.quantity > 0) ||
        (availabilityFilter === "unavailable" && item.quantity <= 0);

      return matchesSearch && matchesAvailability;
    });
  }, [items, search, availabilityFilter]);

  const deleteItem = (id) => {
    if (!window.confirm("Удалить этот товар со склада?")) return;

    setItems((current) => current.filter((item) => item.id !== id));
  };

  return (
    <main className="repository-page">
      <header className="repository-header">
        <Link to="/admin-home" aria-label="На главную">
          <img src={logo} alt="Перспектива" className="repository-logo" />
        </Link>
      </header>

      <section className="repository-content">
        <h1 className="repository-title">Склад</h1>

        <label className="repository-search">
          <span className="sr-only">Поиск по названию или артикулу</span>

          <input
            type="search"
            placeholder="Поиск по названию, артикулу..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>

        <div className="repository-stock-filters">
          <button
            type="button"
            className={availabilityFilter === "all" ? "active" : ""}
            onClick={() => setAvailabilityFilter("all")}
          >
            Все товары
          </button>

          <button
            type="button"
            className={availabilityFilter === "available" ? "active" : ""}
            onClick={() => setAvailabilityFilter("available")}
          >
            В наличии
          </button>

          <button
            type="button"
            className={availabilityFilter === "unavailable" ? "active" : ""}
            onClick={() => setAvailabilityFilter("unavailable")}
          >
            Нет в наличии
          </button>
        </div>

        <Link
          to="/admin-storage/add"
          className="repository-add-button"
          style={{ textDecoration: "none" }}
        >
          <span aria-hidden="true">＋</span>
          Добавить товар
        </Link>

        <div className="repository-list" aria-live="polite">
          {filteredItems.length ? (
            filteredItems.map((item) => (
              <article className="repository-item" key={item.id}>
                <div className="repository-item-main">
                  <div className="repository-item-details">
                    <h2>{item.name}</h2>
                    <p>Арт: {item.article}</p>
                  </div>

                  <div className="repository-item-stock">
                    <strong>
                      {item.quantity > 0 ? "В наличии" : "Нет в наличии"}
                    </strong>
                    <span>{item.quantity} шт.</span>
                  </div>
                </div>

                <div className="repository-item-actions">
                  <button
                    type="button"
                    className="repository-delete-button"
                    onClick={() => deleteItem(item.id)}
                  >
                    Удалить
                  </button>
                </div>
              </article>
            ))
          ) : (
            <p className="repository-empty">
              {search
                ? "По вашему запросу ничего не найдено."
                : "На складе пока нет товаров."}
            </p>
          )}
        </div>
      </section>

      <nav className="repository-bottom-nav" aria-label="Основная навигация">
        <Link to="/admin-home" className="repository-nav-link">
          <img src={mainIcon} alt="" />
          <span>Главная</span>
        </Link>

        <Link
          to="/admin-storage"
          className="repository-nav-link active"
          aria-current="page"
        >
          <img src={storageIcon} alt="" />
          <span>Склад</span>
        </Link>

        <Link to="/settings" className="repository-nav-link">
          <img src={settingsIcon} alt="" />
          <span>Настройки</span>
        </Link>
      </nav>
    </main>
  );
}

export default RepositoryAdmin;
