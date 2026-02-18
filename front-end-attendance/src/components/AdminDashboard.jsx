import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
  LabelList,
} from "recharts";
import { Card, Typography, Box, Grid } from "@mui/material";
import { BarChart3, Users, Clock } from "lucide-react";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

function AdminDashboard() {
  const [stats, setStats] = useState({ totalLogs: 0, uniquePresent: 0 });
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const BASE_URL = "http://localhost:5000";

  const fetchAll = async () => {
    try {
      setLoading(true);

      const [statsRes, logsRes] = await Promise.all([
        fetch(`${BASE_URL}/api/attendance/stats?t=${Date.now()}`),
        fetch(`${BASE_URL}/api/attendance/logs?t=${Date.now()}`),
      ]);

      const statsData = await statsRes.json();
      const logsData = await logsRes.json();

      setStats({
        totalLogs: Number(statsData?.totalLogs ?? 0),
        uniquePresent: Number(statsData?.uniquePresent ?? 0),
      });

      setLogs(Array.isArray(logsData) ? logsData : logsData?.logs || []);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    const run = async () => {
      if (!mounted) return;
      await fetchAll();
    };
    run();

    const interval = setInterval(() => {
      if (!mounted) return;
      fetchAll();
    }, 10000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Chart data: IN vs OUT
  const chartData = useMemo(() => {
    const inCount = logs.filter((l) => l?.type === "IN").length;
    const outCount = logs.filter((l) => l?.type === "OUT").length;
    return [
      { name: "IN", count: inCount },
      { name: "OUT", count: outCount },
    ];
  }, [logs]);

  return (
    <div className="w-full">
      {/* ✅ Header (same vibe) */}
      <div className="bg-white border-b p-4 md:p-8 flex flex-col md:flex-row items-center justify-between shadow-sm sticky top-0 z-10 gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="bg-indigo-600 p-2 rounded-lg text-white shrink-0">
            <BarChart3 size={24} />
          </div>

          <Typography
            variant="h5"
            className="font-black text-gray-800 uppercase tracking-tight text-lg md:text-2xl"
          >
            Employee Attendance{" "}
            <span className="hidden sm:inline">(অ্যাটেনডেন্স)</span>
          </Typography>
        </div>

        <div className="bg-indigo-50 text-indigo-700 px-4 md:px-6 py-2 rounded-2xl font-bold flex items-center gap-3 border border-indigo-100 w-full md:w-auto justify-center md:justify-start">
          <Users size={24} className="md:w-[30px]" />
          <div className="flex flex-col">
            <span className="text-[10px] md:text-xs text-indigo-500 uppercase tracking-widest">
              Employees Present
            </span>
            <div className="text-xl md:text-2xl text-indigo-900 font-black leading-none">
              {stats.uniquePresent}
            </div>
          </div>
        </div>
      </div>

      {/* ✅ Body */}
      <div className="p-4 md:p-8 space-y-4 md:space-y-8">
        {/* ✅ Top Stats Cards */}
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Card className="p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-slate-100 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400 uppercase tracking-wider font-bold">
                    Total Scans Today
                  </p>
                  <p className="text-4xl font-black text-indigo-600">
                    {stats.totalLogs}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Auto refresh every 10s
                  </p>
                </div>
                <div className="bg-indigo-50 text-indigo-700 p-3 rounded-2xl">
                  <Clock size={26} />
                </div>
              </div>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card className="p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-slate-100 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400 uppercase tracking-wider font-bold">
                    Employees Present
                  </p>
                  <p className="text-4xl font-black text-emerald-600">
                    {stats.uniquePresent}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Unique employees today
                  </p>
                </div>
                <div className="bg-emerald-50 text-emerald-700 p-3 rounded-2xl">
                  <Users size={26} />
                </div>
              </div>
            </Card>
          </Grid>
        </Grid>

        {/* ✅ Chart */}
        <Card className="rounded-[1.5rem] md:rounded-[2.5rem] p-4 md:p-8 shadow-xl border-none bg-white">
          <div className="flex items-center justify-between mb-3 md:mb-6">
            <Typography className="font-black text-slate-800 text-base md:text-xl">
              IN vs OUT Summary
            </Typography>
            <span className="text-xs text-slate-400">
              {loading ? "Loading..." : "Live"}
            </span>
          </div>

          <Box className="h-[300px] md:h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 30, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#4b5563", fontWeight: "bold", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#94a3b8", fontWeight: "bold", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#f8fafc" }}
                  contentStyle={{
                    borderRadius: "15px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                  }}
                />
                <Bar
                  dataKey="count"
                  radius={[10, 10, 0, 0]}
                  barSize={window.innerWidth < 768 ? 60 : 110}
                >
                  <LabelList
                    dataKey="count"
                    position="top"
                    style={{
                      fill: "#4b5563",
                      fontWeight: "bold",
                      fontSize: 12,
                    }}
                  />
                  {chartData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Card>

        {/* ✅ Logs Table */}
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-4 md:px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-black text-lg text-slate-800">
              Recent Attendance Logs
            </h3>
            <span className="text-xs text-slate-400">
              Showing {logs.length} logs
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-600 text-sm uppercase">
                <tr>
                  <th className="px-4 md:px-6 py-3">Employee</th>
                  <th className="px-4 md:px-6 py-3">Type</th>
                  <th className="px-4 md:px-6 py-3">Time</th>
                  <th className="px-4 md:px-6 py-3">Confidence</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => {
                  const isIn = log?.type === "IN";
                  const name = log?.employee?.name || "Unknown";
                  const time = log?.at
                    ? new Date(log.at).toLocaleTimeString()
                    : "—";
                  const conf =
                    typeof log?.confidence === "number"
                      ? `${(log.confidence * 100).toFixed(1)}%`
                      : "—";

                  return (
                    <tr key={log?._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 md:px-6 py-4 font-medium">{name}</td>
                      <td className="px-4 md:px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded text-xs font-bold ${
                            isIn
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {log?.type || "—"}
                        </span>
                      </td>
                      <td className="px-4 md:px-6 py-4 text-slate-500 text-sm">
                        {time}
                      </td>
                      <td className="px-4 md:px-6 py-4 text-sm font-mono">
                        {conf}
                      </td>
                    </tr>
                  );
                })}

                {logs.length === 0 && !loading && (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-slate-400">
                      No logs found.
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-slate-400">
                      Loading...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
