import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import logo from "../assets/logo.svg";
import mainIcon from "../assets/main.svg";
import documentIcon from "../assets/Document.svg";
import storageIcon from "../assets/repository.svg";

import "./IssueRepositoryItem.css";

const starterItems = [
  { id: 1, name: "Дверная ручка", article: "29286295", quantity: 100 },
  { id: 2, name: "Электронный домофон", article: "15026384", quantity: 100 },
  { id: 3, name: "Видеокамера", article: "49378246", quantity: 0 },
];

function readItems() {
  try {
    const savedItems = localStorage.getItem("repositoryItems");
    return savedItems ? JSON.parse(savedItems) : starterItems;
  } catch {
    return starterItems;
  }
}

function formatPhone(value) {
  let digits = value.replace(/\D/g, "");

  if (digits.startsWith("7") || digits.startsWith("8")) {
    digits = digits.slice(1);
  }

  digits = digits.slice(0, 10);

  let formatted = "+7";

  if (digits.length > 0) {
    formatted += " " + digits.slice(0, 3);
  }

  if (digits.length > 3) {
    formatted += " " + digits.slice(3, 6);
  }

  if (digits.length > 6) {
    formatted += " " + digits.slice(6, 8);
  }

  if (digits.length > 8) {
    formatted += " " + digits.slice(8, 10);
  }

  return formatted;
}

function IssueRepositoryItem() {
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});

  const [items] = useState(readItems);
  const [fullName, setFullName] = useState("");
  const [selectedId, setSelectedId] = useState(
    String(items.find((item) => item.quantity > 0)?.id ?? ""),
  );
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState("");

  const availableItems = items.filter((item) => item.quantity > 0);

  const handleSubmit = (event) => {
    event.preventDefault();

    const amount = Number(quantity);

    const selectedItem = items.find((item) => String(item.id) === selectedId);

    const newErrors = {};

    if (!fullName.trim()) {
      newErrors.fullName = "Введите своё ФИО.";
    } else if (!/^[А-ЯЁа-яё\s-]+$/u.test(fullName.trim())) {
      newErrors.fullName = "Введите ФИО русскими буквами.";
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (phoneDigits.length < 11 || !phoneDigits.startsWith("7")) {
      newErrors.phone = "Введите корректный номер телефона.";
    }

    if (!selectedItem) {
      newErrors.selectedId = "Выберите товар.";
    }

    if (!Number.isInteger(amount) || amount < 1) {
      newErrors.quantity = "Введите корректное количество.";
    } else if (selectedItem && amount > selectedItem.quantity) {
      newErrors.quantity = "На складе недостаточно товара.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    const updatedItems = items.map((item) =>
      item.id === selectedItem.id
        ? { ...item, quantity: item.quantity - amount }
        : item,
    );

    localStorage.setItem("repositoryItems", JSON.stringify(updatedItems));

    const savedIssues = JSON.parse(
      localStorage.getItem("repositoryIssues") || "[]",
    );

    savedIssues.push({
      id: Date.now(),
      fullName: fullName.trim(),
      phone: phone.trim(),
      itemName: selectedItem.name,
      article: selectedItem.article,
      quantity: amount,
      date: new Date().toISOString(),
    });

    localStorage.setItem("repositoryIssues", JSON.stringify(savedIssues));

    window.alert("Выдача товара успешно оформлена.");
    navigate("/master-storage");
  };

  return (
    <main className="issue-repository-page">
      <header className="issue-repository-header">
        <img src={logo} alt="Перспектива" />
      </header>

      <section className="issue-repository-content">
        <div className="issue-repository-heading">
          <Link
            to="/master-storage"
            className="issue-repository-back"
            aria-label="Вернуться на склад"
          >
            ‹
          </Link>

          <h1>Выдача товара</h1>
        </div>

        <form
          className="issue-repository-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <label>
            Кто берет
            <input
              type="text"
              placeholder="Введите ФИО"
              value={fullName}
              className={errors.fullName ? "input-error" : ""}
              onChange={(event) => {
                setFullName(event.target.value);
                setErrors((prev) => ({ ...prev, fullName: "" }));
              }}
            />
            {errors.fullName && (
              <span className="field-error">{errors.fullName}</span>
            )}
          </label>

          <label>
            Название товара
            <select
              value={selectedId}
              onChange={(event) => setSelectedId(event.target.value)}
              required
            >
              <option value="" disabled>
                Выберите товар
              </option>

              {availableItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — Арт: {item.article}
                </option>
              ))}
            </select>
          </label>

          <label>
            Телефон
            <input
              type="tel"
              inputMode="numeric"
              placeholder="+7 999 356 12 47"
              value={phone}
              className={errors.phone ? "input-error" : ""}
              onChange={(event) => {
                setPhone(formatPhone(event.target.value));
                setErrors((prev) => ({ ...prev, phone: "" }));
              }}
            />
            {errors.phone && (
              <span className="field-error">{errors.phone}</span>
            )}
          </label>

          <label>
            Количество
            <input
              type="number"
              min="1"
              step="1"
              placeholder="Введите количество"
              value={quantity}
              className={errors.quantity ? "input-error" : ""}
              onChange={(event) => {
                setQuantity(event.target.value);
                setErrors((prev) => ({ ...prev, quantity: "" }));
              }}
            />
            {errors.quantity && (
              <span className="field-error">{errors.quantity}</span>
            )}
          </label>

          <button type="submit" disabled={availableItems.length === 0}>
            Отправить
          </button>

          {availableItems.length === 0 && (
            <p className="issue-repository-empty">
              Нет товаров, доступных для выдачи.
            </p>
          )}
        </form>
      </section>

      <nav
        className="issue-repository-bottom-nav"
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
    </main>
  );
}

export default IssueRepositoryItem;
