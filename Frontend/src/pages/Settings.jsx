import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.svg";
import mainIcon from "../assets/main.svg";
import storageIcon from "../assets/repository.svg";
import settingIcon from "../assets/Settings.svg";
import "./Settings.css";

function Settings() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <main className="settings-page">
      <header className="settings-header">
        <Link to="/admin-home">
          <img src={logo} alt="Перспектива" className="settings-logo" />
        </Link>
      </header>

      <section className="settings-content">
        <div className="settings-heading">
          <h1>НАСТРОЙКИ</h1>
        </div>

        <div className="settings-card">
          <h2>УПРАВЛЕНИЕ СИСТЕМОЙ</h2>

          <Link to="/admin-masters" className="settings-item">
            <strong>Управление мастерами</strong>
            <span className="settings-arrow">›</span>
          </Link>
        </div>

        <div className="settings-card">
          <h2>БЕЗОПАСНОСТЬ</h2>

          <Link to="/change-password" className="settings-item">
            <strong>Сменить пароль</strong>
            <span className="settings-arrow">›</span>
          </Link>
        </div>

        <div className="settings-actions">
          <button
            type="button"
            className="settings-logout"
            onClick={handleLogout}
          >
            Выйти из аккаунта
          </button>

          <button type="button" className="settings-delete">
            Удалить аккаунт
          </button>
        </div>
      </section>

      <nav className="settings-bottom-nav">
        <Link to="/admin-home">
          <img src={mainIcon} alt="" />
          Главная
        </Link>

        <Link to="/admin-storage">
          <img src={storageIcon} alt="" />
          Склад
        </Link>

        <Link className="selected" to="/settings">
          <img src={settingIcon} alt="" />
          Настройки
        </Link>
      </nav>
    </main>
  );
}

export default Settings;