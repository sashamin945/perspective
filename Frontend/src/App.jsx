import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import RoleSelect from "./pages/RoleSelect";
import AdminHome from "./pages/AdminHome";
import AdminRequests from "./pages/AdminRequests";
import MasterHome from "./pages/MasterHome";
import MasterRequests from "./pages/MasterRequests";
import CreateRequest from "./pages/CreateRequest";
import RequestCardMaster from "./pages/RequestCardMaster";
import AdminLogin from "./pages/AdminLogin";
import MasterLogin from "./pages/MasterLogin";
import SetPassword from "./pages/SetPassword";
import RepositoryAdmin from "./pages/RepositoryAdmin";
import RepositoryMaster from "./pages/RepositoryMaster";
import AddRepositoryItem from "./pages/AddRepositoryItem";
import Settings from "./pages/Settings";
import IssueRepositoryItem from "./pages/IssueRepositoryItem";
import ReturnRepositoryItem from "./pages/ReturnRepositoryItem";
import AdminMasters from "./pages/AdminMasters";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RoleSelect />} />

        <Route path="/admin-home" element={<AdminHome />} />
        <Route path="/admin-storage" element={<RepositoryAdmin />} />
        <Route path="/admin-requests" element={<AdminRequests />} />
        <Route path="/admin-storage/add" element={<AddRepositoryItem />} />
        <Route path="/admin-masters" element={<AdminMasters />} />

        <Route path="/master-home" element={<MasterHome />} />
        <Route path="/master-requests" element={<MasterRequests />} />
        <Route path="/master-storage" element={<RepositoryMaster />} />
        <Route path="/master-storage/issue" element={<IssueRepositoryItem />} />
        <Route path="/master-storage/return" element={<ReturnRepositoryItem />} />

        <Route path="/create-request" element={<CreateRequest />} />
        <Route path="/request-master/:id" element={<RequestCardMaster />} />

        <Route path="/settings" element={<Settings />} />

        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/master-login" element={<MasterLogin />} />

        <Route path="/set-password/:role" element={<SetPassword />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;