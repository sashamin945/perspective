
import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import Button from "../components/Button";
import Input from "../components/Input";
import "./MasterLogin.css";

function MasterLogin() {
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
    <main className="master-login-page">
      <header className="master-login-header">
        <Link to="/" className="master-login-logo">
          <img src={logo} alt="Перспектива" />
        </Link>
      </header>

      <section className="master-login-content">
        <Link to="/" className="master-login-back">‹</Link>

        <div className="master-login-card">
          <h1>ВХОД МАСТЕРА</h1>

          <form className="master-login-form" onSubmit={handleSubmit}>
            <Input
              id="master-login"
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
              id="master-password"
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

export default MasterLogin;