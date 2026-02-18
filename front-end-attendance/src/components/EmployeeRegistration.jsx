import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { useNavigate } from "react-router-dom";
import {
  User,
  Phone,
  CreditCard,
  Camera,
  Loader2,
  CheckCircle,
  XCircle,
  LayoutDashboard,
} from "lucide-react";

function EmployeeRegistration() {
  const navigate = useNavigate();

  // ✅ form states
  const [name, setName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [mobile, setMobile] = useState("");

  // ✅ UI states
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [toast, setToast] = useState({ show: false, type: "", message: "" });

  // ✅ camera refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // ✅ input refs (enter to next)
  const empIdRef = useRef(null);
  const mobileRef = useRef(null);

  const BASE_URL = "http://localhost:5000";

  const showAutoToast = (type, message) => {
    setToast({ show: true, type, message });
    setTimeout(() => setToast({ show: false, type: "", message: "" }), 3000);
  };

  const handleKeyDown = (e, nextRef) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (nextRef?.current) nextRef.current.focus();
    }
  };

  // ✅ Load face-api models + start camera
  useEffect(() => {
    const loadModelsAndStartCamera = async () => {
      try {
        const MODEL_URL = "/models";

        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);

        setModelsLoaded(true);

        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Setup error:", err);
        showAutoToast("error", "Camera/Models error! Check /models and permissions.");
      }
    };

    loadModelsAndStartCamera();

    // ✅ cleanup camera
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const captureImageFromVideo = () => {
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL("image/jpeg");
  };

  const handleRegister = async () => {
    // ✅ validation
    if (!name || !employeeId) {
      return showAutoToast("error", "Please provide Name and Employee ID.");
    }
    if (!videoRef.current) {
      return showAutoToast("error", "Camera not ready!");
    }

    setIsRegistering(true);

    try {
      // ✅ detect face
      const detection = await faceapi
        .detectSingleFace(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions({
            inputSize: 512,
            scoreThreshold: 0.85,
          })
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        setIsRegistering(false);
        return showAutoToast("error", "Face not detected! Look at the camera clearly.");
      }

      if (detection.detection.score < 0.9) {
        setIsRegistering(false);
        return showAutoToast(
          "error",
          "Clear face not detected. Remove hand/hair and try again."
        );
      }

      const image = captureImageFromVideo();
      const faceEncoding = Array.from(detection.descriptor);

      // ✅ POST to backend
      const res = await fetch(`${BASE_URL}/api/employees`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          employeeId: employeeId.toUpperCase(),
          mobile,
          faceEncoding,
          image,
        }),
      });

      const data = await res.json().catch(() => ({}));

      setIsRegistering(false);

      if (res.ok && (data.success ?? true)) {
        showAutoToast("success", "Employee registered successfully!");
        setName("");
        setEmployeeId("");
        setMobile("");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        showAutoToast("error", data.message || "Registration failed.");
      }
    } catch (err) {
      console.error(err);
      setIsRegistering(false);
      showAutoToast("error", "Server Error! Check backend.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-100 p-4 md:p-6 py-8 md:py-12 relative overflow-x-hidden">
      {/* ✅ Toast */}
      {toast.show && (
        <div
          className={`fixed top-5 md:top-10 left-1/2 -translate-x-1/2 z-[100] px-4 md:px-8 py-3 md:py-4 rounded-xl md:rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce transition-all w-[90%] md:w-auto justify-center ${
            toast.type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"
          }`}
        >
          {toast.type === "success" ? <CheckCircle size={20} /> : <XCircle size={20} />}
          <span className="font-bold uppercase tracking-wider text-xs md:text-sm text-center">
            {toast.message}
          </span>
        </div>
      )}

      {/* ✅ Main Container */}
      <div className="bg-white/90 backdrop-blur-md p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] shadow-2xl max-w-2xl w-full border border-white relative overflow-hidden mt-10 md:mt-0">
        {/* ✅ Navigation */}
        <div className="flex justify-between items-center mb-6 md:mb-8 gap-2">
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="flex items-center gap-1 md:gap-2 text-[10px] md:text-xs font-black text-indigo-600 border-2 border-indigo-100 px-3 md:px-4 py-2 rounded-xl md:rounded-2xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
          >
            <LayoutDashboard size={16} />{" "}
            <span className="hidden sm:inline">ADMIN</span> DASHBOARD
          </button>
        </div>

        {/* ✅ Success Overlay */}
        {showSuccess && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/95 transition-all p-6 text-center">
            <div className="bg-green-100 p-4 md:p-6 rounded-full mb-4">
              <CheckCircle size={80} className="text-green-500" />
            </div>
            <h3 className="text-2xl md:text-3xl font-black text-gray-800">SUCCESS!</h3>
            <p className="text-sm md:text-base text-gray-500 font-bold mt-2">
              Employee registered successfully.
            </p>
            <button
              onClick={() => setShowSuccess(false)}
              className="mt-6 px-8 py-3 bg-indigo-600 text-white rounded-full font-bold shadow-lg text-sm md:text-base"
            >
              REGISTER ANOTHER
            </button>
          </div>
        )}

        {/* ✅ Title */}
        <div className="text-center mb-8 md:mb-10">
          <div className="inline-flex p-3 md:p-4 rounded-2xl md:rounded-3xl bg-indigo-600 text-white mb-4 shadow-xl shadow-indigo-200">
            <User size={28} />
          </div>
          <h2 className="text-2xl md:text-4xl font-black text-gray-800 tracking-tight">
            Employee Registration
          </h2>
        </div>

        {/* ✅ Form */}
        <div className="space-y-4 md:space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-black uppercase tracking-wider mb-1 md:mb-2 ml-2">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-3.5 md:left-5 md:top-4 text-indigo-400 size-5 md:size-6" />
              <input
                type="text"
                placeholder="Enter full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, empIdRef)}
                autoFocus
                className="w-full pl-12 md:pl-14 pr-4 md:pr-6 py-3 md:py-4 bg-gray-50 border-2 border-transparent rounded-2xl md:rounded-[1.5rem] focus:border-indigo-500 focus:bg-white outline-none transition-all font-normal text-base md:text-lg"
              />
            </div>
          </div>

          {/* Employee ID + Mobile */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div>
              <label className="block text-sm font-semibold text-black uppercase tracking-wider mb-1 md:mb-2 ml-2">
                Employee ID
              </label>
              <div className="relative">
                <CreditCard className="absolute left-4 top-3.5 md:left-5 md:top-4 text-indigo-400 size-5 md:size-6" />
                <input
                  ref={empIdRef}
                  type="text"
                  placeholder="EMP-001"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, mobileRef)}
                  className="w-full pl-12 md:pl-14 pr-4 md:pr-6 py-3 md:py-4 bg-gray-50 border-2 border-transparent rounded-2xl md:rounded-[1.5rem] focus:border-indigo-500 focus:bg-white outline-none transition-all font-normal text-base md:text-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-black uppercase tracking-wider mb-1 md:mb-2 ml-2">
                Mobile (optional)
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-3.5 md:left-5 md:top-4 text-indigo-400 size-5 md:size-6" />
                <input
                  ref={mobileRef}
                  type="text"
                  placeholder="017XXXXXXXX"
                  value={mobile}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (/^\d*$/.test(v)) setMobile(v);
                  }}
                  className="w-full pl-12 md:pl-14 pr-4 md:pr-6 py-3 md:py-4 bg-gray-50 border-2 border-transparent rounded-2xl md:rounded-[1.5rem] focus:border-indigo-500 focus:bg-white outline-none transition-all font-normal text-base md:text-lg"
                />
              </div>
            </div>
          </div>

          {/* ✅ Camera */}
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-3xl md:rounded-[2.5rem] border-4 md:border-8 border-white bg-black aspect-video shadow-xl max-w-sm md:max-w-md mx-auto">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover scale-x-[-1]"
              />
              <div className="absolute inset-x-0 top-0 h-1 bg-indigo-500 animate-[scan_3s_linear_infinite]"></div>
            </div>

            <p className="text-center text-xs md:text-sm text-gray-500 font-semibold">
              {modelsLoaded ? "Camera Ready ✅" : "Loading Face Models..."}
            </p>
          </div>

          {/* ✅ Submit */}
          <button
            onClick={handleRegister}
            disabled={!modelsLoaded || isRegistering}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 md:py-5 rounded-[1.5rem] md:rounded-[2rem] transition-all flex items-center justify-center gap-2 md:gap-4 text-lg md:text-xl tracking-widest disabled:opacity-50"
          >
            {isRegistering ? (
              <Loader2 className="animate-spin" size={24} />
            ) : (
              <Camera size={24} />
            )}
            {isRegistering ? "ENROLLING..." : "CONFIRM REGISTRATION"}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }
      `}</style>
    </div>
  );
}

export default EmployeeRegistration;
