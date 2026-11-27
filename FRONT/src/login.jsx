import { useState } from "react";
import { Mail, Lock, User, Loader2, AlertCircle } from "lucide-react";
import { login, register } from "./auth.js";

export default function LoginPage({ onLoggedIn }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const switchMode = (next) => {
    setMode(next);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user =
        mode === "login" ? await login({ email, password }) : await register({ email, password, name });
      onLoggedIn(user);
    } catch (err) {
      setError(err.message || "Có lỗi xảy ra, thử lại nhé.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-[#0f0f1a] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7c5cff] to-[#4b2fd6] flex items-center justify-center text-white text-sm">
            ✦
          </div>
          <span className="font-bold text-2xl text-white">
            Melo<span className="text-[#a78bfa]">dicity</span>
          </span>
        </div>

        <div className="bg-[#1a1a2e] rounded-3xl p-8 shadow-[0_20px_60px_-15px_rgba(30,20,90,0.4)]">
          <div className="flex mb-6 bg-[#2a2a45] rounded-full p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`flex-1 py-2 rounded-full text-sm font-semibold transition-colors ${
                mode === "login" ? "bg-[#ff4d8d] text-white" : "text-slate-400"
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`flex-1 py-2 rounded-full text-sm font-semibold transition-colors ${
                mode === "signup" ? "bg-[#ff4d8d] text-white" : "text-slate-400"
              }`}
            >
              Đăng ký
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "signup" && (
              <div className="flex items-center gap-2 bg-[#2a2a45] rounded-xl px-4 py-3">
                <User size={16} className="text-slate-400 flex-shrink-0" />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tên hiển thị"
                  required
                  className="bg-transparent outline-none text-sm text-slate-200 placeholder:text-slate-500 w-full"
                />
              </div>
            )}

            <div className="flex items-center gap-2 bg-[#2a2a45] rounded-xl px-4 py-3">
              <Mail size={16} className="text-slate-400 flex-shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="bg-transparent outline-none text-sm text-slate-200 placeholder:text-slate-500 w-full"
              />
            </div>

            <div className="flex items-center gap-2 bg-[#2a2a45] rounded-xl px-4 py-3">
              <Lock size={16} className="text-slate-400 flex-shrink-0" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                required
                minLength={6}
                className="bg-transparent outline-none text-sm text-slate-200 placeholder:text-slate-500 w-full"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 text-xs text-red-400 bg-red-950/40 px-3 py-2 rounded-lg">
                <AlertCircle size={13} className="mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex items-center justify-center gap-2 bg-[#ff4d8d] hover:bg-[#e03d7a] transition-colors text-white text-sm font-semibold py-3 rounded-xl disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-500 mt-6">
          {mode === "login" ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
          <button onClick={() => switchMode(mode === "login" ? "signup" : "login")} className="text-[#a78bfa] font-semibold">
            {mode === "login" ? "Đăng ký ngay" : "Đăng nhập"}
          </button>
        </p>
      </div>
    </div>
  );
}