import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.svg";
import Button from "../components/Button";
import Input from "../components/Input";
import { verifyTemporaryCredentials } from "../api/requests";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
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

    try {
      setIsLoading(true);

      await verifyTemporaryCredentials(login.trim(), password, "admin");

      navigate("/set-password/admin");
    } catch (error) {
      setErrors({
        login: error.message || "Не удалось проверить данные",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <header className="admin-login-header">
        <Link to="/" className="admin-login-logo">
          <img src={logo} alt="Перспектива" />
        </Link>
      </header>

      <section className="admin-login-content">
        <Link to="/" className="admin-login-back">
          ‹
        </Link>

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
              label="Временный пароль"
              type="password"
              placeholder="Введите временный пароль"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({
                  ...prev,
                  password: "",
                  login: "",
                }));
              }}
              error={!!errors.password}
              helperText={errors.password}
              autoComplete="current-password"
            />

            <Button
              type="submit"
              variant="primary"
              size="medium"
              fullWidth
              disabled={isLoading}
            >
              {isLoading ? "Проверка..." : "Продолжить"}
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default AdminLogin;
