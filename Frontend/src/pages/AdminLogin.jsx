import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.svg";
import Button from "../components/Button";
import Input from "../components/Input";
import { loginUser, verifyTemporaryCredentials } from "../api/requests";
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

      try {
        const data = await loginUser(login.trim(), password);

        if (data.user?.role !== "admin") {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          throw new Error("Этот аккаунт не является аккаунтом администратора");
        }

        navigate("/admin-home");
        return;
      } catch (loginError) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        if (
          loginError.message ===
          "Этот аккаунт не является аккаунтом администратора"
        ) {
          throw loginError;
        }

        try {
          await verifyTemporaryCredentials(
            login.trim(),
            password,
            "admin"
          );

          navigate("/set-password/admin");
          return;
        } catch (temporaryError) {
          throw new Error(
            temporaryError.message || loginError.message
          );
        }
      }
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
              label="Пароль"
              type="password"
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({
                  ...prev,
                  password: "",
                  login: "",
                }));
              }}
              error={!!errors.password || !!errors.login}
              helperText={errors.password || errors.login}
              autoComplete="current-password"
            />

            <Button
              type="submit"
              variant="primary"
              size="medium"
              fullWidth
              disabled={isLoading}
            >
              {isLoading ? "Проверка..." : "Войти"}
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}
export default AdminLogin;
