import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";

import RoleSelect from "./pages/RoleSelect";
import RegisterUser from "./pages/RegisterUser";
import RegisterMaster from "./pages/RegisterMaster";
import UserHome from "./pages/UserHome";
import MasterHome from "./pages/MasterHome";
import CreateRequest from "./pages/CreateRequest";
import RequestCardUser from "./pages/RequestCardUser";
import RequestCardMaster from "./pages/RequestCardMaster";
import MyRequests from "./pages/MyRequests";
import Profile from "./pages/Profile";

function AppContent() {
  const location = useLocation();
  const isMyRequests = location.pathname === "/my-requests";

  return (
    <>
      {!isMyRequests && (
        <nav
          style={{
            padding: "10px",
            background: "#6E5BFA",
            marginBottom: "20px",
          }}
        >
          <Link to="/" style={{ color: "white", marginRight: "10px" }}>
            Роль
          </Link>
          <Link
            to="/register-user"
            style={{ color: "white", marginRight: "10px" }}
          >
            Рег. юзер
          </Link>
          <Link
            to="/register-master"
            style={{ color: "white", marginRight: "10px" }}
          >
            Рег. мастер
          </Link>
          <Link to="/user-home" style={{ color: "white", marginRight: "10px" }}>
            Главная юзер
          </Link>
          <Link
            to="/master-home"
            style={{ color: "white", marginRight: "10px" }}
          >
            Главная мастер
          </Link>
          <Link
            to="/create-request"
            style={{ color: "white", marginRight: "10px" }}
          >
            Создать заявку
          </Link>
          <Link
            to="/my-requests"
            style={{ color: "white", marginRight: "10px" }}
          >
            Мои заявки
          </Link>
          <Link to="/profile" style={{ color: "white" }}>
            Профиль
          </Link>
        </nav>
      )}

      <div style={{ padding: isMyRequests ? "0" : "20px" }}>
        <Routes>
          <Route path="/" element={<RoleSelect />} />
          <Route path="/register-user" element={<RegisterUser />} />
          <Route path="/register-master" element={<RegisterMaster />} />
          <Route path="/user-home" element={<UserHome />} />
          <Route path="/master-home" element={<MasterHome />} />
          <Route path="/create-request" element={<CreateRequest />} />
          <Route path="/request-user/:id" element={<RequestCardUser />} />
          <Route path="/request-master/:id" element={<RequestCardMaster />} />
          <Route path="/my-requests" element={<MyRequests />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
