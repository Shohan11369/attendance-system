import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    // ✅ validation
    if (!adminId.trim() || !password.trim()) {
      alert("Admin ID + Password দিন");
      return;
    }

    // ✅ demo login (later backend verify বসাবে)
    localStorage.setItem("adminAuth", "true");

    // ✅ login success -> admin layout
    navigate("/admin/dashboard", { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white border border-gray-100 rounded-2xl shadow-sm p-8">
        <h2 className="text-2xl font-black text-indigo-600 text-center">
          Admin Login
        </h2>
        <p className="text-center text-gray-500 text-sm mt-1">
          Enter ID & Password to access admin panel
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <input
            value={adminId}
            onChange={(e) => setAdminId(e.target.value)}
            type="text"
            placeholder="Admin ID"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />

          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />

          <button className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
