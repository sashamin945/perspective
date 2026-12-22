import { Link } from "react-router-dom";
import adminIcon from "../assets/admin.svg";
import masterIcon from "../assets/master.svg";
import "./MobilePages.css";

function RoleSelect() {
  const selectRole = (role) => {
    localStorage.setItem("selectedRole", role);
  };

  return (
    <main className="mobile-page role-page">
      <section className="role-card">
        <h1>Кто вы?</h1>

        <div className="role-actions">
          <Link
            className="role-option"
            to="/admin-login"
            onClick={() => selectRole("admin")}
          >
            <img src={adminIcon} alt="" />
            <span>Я админ</span>
            <span className="role-arrow">›</span>
          </Link>

          <Link
            className="role-option"
            to="/master-login"
            onClick={() => selectRole("master")}
          >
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