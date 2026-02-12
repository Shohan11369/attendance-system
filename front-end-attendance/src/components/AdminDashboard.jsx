import React, { useEffect, useState } from "react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalLogs: 0, uniquePresent: 0 });
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    // Fetch Stats
    fetch("http://localhost:5000/api/attendance/stats")
      .then(res => res.json())
      .then(data => setStats(data));

    // Fetch Logs
    fetch("http://localhost:5000/api/attendance/logs")
      .then(res => res.json())
      .then(data => setLogs(data));
  }, []);

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Total Scans Today</p>
          <p className="text-4xl font-black text-indigo-600">{stats.totalLogs}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Employees Present</p>
          <p className="text-4xl font-black text-green-600">{stats.uniquePresent}</p>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-bold text-lg">Recent Attendance Logs</h3>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-sm uppercase">
            <tr>
              <th className="px-6 py-3">Employee</th>
              <th className="px-6 py-3">Type</th>
              <th className="px-6 py-3">Time</th>
              <th className="px-6 py-3">Confidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {logs.map((log) => (
              <tr key={log._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium">{log.employee?.name || "Unknown"}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${log.type === 'IN' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {log.type}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-500 text-sm">
                  {new Date(log.at).toLocaleTimeString()}
                </td>
                <td className="px-6 py-4 text-sm font-mono">
                  {(log.confidence * 100).toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;