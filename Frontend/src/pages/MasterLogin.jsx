import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.svg";
import Button from "../components/Button";
import Input from "../components/Input";
import { verifyTemporaryCredentials } from "../api/requests";
import "./MasterLogin.css";

function MasterLogin() {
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

      await verifyTemporaryCredentials(login.trim(), password, "master");

      navigate("/set-password/master");
    } catch (error) {
      setErrors({
        login: error.message || "Не удалось проверить данные",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="master-login-page">
      <header className="master-login-header">
        <Link to="/" className="master-login-logo">
          <img src={logo} alt="Перспектива" />
        </Link>
      </header>

      <section className="master-login-content">
        <Link to="/" className="master-login-back">
          ‹
        </Link>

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

export default MasterLogin;
