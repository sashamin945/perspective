import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.svg";
import mainIcon from "../assets/main.svg";
import documentIcon from "../assets/Document.svg";
import storageIcon from "../assets/repository.svg";
import "./RepositoryMaster.css";

const starterItems = [
  { id: 1, name: "Дверная ручка", article: "29286295", quantity: 100 },
  { id: 2, name: "Электронный домофон", article: "15026384", quantity: 100 },
  { id: 3, name: "Видеокамера", article: "49378246", quantity: 0 },
  { id: 4, name: "Дверная ручка", article: "29286295", quantity: 100 },
  { id: 5, name: "Электронный домофон", article: "15026384", quantity: 100 },
];

function RepositoryMaster() {
  const navigate = useNavigate();
  const [items, setItems] = useState(() => {
    try {
      const savedItems = localStorage.getItem("repositoryItems");
      return savedItems ? JSON.parse(savedItems) : starterItems;
    } catch {
      return starterItems;
    }
  });
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [operation, setOperation] = useState(null);
  const [selectedId, setSelectedId] = useState("");
  const [quantity, setQuantity] = useState("1");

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

  const openOperation = (type) => {
    setOperation(type);
    setSelectedId(String(items[0]?.id ?? ""));
    setQuantity("1");
  };

  const closeOperation = () => {
    setOperation(null);
    setSelectedId("");
    setQuantity("1");
  };

  const saveOperation = (event) => {
    event.preventDefault();

    const amount = Number.parseInt(quantity, 10);
    const id = Number(selectedId);

    if (!Number.isInteger(amount) || amount < 1) {
      window.alert("Введите корректное количество.");
      return;
    }

    const selectedItem = items.find((item) => item.id === id);

    if (!selectedItem) return;

    if (operation === "issue" && amount > selectedItem.quantity) {
      window.alert("На складе недостаточно товара.");
      return;
    }

    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;

        return {
          ...item,
          quantity:
            operation === "issue"
              ? item.quantity - amount
              : item.quantity + amount,
        };
      }),
    );

    closeOperation();
  };

  return (
    <main className="repository-master-page">
      <header className="repository-master-header">
        <img src={logo} alt="Перспектива" />
      </header>

      <section className="repository-master-content">
        <h1 className="repository-master-title">Склад</h1>

        <label className="repository-master-search">
          <span className="repository-master-sr-only">
            Поиск по названию или артикулу
          </span>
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

        <div className="repository-master-buttons">
          <button
            type="button"
            onClick={() => navigate("/master-storage/issue")}
          >
            Выдать товар
          </button>

          <button
            type="button"
            onClick={() => navigate("/master-storage/return")}
          >
            Сделать возврат
          </button>
        </div>

        <div className="repository-master-list" aria-live="polite">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <article className="repository-master-item" key={item.id}>
                <div className="repository-master-item-info">
                  <h2>{item.name}</h2>
                  <p>Арт: {item.article}</p>
                </div>

                <div className="repository-master-stock">
                  <strong>
                    {item.quantity > 0 ? "В наличии" : "Нет в наличии"}
                  </strong>
                  <span>{item.quantity} шт</span>
                </div>
              </article>
            ))
          ) : (
            <p className="repository-master-empty">
              По вашему запросу ничего не найдено.
            </p>
          )}
        </div>
      </section>

      <nav
        className="repository-master-bottom-nav"
        aria-label="Нижняя навигация"
      >
        <Link to="/master-home">
          <img src={mainIcon} alt="" />
          <span>Главная</span>
        </Link>

        <Link to="/master-requests">
          <img src={documentIcon} alt="" />
          <span>Мои заявки</span>
        </Link>

        <Link to="/master-storage" className="selected">
          <img src={storageIcon} alt="" />
          <span>Склад</span>
        </Link>
      </nav>

      {operation && (
        <div
          className="repository-master-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeOperation();
            }
          }}
        >
          <section
            className="repository-master-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="repository-master-modal-title"
          >
            <h2 id="repository-master-modal-title">
              {operation === "issue" ? "Выдать товар" : "Сделать возврат"}
            </h2>

            <form onSubmit={saveOperation}>
              <label>
                Товар
                <select
                  value={selectedId}
                  onChange={(event) => setSelectedId(event.target.value)}
                >
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — {item.article}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Количество
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                />
              </label>

              <div className="repository-master-modal-actions">
                <button type="submit" className="save">
                  Сохранить
                </button>

                <button
                  type="button"
                  className="cancel"
                  onClick={closeOperation}
                >
                  Отмена
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default RepositoryMaster;
