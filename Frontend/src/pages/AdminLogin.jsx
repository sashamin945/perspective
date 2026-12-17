
import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import Button from "../components/Button";
import Input from "../components/Input";
import "./AdminLogin.css";

function AdminLogin() {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!login.trim()) {
      newErrors.login = "Заполните это поле";
    }

    if (!password.trim()) {
      newErrors.password = "Заполните это поле";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    setErrors({
      login: "Проверка авторизации пока не подключена",
    });
  };

  return (
    <main className="admin-login-page">
      <header className="admin-login-header">
        <Link to="/" className="admin-login-logo">
          <img src={logo} alt="Перспектива" />
        </Link>
      </header>

      <section className="admin-login-content">
        <Link to="/" className="admin-login-back">‹</Link>

        <div className="admin-login-card">
          <h1>
            Вход
            <br />
            администрации
          </h1>

          <form className="admin-login-form" onSubmit={handleSubmit}>
            <Input
              id="admin-login"
              label="Логин"
              placeholder="Введите логин"
              value={login}
              onChange={(e) => {
                setLogin(e.target.value);
                setErrors((prev) => ({ ...prev, login: "" }));
              }}
              error={!!errors.login}
              helperText={errors.login}
              autoComplete="username"
            />

            <Input
              id="admin-password"
              label="Пароль"
              type="password"
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({ ...prev, password: "" }));
              }}
              error={!!errors.password}
              helperText={errors.password}
              autoComplete="current-password"
            />

            <Button type="submit" variant="primary" size="medium" fullWidth>
              Войти
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default AdminLogin;
