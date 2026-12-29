import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import toast from "react-hot-toast";
import { setAdminAuth, setStoredAdmin } from "../utils/authToken";
import { ArrowLeft, User, Lock, Eye, EyeOff, ShieldCheck, Loader2 } from "lucide-react";

function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username?.trim()) {
      toast.error("Enter admin username");
      return;
    }
    if (!password) {
      toast.error("Enter password");
      return;
    }

    if (loading) return;
    setLoading(true);
    try {
      const response = await api.post("/api/auth/login", { username, password });

      if (response.data?.success && response.data?.token) {
        toast.success("Login successful. Welcome back!");
        setAdminAuth(response.data.token);
        setStoredAdmin({ role: "admin" });
        navigate("/admin");
        return;
      }

      toast.error(response.data?.message || "Invalid credentials");
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data?.details ||
        "Invalid credentials";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1220] text-white flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-x-hidden font-sans">
      <div className="absolute top-0 left-1/3 w-[440px] h-[440px] bg-[#22C55E] opacity-[0.05] rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md mb-4 flex items-center justify-between relative z-10">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 text-[#94A3B8] hover:text-white transition-colors duration-200 bg-[#131C2E] border border-[#202B45] py-2 px-3.5 rounded-xl text-xs sm:text-sm font-medium cursor-pointer"
        >
          <ArrowLeft size={15} />
          <span>Back to Home</span>
        </button>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#131C2E] border border-[#202B45] text-[11px] font-semibold text-[#22C55E]">
          <ShieldCheck size={14} />
          <span>Internal Console</span>
        </div>
      </div>

      <div className="w-full max-w-md bg-[#131C2E]/95 border border-[#202B45] rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-md relative z-10">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-[#22C55E]/10 border border-[#22C55E]/30 flex items-center justify-center mx-auto mb-3 text-[#22C55E]">
            <ShieldCheck size={24} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Super Admin Login
          </h1>
          <p className="text-[#94A3B8] text-sm mt-1.5">
            Platform administration access
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
        >
          <div className="mb-5">
            <label className="block text-white text-xs sm:text-sm font-semibold mb-2">
              Admin Username
            </label>
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                autoComplete="username"
                placeholder="Enter username"
                className="w-full bg-[#1A2438] text-white placeholder-[#64748B] border border-[#202B45] focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 rounded-xl py-3 px-4 pl-11 transition-all duration-200 outline-none text-sm"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-white text-xs sm:text-sm font-semibold mb-2">
              Password
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type={passwordVisible ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter password"
                className="w-full bg-[#1A2438] text-white placeholder-[#64748B] border border-[#202B45] focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 rounded-xl py-3 px-4 pl-11 pr-11 transition-all duration-200 outline-none text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                aria-label={passwordVisible ? "Hide password" : "Show password"}
                onClick={() => setPasswordVisible((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white transition-colors duration-200 bg-transparent border-0 p-1 cursor-pointer"
              >
                {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] hover:from-[#4ADE80] hover:to-[#22C55E] text-[#0B1220] font-extrabold py-3.5 px-4 rounded-xl shadow-[0_8px_24px_rgba(34,197,94,0.22)] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In to Admin Console</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;
