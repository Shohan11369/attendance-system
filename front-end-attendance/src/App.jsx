import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import AttendanceScanner from "./components/AttendanceScanner";
import EmployeeRegistration from "./components/EmployeeRegistration";
import AdminDashboard from "./components/AdminDashboard";
import ProtectedAdmin from "./components/ProtectedAdmin";

import AdminLogin from "./pages/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";

function App() {
  return (
    <Router>
      <Routes>
        {/* 🔓 Public */}
        <Route path="/" element={<AttendanceScanner />} />

        {/* 🔐 Admin Login */}
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* 🔐 Admin Area (Layout + Protected) */}
        <Route
          path="/admin"
          element={
            <ProtectedAdmin>
              <AdminLayout />
            </ProtectedAdmin>
          }
        >
          {/* /admin */}
          <Route index element={<AdminDashboard />} />

          {/* /admin/dashboard */}
          <Route path="dashboard" element={<AdminDashboard />} />

          {/* /admin/register */}
          <Route path="register" element={<EmployeeRegistration />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
