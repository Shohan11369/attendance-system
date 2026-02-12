import React, { useRef, useState, useEffect } from "react";

const AttendanceScanner = () => {
  const videoRef = useRef(null);
  const [status, setStatus] = useState("Initializing Camera...");
  const [loading, setLoading] = useState(false);
  const [stream, setStream] = useState(null);

  // ক্যামেরা চালু করার জন্য useEffect
  useEffect(() => {
    async function startVideo() {
      try {
        const userStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720 },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = userStream;
          videoRef.current.play();
          setStream(userStream);
          setStatus("Ready to Scan");
        }
      } catch (err) {
        console.error("Camera error:", err);
        setStatus("❌ Camera access denied or not found");
      }
    }
    startVideo();

    // কম্পোনেন্ট বন্ধ হয়ে গেলে ক্যামেরা অফ করে দেওয়া
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleScan = async () => {
    if (!stream) return;

    setLoading(true);
    setStatus("Analyzing face...");

    try {
      // এখানে ভবিষ্যতে face-api.js এর লজিক বসবে
      const response = await fetch(
        "http://localhost:5000/api/attendance/auto-mark",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            employeeId: "EMP123", // ডেমো আইডি
            confidence: 0.98,
            camera: "Webcam-Front",
          }),
        },
      );

      const data = await response.json();
      if (data.success) {
        setStatus(`✅ Success! ${data.type} for ${data.name}`);
      } else {
        setStatus(`⚠️ ${data.message || "Failed"}`);
      }
    } catch (err) {
      setStatus("❌ Server Error. Is backend running?");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold mb-2">Employee Login</h2>
        <p className="text-gray-500 mb-6">Align your face with the camera</p>

        {/* ভিডিও স্ক্রিন */}
        <div className="relative bg-black rounded-xl aspect-video mb-6 overflow-hidden border-4 border-indigo-100 shadow-inner">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover scale-x-[-1]" // Mirror effect
          />
          {/* স্ক্যানিং ওভারলে লাইন */}
          <div className="absolute inset-0 border-2 border-dashed border-white/30 m-8 rounded-full pointer-events-none animate-pulse"></div>
          {loading && (
            <div className="absolute inset-0 bg-indigo-600/20 flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>

        <div
          className={`p-3 rounded-lg mb-6 font-medium transition-all ${
            status.includes("✅")
              ? "bg-green-50 text-green-700"
              : status.includes("❌")
                ? "bg-red-50 text-red-700"
                : "bg-gray-50 text-gray-700"
          }`}
        >
          {status}
        </div>

        <button
          onClick={handleScan}
          disabled={loading || !stream}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-indigo-200 disabled:bg-gray-300 disabled:shadow-none"
        >
          {loading ? "Processing..." : "Scan My Face"}
        </button>
      </div>
    </div>
  );
};

export default AttendanceScanner;
