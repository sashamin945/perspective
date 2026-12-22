import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import logo from "../assets/logo.svg";
import mainIcon from "../assets/main.svg";
import documentIcon from "../assets/Document.svg";
import storageIcon from "../assets/repository.svg";

import "./ReturnRepositoryItem.css";

const starterItems = [
  { id: 1, name: "Дверная ручка", article: "29286295", quantity: 100 },
  { id: 2, name: "Электронный домофон", article: "15026384", quantity: 100 },
  { id: 3, name: "Видеокамера", article: "49378246", quantity: 0 },
];

function getRepositoryItems() {
  try {
    const savedItems = localStorage.getItem("repositoryItems");

    return savedItems ? JSON.parse(savedItems) : starterItems;
  } catch {
    return starterItems;
  }
}

function formatPhone(value) {
  let digits = value.replace(/\D/g, "");

  if (!digits) return "";

  if (digits.startsWith("8")) {
    digits = "7" + digits.slice(1);
  } else if (!digits.startsWith("7")) {
    digits = "7" + digits;
  }

  digits = digits.slice(0, 11);

  let result = "+7";

  if (digits.length > 1) {
    result += " " + digits.slice(1, 4);
  }

  if (digits.length > 4) {
    result += " " + digits.slice(4, 7);
  }

  if (digits.length > 7) {
    result += " " + digits.slice(7, 9);
  }

  if (digits.length > 9) {
    result += " " + digits.slice(9, 11);
  }

  return result;
}

function ReturnRepositoryItem() {
  const navigate = useNavigate();

  const [items, setItems] = useState(getRepositoryItems);

  const [fullName, setFullName] = useState("");
  const [selectedId, setSelectedId] = useState(String(items[0]?.id ?? ""));
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState("");

  const [errors, setErrors] = useState({});

  const handleSubmit = (event) => {
    event.preventDefault();

    const newErrors = {};

    if (!fullName.trim()) {
      newErrors.fullName = "Введите ФИО человека, который брал товар.";
    } else if (!/^[А-ЯЁа-яё\s-]+$/u.test(fullName.trim())) {
      newErrors.fullName = "Введите ФИО русскими буквами.";
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (phoneDigits.length < 11 || !phoneDigits.startsWith("7")) {
      newErrors.phone = "Введите полный номер телефона (11 цифр).";
    }

    const selectedItem = items.find((item) => String(item.id) === selectedId);

    if (!selectedItem) {
      newErrors.selectedId = "Выберите товар.";
    }

    const amount = Number(quantity);

    if (quantity.trim() === "" || !Number.isInteger(amount) || amount < 1) {
      newErrors.quantity = "Введите целое число больше нуля.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    const updatedItems = items.map((item) => {
      if (item.id !== selectedItem.id) {
        return item;
      }

      return {
        ...item,
        quantity: Number(item.quantity) + amount,
      };
    });

    try {
      localStorage.setItem("repositoryItems", JSON.stringify(updatedItems));

      setItems(updatedItems);

      window.alert("Возврат товара успешно оформлен!");

      navigate("/master-storage");
    } catch {
      window.alert("Не удалось сохранить изменения. Попробуйте ещё раз.");
    }
  };

  return (
    <main className="return-repository-page">
      <header className="return-repository-header">
        <img src={logo} alt="Перспектива" />
      </header>

      <section className="return-repository-content">
        <div className="return-repository-heading">
          <Link
            to="/master-storage"
            className="return-repository-back"
            aria-label="Вернуться на склад"
          >
            ‹
          </Link>

          <h1>Возврат товара</h1>
        </div>

        <form
          className="return-repository-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <label>
            Кто брал
            <input
              type="text"
              placeholder="Введите ФИО"
              value={fullName}
              className={errors.fullName ? "input-error" : ""}
              onChange={(event) => {
                setFullName(event.target.value);

                setErrors((prev) => ({
                  ...prev,
                  fullName: "",
                }));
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
              className={errors.selectedId ? "input-error" : ""}
              onChange={(event) => {
                setSelectedId(event.target.value);

                setErrors((prev) => ({
                  ...prev,
                  selectedId: "",
                }));
              }}
            >
              <option value="">Выберите товар</option>

              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — Арт: {item.article}
                </option>
              ))}
            </select>
            {errors.selectedId && (
              <span className="field-error">{errors.selectedId}</span>
            )}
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

                setErrors((prev) => ({
                  ...prev,
                  phone: "",
                }));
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

                setErrors((prev) => ({
                  ...prev,
                  quantity: "",
                }));
              }}
            />
            {errors.quantity && (
              <span className="field-error">{errors.quantity}</span>
            )}
          </label>

          <button type="submit">Отправить</button>
        </form>
      </section>

      <nav
        className="return-repository-bottom-nav"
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

export default ReturnRepositoryItem;
