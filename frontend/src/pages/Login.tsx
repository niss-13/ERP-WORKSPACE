import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Blocks, Eye, EyeOff, LockKeyhole, Check, IndianRupee, FileText, Package, ShoppingBag } from "lucide-react";

const inputClass =
  "w-full h-12 px-5 rounded-full border border-[#D5CED8] bg-white/80 text-[15px] text-[#2F2233] placeholder:text-[#948C98] outline-none focus:border-[#6B5B70] focus:ring-2 focus:ring-[#6B5B70]/20 transition";

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-11 h-11 rounded-xl bg-[#6B5B70] flex items-center justify-center text-white">
        <Blocks size={22} strokeWidth={1.7} />
      </div>
      <p className="text-sm font-bold tracking-[0.13em] text-[#382B3C]">ERP WORKSPACE</p>
    </div>
  );
}

// Hero scene: a 3D parcel on a pedestal under an arch, with glass labels.
const sceneStyles = `
  .scene { position: relative; width: min(100%, 460px, 52vh); min-width: 260px; aspect-ratio: 1; margin: 0 auto; container-type: inline-size; }
  .scene > * { position: absolute; }
  .arch { left: 14%; right: 14%; top: 2%; bottom: 12%; border-radius: 50cqw 50cqw 6cqw 6cqw;
    background: linear-gradient(#fff, rgba(255,255,255,0.1)); border: 1px solid #fff; }
  .base { left: 16%; right: 16%; bottom: 5%; height: 18%; border-radius: 50%;
    background: linear-gradient(#fff, #DCCFE3); box-shadow: 0 5cqw 0 -1cqw #C7B5D0, 0 10cqw 8cqw rgba(75,57,79,0.25); }
  .box { left: 26%; top: 17%; width: 48%; filter: drop-shadow(0 5cqw 4cqw rgba(75,57,79,0.3)); animation: bob 6s ease-in-out infinite; }
  .tag { display: flex; align-items: center; gap: 2cqw; padding: 2.5cqw 4cqw; border-radius: 99px;
    font-size: max(12px, 3.2cqw); color: #382B3C; background: rgba(255,255,255,0.6); border: 1px solid #fff;
    backdrop-filter: blur(12px); box-shadow: 0 3cqw 6cqw rgba(75,57,79,0.18); animation: bob 6s ease-in-out infinite; }
  @keyframes bob { 50% { transform: translateY(-3cqw); } }
  @media (prefers-reduced-motion: reduce) { .box, .tag { animation: none; } }
`;

function FloatingIllustration() {
  return (
    <div className="scene" aria-hidden="true">
      <style>{sceneStyles}</style>
      <div className="arch" />
      <div className="base" />
      <svg className="box" viewBox="0 0 200 200">
        <path d="M100 10 185 52 100 94 15 52Z" fill="#EBDDF3" />
        <path d="M15 52 100 94V190L15 148Z" fill="#B99FCB" />
        <path d="M185 52 100 94V190L185 148Z" fill="#8C739C" />
        <path d="M48 36 133 78V112L119 107 105 122V92L20 50Z" fill="#F4C9BA" />
      </svg>
      <div className="tag" style={{ left: 0, top: "24%" }}><ShoppingBag size={18} />Orders</div>
      <div className="tag" style={{ right: 0, top: "40%", animationDelay: "-2s" }}><FileText size={18} />Invoices</div>
      <div className="tag" style={{ left: "4%", top: "64%", animationDelay: "-4s" }}><Package size={18} />Inventory</div>
    </div>
  );
}

// Badges that hop along the top edge of the sign-in card.
const hopStyles = `
  .hop { position: absolute; bottom: 100%; width: 46px; height: 46px; display: flex; align-items: center; justify-content: center;
    border-radius: 15px; color: #fff; border: 2px solid #fff; transform-origin: bottom center;
    box-shadow: 0 6px 14px rgba(75,57,79,0.25); animation: hop 2.4s infinite; }
  @keyframes hop {
    0%, 60%, 100% { transform: translateY(0) scale(1, 1); }
    6% { transform: translateY(0) scale(1.18, 0.82); animation-timing-function: cubic-bezier(0.2, 0.6, 0.4, 1); }
    30% { transform: translateY(-38px) rotate(var(--spin)) scale(0.96, 1.05); animation-timing-function: cubic-bezier(0.6, 0, 0.8, 0.4); }
    54% { transform: translateY(0) scale(1.15, 0.85); }
  }
  @media (prefers-reduced-motion: reduce) { .hop { animation: none; } }
`;

