import { useMemo, useState } from "react";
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

const emptyForm = { name: "", article: "", quantity: "0" };

function RepositoryAdmin() {
  const [items, setItems] = useState(starterItems);
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("ru");
    if (!query) return items;
    return items.filter((item) =>
      `${item.name} ${item.article}`.toLocaleLowerCase("ru").includes(query),
    );
  }, [items, search]);

  const openCreateForm = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setIsFormOpen(true);
  };

  const openEditForm = (item) => {
    setEditingItem(item);
    setForm({ name: item.name, article: item.article, quantity: String(item.quantity) });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
    setForm(emptyForm);
  };

  const saveItem = (event) => {
    event.preventDefault();
    const nextItem = {
      id: editingItem?.id ?? Date.now(),
      name: form.name.trim(),
      article: form.article.trim(),
      quantity: Math.max(0, Number.parseInt(form.quantity, 10) || 0),
    };
    if (editingItem) {
      setItems((current) => current.map((item) => item.id === editingItem.id ? nextItem : item));
    } else {
      setItems((current) => [...current, nextItem]);
    }
    closeForm();
  };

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
        <button type="button" className="repository-add-button" onClick={openCreateForm}>
          <span aria-hidden="true">＋</span> Добавить товар
        </button>

        <div className="repository-list" aria-live="polite">
          {filteredItems.length ? filteredItems.map((item) => (
            <article className="repository-item" key={item.id}>
              <div className="repository-item-main">
                <div className="repository-item-details">
                  <h2>{item.name}</h2>
                  <p>{item.article}</p>
                </div>
                <div className="repository-item-stock">
                  <strong>{item.quantity > 0 ? "В наличии" : "Нет в наличии"}</strong>
                  <span>{item.quantity} шт.</span>
                </div>
              </div>
              <div className="repository-item-actions">
                <button type="button" className="repository-edit-button" onClick={() => openEditForm(item)}>Изменить</button>
                <button type="button" className="repository-delete-button" onClick={() => deleteItem(item.id)}>Удалить</button>
              </div>
            </article>
          )) : (
            <p className="repository-empty">{search ? "По вашему запросу ничего не найдено." : "На складе пока нет товаров."}</p>
          )}
        </div>
      </section>

      <nav className="repository-bottom-nav" aria-label="Основная навигация">
        <Link to="/admin-home" className="repository-nav-link">
          <img src={mainIcon} alt="" /><span>Главная</span>
        </Link>
        <Link to="/admin-storage" className="repository-nav-link active" aria-current="page">
          <img src={storageIcon} alt="" /><span>Склад</span>
        </Link>
        <Link to="/profile" className="repository-nav-link">
          <img src={settingsIcon} alt="" /><span>Настройки</span>
        </Link>
      </nav>

      {isFormOpen && (
        <div className="repository-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeForm();
        }}>
          <section className="repository-modal" role="dialog" aria-modal="true" aria-labelledby="repository-modal-title">
            <div className="repository-modal-heading">
              <h2 id="repository-modal-title">{editingItem ? "Изменить товар" : "Новый товар"}</h2>
              <button type="button" className="repository-modal-close" onClick={closeForm} aria-label="Закрыть">×</button>
            </div>
            <form onSubmit={saveItem} className="repository-form">
              <label>Название товара
                <input required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Например, дверная ручка" />
              </label>
              <label>Артикул
                <input required value={form.article} onChange={(event) => setForm((current) => ({ ...current, article: event.target.value }))} placeholder="Введите артикул" />
              </label>
              <label>Количество, шт.
                <input type="number" min="0" step="1" value={form.quantity} onChange={(event) => setForm((current) => ({ ...current, quantity: event.target.value }))} />
              </label>
              <button type="submit" className="repository-add-button repository-save-button">Сохранить</button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default RepositoryAdmin;
