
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
  ShoppingBag,
  FileText,
  Sparkles,
} from "lucide-react";

const modules = [
  { icon: Users, name: "People", bg: "bg-[#F1EAF3]" },
  { icon: Package, name: "Inventory", bg: "bg-[#F1EAF3]" },
  {
    icon: ChartNoAxesColumnIncreasing,
    name: "Sales",
    bg: "bg-[#F1EAF3]",
  },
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

// Decorative floating business illustration
function FloatingIllustration() {
  return (
    <div
      className="login-scene relative h-[205px] w-full max-w-[390px] mx-auto"
      aria-hidden="true"
    >
      {/* Soft background clouds */}
      <div className="scene-cloud scene-cloud-one" />
      <div className="scene-cloud scene-cloud-two" />

      {/* Main floating parcel */}
      <div className="scene-float scene-parcel">
        <div className="scene-glossy-box">
          <Package size={53} strokeWidth={1.3} />
        </div>
        <div className="scene-label">Your business</div>
      </div>

      {/* Floating shopping bag */}
      <div className="scene-float scene-bag">
        <div className="scene-small-box scene-peach">
          <ShoppingBag size={31} strokeWidth={1.5} />
        </div>
      </div>

      {/* Floating invoice */}
      <div className="scene-float scene-invoice">
        <div className="scene-paper">
          <FileText size={29} strokeWidth={1.5} />
          <div className="scene-paper-line" />
          <div className="scene-paper-line short" />
        </div>
      </div>

      {/* Decorative sparkles */}
      <Sparkles className="scene-sparkle sparkle-one" size={22} />
      <Sparkles className="scene-sparkle sparkle-two" size={16} />
      <Sparkles className="scene-sparkle sparkle-three" size={19} />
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
      const response = await api.post("/api/auth/login", {
        email,
        password,
      });

      // Store the JWT token
      localStorage.setItem("access_token", response.data.access_token);

      // Update authentication context
      await refreshUser();

      // Redirect users who must change their password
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
    <div className="min-h-screen flex bg-[#F6F3F6]">
      {/* Floating illustration animation styles */}
      <style>{`
        @keyframes sceneFloat {
          0%, 100% {
            transform: translateY(0) rotate(-7deg);
          }
          50% {
            transform: translateY(-15px) rotate(-3deg);
          }
        }

        @keyframes sceneFloatReverse {
          0%, 100% {
            transform: translateY(0) rotate(8deg);
          }
          50% {
            transform: translateY(13px) rotate(13deg);
          }
        }

        @keyframes sceneDrift {
          0%, 100% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(9px, -9px);
          }
        }

        @keyframes sceneTwinkle {
          0%, 100% {
            opacity: 0.45;
            transform: scale(0.8) rotate(0deg);
          }
          50% {
            opacity: 1;
            transform: scale(1.2) rotate(20deg);
          }
        }

        .scene-float {
          position: absolute;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .scene-parcel {
          left: 34%;
          top: 18px;
          z-index: 2;
          animation: sceneFloat 5s ease-in-out infinite;
        }

        .scene-glossy-box {
          width: 125px;
          height: 115px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #5C4D61;
          border: 2px solid rgba(255,255,255,0.7);
          border-radius: 28px 28px 35px 35px;
          background: linear-gradient(
            145deg,
            #F7EDF9 0%,
            #DCC9E5 48%,
            #BBA7C9 100%
          );
          box-shadow:
            0 17px 25px rgba(92,77,97,0.17),
            inset 5px 6px 13px rgba(255,255,255,0.85),
            inset -5px -7px 12px rgba(92,77,97,0.12);
          transform: perspective(400px) rotateY(-12deg);
          position: relative;
          overflow: hidden;
        }

        .scene-glossy-box::before {
          content: "";
          position: absolute;
          width: 45px;
          height: 150px;
          top: -25px;
          left: -35px;
          transform: rotate(30deg);
          background: rgba(255,255,255,0.28);
        }

        .scene-label {
          margin-top: 8px;
          color: #6B5B70;
          font-size: 10px;
          letter-spacing: 0.08em;
          font-weight: 600;
        }

        .scene-bag {
          left: 8%;
          top: 74px;
          z-index: 3;
          animation: sceneFloatReverse 5.5s ease-in-out infinite;
        }

        .scene-small-box {
          width: 75px;
          height: 75px;
          border-radius: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow:
            0 14px 22px rgba(163,111,103,0.17),
            inset 4px 5px 10px rgba(255,255,255,0.7);
        }

        .scene-peach {
          color: #95665E;
          background: linear-gradient(
            145deg,
            #FBE7DE,
            #E9BFB0
          );
        }

        .scene-invoice {
          right: 5%;
          top: 45px;
          z-index: 1;
          animation: sceneFloat 6s ease-in-out infinite reverse;
        }

        .scene-paper {
          width: 72px;
          height: 88px;
          padding: 12px;
          border-radius: 9px;
          color: #6B5B70;
          background: linear-gradient(145deg, #FFFFFF, #F1E9F1);
          box-shadow:
            0 12px 20px rgba(75,57,79,0.13),
            inset 2px 2px 6px white;
          transform: rotate(9deg);
        }

        .scene-paper-line {
          width: 100%;
          height: 3px;
          margin-top: 6px;
          background: #D9CDDC;
          border-radius: 5px;
        }

        .scene-paper-line.short {
          width: 65%;
        }

        .scene-cloud {
          position: absolute;
          border-radius: 999px;
          filter: blur(1px);
          background: rgba(255,255,255,0.48);
          box-shadow: 0 8px 20px rgba(255,255,255,0.15);
          animation: sceneDrift 7s ease-in-out infinite;
        }

        .scene-cloud-one {
          width: 80px;
          height: 28px;
          left: 26%;
          top: 22px;
        }

        .scene-cloud-two {
          width: 65px;
          height: 23px;
          right: 13%;
          bottom: 15px;
          animation-delay: -3s;
        }

        .scene-sparkle {
          position: absolute;
          color: #A38AA8;
          animation: sceneTwinkle 3s ease-in-out infinite;
        }

        .sparkle-one {
          top: 12px;
          left: 19%;
        }

        .sparkle-two {
          right: 17%;
          top: 5px;
          animation-delay: 1s;
        }

        .sparkle-three {
          right: 26%;
          bottom: 5px;
          animation-delay: 1.8s;
        }

        @media (prefers-reduced-motion: reduce) {
          .login-scene *,
          .login-scene {
            animation: none !important;
          }
        }
      `}</style>

      {/* Left branding panel */}
      <section className="hidden lg:flex lg:w-[48%] bg-[#DFDAE1] px-12 xl:px-20 py-12 flex-col justify-between gap-8">
        <Brand />

        <div className="max-w-lg w-full">
          <h1 className="text-5xl xl:text-6xl leading-[1.15] text-[#382B3C]">
            <span className="font-serif italic text-[#5C4D61]">
              Work smarter.
            </span>
            <br />
            <span className="font-semibold tracking-tight">
              Stay organised.
            </span>
          </h1>

          <p className="text-base leading-7 text-[#5F5365] mt-5 max-w-md">
            Bring your people, products, inventory and daily
            operations together in one organised workspace.
          </p>

          {/* New floating 3D scene */}
          <div className="mt-2">
            <FloatingIllustration />
          </div>

          <div className="mt-3 max-w-md rounded-2xl bg-white border border-[#D9CCDE] p-4">
            <p className="font-serif italic text-lg text-[#382B3C] mb-4">
              One connected workspace
            </p>

            <div className="grid grid-cols-3 gap-3">
              {modules.map(({ icon: Icon, name, bg }) => (
                <div key={name} className={`${bg} rounded-lg p-3`}>
                  <Icon size={18} className="text-[#5C4D61] mb-2" />
                  <p className="text-xs font-medium text-[#382B3C]">
                    {name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs text-[#5F5365]">
          ERP Management System
        </p>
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
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#2F2233] mb-2"
              >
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
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#2F2233] mb-2"
              >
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
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="text-sm text-red-700 bg-red-50 rounded-lg px-4 py-3"
              >
                {error}
              </p>
            )}

            {message && (
              <p
                role="status"
                className="text-sm text-[#4F3854] bg-[#F0E9F2] rounded-lg px-4 py-3"
              >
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
