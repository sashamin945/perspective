import { Link } from "react-router-dom";
import "./MobilePages.css";

function RoleSelect() {
  return (
    <main className="mobile-page role-page">
      <div className="role-mark">П</div>
      <p className="eyebrow">ПЕРСПЕКТИВА</p>
      <h1>Добро пожаловать</h1>
      <p className="muted">Выберите роль для входа в приложение</p>
      <div className="role-actions">
        <Link className="primary-action" to="/admin-home">Я администратор</Link>
        <Link className="secondary-action" to="/master-home">Я мастер</Link>
      </div>
    </main>
  );
}
export default RoleSelect;
