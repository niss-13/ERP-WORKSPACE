import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import {
  Blocks,
  Eye,
  EyeOff,
  Users,
  Package,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

const modules = [
  { icon: Users, name: "People", bg: "bg-[#F1EAF3]" },
  { icon: Package, name: "Inventory", bg: "bg-[#F1EAF3]" },
  { icon: ChartNoAxesColumnIncreasing, name: "Sales", bg: "bg-[#F1EAF3]" },
];

const inputClass =
  "w-full h-12 px-4 rounded-lg border border-[#D5CED8] bg-white text-[15px] text-[#2F2233] placeholder:text-[#948C98] outline-none focus:border-[#6B5B70] focus:ring-2 focus:ring-[#6B5B70]/20 transition";

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-11 h-11 rounded-xl bg-[#6B5B70] flex items-center justify-center text-white">
        <Blocks size={22} strokeWidth={1.7} />
      </div>
      <p className="text-sm font-bold tracking-[0.13em] text-[#382B3C]">
        ERP WORKSPACE
      </p>
    </div>
  );
}

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  // Handles login using the backend API
  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      // Send login credentials to FastAPI
      const response = await api.post("/api/auth/login", {
        email,
        password,
      });

      // Store the JWT token
      localStorage.setItem("access_token", response.data.access_token);

      // Check if the user must change their password
      if (response.data.must_change_password) {
        setMessage("You must change your password before continuing.");
        return;
      }

      // Update the authentication context
      await refreshUser();

      // Navigate to dashboard after successful login
      navigate("/dashboard", { replace: true });
    } catch {
      setError("Login failed. Please check your email and password.");
      localStorage.removeItem("access_token");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F6F3F6]">
      {/* Left branding panel */}
      <section className="hidden lg:flex lg:w-[48%] bg-[#DFDAE1] px-12 xl:px-20 py-12 flex-col justify-between gap-10">
        <Brand />

        <div className="max-w-lg">
          <h1 className="text-5xl xl:text-6xl leading-[1.15] text-[#382B3C]">
            <span className="font-serif italic text-[#5C4D61]">Work smarter.</span>
            <br />
            <span className="font-semibold tracking-tight">Stay organised.</span>
          </h1>

          <p className="text-base leading-7 text-[#5F5365] mt-6 max-w-md">
            Bring your people, products, inventory and daily
            operations together in one organised workspace.
          </p>

          <div className="mt-9 max-w-md rounded-2xl bg-white border border-[#D9CCDE] p-4">
            <p className="font-serif italic text-lg text-[#382B3C] mb-4">
              One connected workspace
            </p>
            <div className="grid grid-cols-3 gap-3">
              {modules.map(({ icon: Icon, name, bg }) => (
                <div key={name} className={`${bg} rounded-lg p-3`}>
                  <Icon size={18} className="text-[#5C4D61] mb-2" />
                  <p className="text-xs font-medium text-[#382B3C]">{name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs text-[#5F5365]">ERP Management System</p>
      </section>

      {/* Right login panel */}
      <main className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-10">
            <Brand />
          </div>

          <p className="font-serif italic text-xl text-[#7D6E80] mb-2">
            Welcome back
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#382B3C]">
            Sign in to your account
          </h2>
          <p className="text-[15px] text-[#6F6874] mt-3 mb-8">
            Enter your details to access your workspace.
          </p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#2F2233] mb-2">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#2F2233] mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md text-[#6F6874] hover:text-[#2F2233] focus-visible:outline-2 focus-visible:outline-[#6B5B70]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-lg px-4 py-3">
                {error}
              </p>
            )}

            {message && (
              <p role="status" className="text-sm text-[#4F3854] bg-[#F0E9F2] rounded-lg px-4 py-3">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[#6B5B70] hover:bg-[#594B5E] disabled:opacity-60 text-white rounded-lg text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B5B70]"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Login;