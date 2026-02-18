import React, { useRef, useState, useEffect } from "react";
import * as faceapi from "face-api.js";
import { Camera, RefreshCw, CheckCircle, AlertCircle } from "lucide-react";

const AttendanceScanner = () => {
  const videoRef = useRef(null);
  const [status, setStatus] = useState("Initializing...");
  const [loading, setLoading] = useState(false);
  const [stream, setStream] = useState(null);
  const [matcher, setMatcher] = useState(null); // Face comparison logic load korar jonno

  const BASE_URL = "http://localhost:5000";

  // 1. Models load kora ebong Employee data niye FaceMatcher ready kora
  useEffect(() => {
    const loadResources = async () => {
      try {
        setStatus("Loading AI Models...");
        const MODEL_URL = "/models";
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);

        setStatus("Syncing Employee Data...");
        const res = await fetch(`${BASE_URL}/api/employees`);
        const employees = await res.json();

        // Database er descriptor gulo ke face-api format e niye asha
        const labeledDescriptors = employees
          .filter(emp => emp.descriptors && emp.descriptors.length > 0)
          .map(emp => {
            const descriptors = emp.descriptors.map(d => new Float32Array(d));
            return new faceapi.LabeledFaceDescriptors(emp.employeeId, descriptors);
          });

        if (labeledDescriptors.length > 0) {
          const faceMatcher = new faceapi.FaceMatcher(labeledDescriptors, 0.6);
          setMatcher(faceMatcher);
          setStatus("Ready to Scan");
        } else {
          setStatus("⚠️ No registered employees found.");
        }

        startVideo();
      } catch (err) {
        console.error(err);
        setStatus("❌ Setup Error. Check models/API.");
      }
    };

    loadResources();

    return () => {
      if (stream) stream.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const startVideo = async () => {
    try {
      const userStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = userStream;
        setStream(userStream);
      }
    } catch (err) {
      setStatus("❌ Camera access denied.");
    }
  };

  // 2. Face Scanning Logic
  const handleScan = async () => {
    if (!matcher || !videoRef.current || loading) return;

    setLoading(true);
    setStatus("Scanning Face...");

    try {
      // Camera frame theke face detect kora
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        setStatus("❌ No face detected. Try again.");
        setLoading(false);
        return;
      }

      // Matcher diye check kora kar sathe milche
      const bestMatch = matcher.findBestMatch(detection.descriptor);
      
      if (bestMatch.label === "unknown") {
        setStatus("❌ Face not recognized!");
      } else {
        setStatus(`Matching: ${bestMatch.label}...`);
        
        // 3. Backend-e Attendance Mark kora
        const response = await fetch(`${BASE_URL}/api/attendance/auto-mark`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            employeeId: bestMatch.label,
            confidence: 1 - bestMatch.distance,
            camera: "Main-Gate-Webcam",
          }),
        });

        const data = await response.json();
        if (response.ok) {
          setStatus(`✅ Success! ${data.type} for ${data.name}`);
        } else {
          setStatus(`⚠️ ${data.message || "Error"}`);
        }
      }
    } catch (err) {
      console.error(err);
      setStatus("❌ Scanning failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-gray-100">
      <div className="p-8 text-center">
        <h2 className="text-2xl font-black text-gray-800 mb-1">Employee Scan</h2>
        <p className="text-gray-400 text-sm mb-6 uppercase tracking-widest font-bold">Face Recognition System</p>

        {/* Video Screen */}
        <div className="relative bg-slate-900 rounded-3xl aspect-square mb-6 overflow-hidden border-8 border-slate-50 shadow-inner">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover scale-x-[-1]"
          />
          
          {/* Scanning Animation Overlay */}
          <div className="absolute inset-0 border-2 border-indigo-500/30 m-12 rounded-full animate-pulse"></div>
          {loading && (
            <div className="absolute inset-0 bg-indigo-600/40 backdrop-blur-sm flex flex-col items-center justify-center text-white">
              <RefreshCw className="animate-spin mb-2" size={40} />
              <span className="font-bold">Analyzing...</span>
            </div>
          )}
        </div>

        {/* Status Box */}
        <div className={`p-4 rounded-2xl mb-6 flex items-center justify-center gap-2 font-bold transition-all ${
          status.includes("✅") ? "bg-emerald-50 text-emerald-600" : 
          status.includes("❌") ? "bg-red-50 text-red-600" : "bg-indigo-50 text-indigo-600"
        }`}>
          {status.includes("✅") ? <CheckCircle size={20}/> : status.includes("❌") ? <AlertCircle size={20}/> : <RefreshCw size={20} className="animate-spin-slow"/>}
          {status}
        </div>

        <button
          onClick={handleScan}
          disabled={loading || !stream || !matcher}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-indigo-100 disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none active:scale-95 flex items-center justify-center gap-3"
        >
          <Camera size={24} />
          SCAN MY FACE
        </button>
      </div>
    </div>
  );
};

export default AttendanceScanner;