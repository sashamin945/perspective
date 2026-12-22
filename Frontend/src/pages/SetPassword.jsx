import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import logo from "../assets/logo.svg";
import Button from "../components/Button";
import Input from "../components/Input";
import { setPermanentPassword } from "../api/requests";
import "./SetPassword.css";

function SetPassword() {
  const { role } = useParams();
  const navigate = useNavigate();

  const isAdmin = role === "admin";
  const loginPath = isAdmin ? "/admin-login" : "/master-login";

  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!password) {
      newErrors.password = "Придумайте пароль";
    } else if (password.length < 8) {
      newErrors.password = "Пароль должен содержать не менее 8 символов";
    }

    if (!repeatPassword) {
      newErrors.repeatPassword = "Повторите пароль";
    } else if (password !== repeatPassword) {
      newErrors.repeatPassword = "Пароли не совпадают";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    try {
      setIsLoading(true);

      const data = await setPermanentPassword(password, repeatPassword);

      navigate(data.user?.role === "admin" ? "/admin-home" : "/master-home");
    } catch (error) {
      setErrors({
        password: error.message || "Не удалось сохранить пароль",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="set-password-page">
      <header className="set-password-header">
        <Link to="/" className="set-password-logo">
          <img src={logo} alt="Перспектива" />
        </Link>
      </header>

      <section className="set-password-content">
        <Link to={loginPath} className="set-password-back">
          ‹
        </Link>

        <div className="set-password-card">
          <h1>
            Придумайте
            <br />
            пароль
          </h1>

          <form className="set-password-form" onSubmit={handleSubmit}>
            <div className="set-password-fields">
              <Input
                id="new-password"
                label="Пароль"
                type="password"
                placeholder="Введите пароль"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((prev) => ({
                    ...prev,
                    password: "",
                  }));
                }}
                error={!!errors.password}
                helperText={errors.password}
                autoComplete="new-password"
              />

              <Input
                id="repeat-password"
                label="Повторите пароль"
                type="password"
                placeholder="Повторите пароль"
                value={repeatPassword}
                onChange={(e) => {
                  setRepeatPassword(e.target.value);
                  setErrors((prev) => ({
                    ...prev,
                    repeatPassword: "",
                  }));
                }}
                error={!!errors.repeatPassword}
                helperText={errors.repeatPassword}
                autoComplete="new-password"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="medium"
              fullWidth
              disabled={isLoading}
            >
              {isLoading ? "Сохранение..." : "Сохранить пароль"}
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default SetPassword;