const badges = [
  { Icon: Package, left: "56%", color: "#9A7FB0", delay: "0s", spin: "-12deg" },
  { Icon: IndianRupee, left: "68%", color: "#E3A48F", delay: "0.3s", spin: "10deg" },
  { Icon: Check, left: "80%", color: "#7FAE9A", delay: "0.6s", spin: "14deg" },
];

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/auth/login", { email, password });
      localStorage.setItem("access_token", response.data.access_token);
      await refreshUser();

      if (response.data.must_change_password) {
        navigate("/change-password", { replace: true });
        return;
      }

      navigate("/dashboard", { replace: true });
    } catch {
      setError("Login failed. Please check your email and password.");
      localStorage.removeItem("access_token");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#F7F4F7] to-[#F6ECEF]">
      <section className="hidden lg:flex lg:w-[48%] px-12 xl:px-20 py-10 flex-col gap-6 m-3 rounded-[36px] bg-[linear-gradient(160deg,#D9DDF0_0%,#E6D6EA_50%,#F5DFDD_100%)]">
        <Brand />

        <div className="flex-1 flex flex-col justify-center gap-6">
          <FloatingIllustration />

          <div className="max-w-lg">
            <h1 className="text-5xl xl:text-6xl leading-[1.15] text-[#382B3C]">
              <span className="font-serif italic text-[#5C4D61]">Work smarter.</span>
              <br />
              <span className="font-semibold tracking-tight">Stay organised.</span>
            </h1>
            <p className="text-base leading-7 text-[#5F5365] mt-5 max-w-md">
              Bring your people, products, inventory and daily operations
              together in one organised workspace.
            </p>
          </div>
        </div>

        <p className="text-xs text-[#5F5365]">ERP Management System</p>
      </section>

      <main className="w-full lg:w-[52%] flex items-center justify-center px-6 py-8 sm:px-12">
        <div className="relative mt-20 w-full max-w-[470px] rounded-[32px] bg-white/50 border border-white p-6 sm:p-9 shadow-[0_24px_60px_rgba(107,91,112,0.12)] backdrop-blur-xl">
          <style>{hopStyles}</style>
          {badges.map(({ Icon, left, color, delay, spin }) => (
            <div key={color} className="hop" aria-hidden="true"
              style={{ left, background: color, animationDelay: delay, ["--spin" as string]: spin }}>
              <Icon size={22} strokeWidth={2.2} />
            </div>
          ))}

          <div className="lg:hidden mb-6">
            <Brand />
          </div>

          <p className="font-serif italic text-xl text-[#7D6E80] mb-2">Welcome back</p>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#382B3C] tracking-tight">
            Sign in to your account
          </h2>
          <p className="text-[15px] text-[#6F6874] mt-3 mb-7">
            Enter your details to access your workspace.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm mb-1.5">Email address</label>
              <input id="email" type="email" autoComplete="email" required className={inputClass}
                placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm mb-1.5">Password</label>
              <div className="relative">
                <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password"
                  required className={inputClass} style={{ paddingRight: 52 }} placeholder="Enter your password"
                  value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full"
                  aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-2xl px-4 py-3">{error}</p>
            )}

            <button type="submit" disabled={loading}
              className="w-full h-12 rounded-full bg-[#6B5B70] hover:bg-[#594B5E] disabled:opacity-60 text-white transition-colors">
              {loading ? "Signing in..." : "Sign in"}
            </button>
            <div className="flex items-center justify-center gap-2 pt-1 text-xs text-[#8A7F8D]">
              <LockKeyhole size={13} strokeWidth={1.8} />
              <span>Secure workspace access</span>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Login;