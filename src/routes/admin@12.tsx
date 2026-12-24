import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { adminLogin, verifyAdmin } from "@/services/actions";
import { Shield, Lock, Mail, Loader2, AlertCircle, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/admin@12")({
  component: AdminSecretLoginPage,
});

function AdminSecretLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If already logged in with a valid Supabase-backed session, redirect to /admin/dashboard
  useEffect(() => {
    const token = localStorage.getItem("bossman_admin_token");
    if (token) {
      verifyAdmin({ data: token })
        .then((res) => {
          if (res.authenticated) {
            navigate({ to: "/admin/dashboard" });
          } else {
            localStorage.removeItem("bossman_admin_token");
            setCheckingAuth(false);
          }
        })
        .catch(() => {
          setCheckingAuth(false);
        });
    } else {
      setCheckingAuth(false);
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage("Please enter both your Supabase email and password.");
      return;
    }

    setLoading(true);

    try {
      const res = await adminLogin({
        data: {
          username: email.trim(),
          password,
        },
      });

      if (!res.success) {
        setErrorMessage(res.error || "Invalid Supabase credentials.");
      } else if (res.token) {
        localStorage.setItem("bossman_admin_token", res.token);
        localStorage.setItem("bossman_admin_username", res.username || email.trim());
        navigate({ to: "/admin/dashboard" });
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setErrorMessage("Authentication error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen w-full bg-[#F9F7DE] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#8B1E2B] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F9F7DE] flex flex-col items-center justify-center p-4">
      {/* Back to Invitation */}
      <a
        href="/"
        className="absolute top-6 left-6 flex items-center gap-2 text-xs uppercase tracking-widest text-[#7A1C24]/80 hover:text-[#8B1E2B] transition-colors font-semibold"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Invitation</span>
      </a>

      {/* Login Box */}
      <div className="w-full max-w-md bg-white/90 backdrop-blur-md border-2 border-[#C89B3C] rounded-3xl p-8 sm:p-10 shadow-[0_20px_50px_rgba(110,20,35,0.15)] flex flex-col items-center">
        <div className="w-16 h-16 rounded-full bg-[#8B1E2B] border-2 border-[#C89B3C] text-[#FFF3B0] flex items-center justify-center mb-4 shadow-lg">
          <Shield className="w-8 h-8" />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#8B1E2B] tracking-wide uppercase mb-1">
          Host Portal
        </h1>
        <p className="font-body text-xs sm:text-sm text-[#7A5510] tracking-widest uppercase mb-8 text-center">
          Ankit &amp; Pooja Wedding
        </p>

        {errorMessage && (
          <div className="w-full mb-6 p-4 rounded-xl bg-red-50 border border-red-300 text-red-800 text-xs sm:text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5">
          <div>
            <label className="block font-display text-xs uppercase tracking-widest text-[#7A1C24] font-semibold mb-2">
              Supabase Admin Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8B6518]/70">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F9F7DE]/50 border border-[#C89B3C]/60 text-[#3b2314] placeholder:text-[#7a6248]/60 focus:outline-none focus:border-[#8B1E2B] transition-colors text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-display text-xs uppercase tracking-widest text-[#7A1C24] font-semibold mb-2">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8B6518]/70">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Supabase password"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F9F7DE]/50 border border-[#C89B3C]/60 text-[#3b2314] placeholder:text-[#7a6248]/60 focus:outline-none focus:border-[#8B1E2B] transition-colors text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3 py-3.5 rounded-full bg-gradient-to-r from-[#8B1E2B] via-[#6E1423] to-[#8B1E2B] text-[#FFF3B0] font-display font-bold uppercase tracking-widest text-sm shadow-lg hover:brightness-110 active:scale-[0.98] transition-all duration-300 border border-[#C89B3C] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In with Supabase</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
