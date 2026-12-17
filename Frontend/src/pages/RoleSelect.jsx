import { Link } from "react-router-dom";
import adminIcon from "../assets/admin.svg";
import masterIcon from "../assets/master.svg";
import "./MobilePages.css";

function RoleSelect() {
  return (
    <main className="mobile-page role-page">
      <section className="role-card">
        <h1>Кто вы?</h1>

        <div className="role-actions">
          <Link className="role-option" to="/admin-login">
            <img src={adminIcon} alt="" />
            <span>Я админ</span>
            <span className="role-arrow">›</span>
          </Link>

          <Link className="role-option" to="/master-login">
            <img src={masterIcon} alt="" />
            <span>Я мастер</span>
            <span className="role-arrow">›</span>
          </Link>
        </div>
      </section>
    </main>
  );
}

export default RoleSelect;
