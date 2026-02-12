import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import AttendanceScanner from "./components/AttendanceScanner";
import AdminDashboard from "./components/AdminDashboard";
import EmployeeRegistration from "./components/EmployeeRegistration";

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
        {/* Navigation */}
        <nav className="bg-white shadow-sm border-b px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-indigo-600">SmartAttend AI</h1>
          <div className="space-x-4">
            <Link
              Component={Link}
              to="/"
              className="hover:text-indigo-600 font-medium"
            >
              Scanner
            </Link>
            <Link
              Component={Link}
              to="/admin"
              className="hover:text-indigo-600 font-medium"
            >
              Dashboard
            </Link>
          </div>
        </nav>

        <main className="container mx-auto p-6">
          <Routes>
            <Route path="/" element={<AttendanceScanner />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/register" element={<EmployeeRegistration />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
