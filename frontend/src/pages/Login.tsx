
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import {
  Blocks,
  Eye,
  EyeOff,
  Package,
  ShoppingBag,
  FileText,
  LockKeyhole,
} from "lucide-react";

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

// An asymmetrical editorial composition of three floating business objects.
function FloatingIllustration() {
  return (
    <div className="login-scene" aria-hidden="true">
      <div className="scene-glow" />

      {/* Main parcel: the visual focal point */}
      <div className="scene-object scene-parcel">
        <div className="scene-parcel-face">
          <div className="parcel-highlight" />
          <Package size={69} strokeWidth={1.25} />
        </div>
      </div>

      {/* Smaller shopping bag floating independently */}
      <div className="scene-object scene-bag">
        <div className="scene-bag-face">
          <ShoppingBag size={43} strokeWidth={1.4} />
        </div>
      </div>

      {/* Invoice, tilted in the opposite direction */}
      <div className="scene-object scene-invoice">
        <div className="scene-invoice-face">
          <FileText size={34} strokeWidth={1.4} />
          <div className="paper-line" />
          <div className="paper-line paper-line-short" />
          <div className="paper-line" />
          <div className="paper-line paper-line-medium" />
        </div>
      </div>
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
    <div className="min-h-screen flex bg-[#F7F4F7]">
      <style>{`
        @keyframes parcelFloat {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(-7deg);
          }
          50% {
            transform: translate3d(0, -13px, 0) rotate(-3deg);
          }
        }

        @keyframes bagFloat {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(-15deg);
          }
          50% {
            transform: translate3d(-5px, -12px, 0) rotate(-10deg);
          }
        }

        @keyframes invoiceFloat {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(12deg);
          }
          50% {
            transform: translate3d(4px, -10px, 0) rotate(7deg);
          }
        }

        .login-scene {
          position: relative;
          width: calc(100% + 100px);
          max-width: 540px;
          height: 315px;
          margin-left: -50px;
          overflow: visible;
        }

        /* A restrained glow rather than a large decorative backdrop */
        .scene-glow {
          position: absolute;
          width: 340px;
          height: 270px;
          left: 50%;
          top: 18px;
          transform: translateX(-50%);
          border-radius: 50%;
          background: radial-gradient(
            ellipse,
            rgba(221, 205, 231, 0.48) 0%,
            rgba(238, 225, 239, 0.22) 48%,
            transparent 75%
          );
          filter: blur(16px);
        }

        .scene-object {
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: center;
          will-change: transform;
        }

        /* Main object sits slightly off-centre */
        .scene-parcel {
          left: 37%;
          top: 25px;
          z-index: 2;
          animation: parcelFloat 5.5s ease-in-out infinite;
        }

        .scene-parcel-face {
          position: relative;
          width: 164px;
          height: 150px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          color: #5C4D61;
          border: 2px solid rgba(255,255,255,0.9);
          border-radius: 32px 32px 42px 42px;
          background: linear-gradient(
            145deg,
            #FFF9FF 0%,
            #E4D1ED 42%,
            #B397C6 100%
          );
          box-shadow:
            0 26px 42px rgba(92,77,97,0.19),
            inset 7px 8px 17px rgba(255,255,255,0.85),
            inset -7px -9px 16px rgba(92,77,97,0.13);
        }

        .parcel-highlight {
          position: absolute;
          width: 65px;
          height: 190px;
          top: -25px;
          left: -25px;
          transform: rotate(30deg);
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255,255,255,0.42),
            transparent
          );
        }

        /* Upper-left object */
        .scene-bag {
          left: 10%;
          top: 92px;
          z-index: 3;
          animation: bagFloat 6s ease-in-out infinite;
        }

        .scene-bag-face {
          width: 100px;
          height: 100px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #95665E;
          border: 1px solid rgba(255,255,255,0.9);
          border-radius: 27px;
          background: linear-gradient(
            145deg,
            #FFF4EA,
            #EAB9A7
          );
          box-shadow:
            0 21px 32px rgba(163,111,103,0.19),
            inset 5px 6px 13px rgba(255,255,255,0.85);
        }

        /* Lower-right object */
        .scene-invoice {
          right: 8%;
          top: 160px;
          z-index: 1;
          animation: invoiceFloat 6.5s ease-in-out infinite;
        }

        .scene-invoice-face {
          width: 91px;
          height: 116px;
          padding: 15px;
          color: #6B5B70;
          border: 1px solid rgba(255,255,255,0.95);
          border-radius: 13px;
          background: linear-gradient(
            145deg,
            #FFFFFF,
            #E9DFEC
          );
          box-shadow:
            0 19px 31px rgba(75,57,79,0.17),
            inset 3px 3px 8px white;
        }

        .paper-line {
          width: 100%;
          height: 3px;
          margin-top: 7px;
          border-radius: 4px;
          background: #CFC0D6;
        }

        .paper-line-short {
          width: 62%;
        }

        .paper-line-medium {
          width: 78%;
        }

        @media (max-width: 1023px) {
          .login-scene {
            width: 100%;
            max-width: 500px;
            height: 285px;
            margin-left: 0;
          }
        }

        @media (max-width: 480px) {
          .login-scene {
            height: 245px;
            transform: scale(0.86);
            transform-origin: center top;
            margin-bottom: -30px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .scene-object {
            animation: none !important;
          }
        }
      `}</style>

      {/* Left branding panel */}
      <section className="hidden lg:flex lg:w-[48%] bg-[#DFDAE1] px-12 xl:px-20 py-12 flex-col justify-between gap-10">
        <Brand />

        <div className="max-w-lg -mt-8">
          <h1 className="text-5xl xl:text-6xl leading-[1.15] text-[#382B3C]">
            <span className="font-serif italic text-[#5C4D61]">
              Work smarter.
            </span>
            <br />
            <span className="font-semibold tracking-tight">
              Stay organised.
            </span>
          </h1>

          <p className="text-base leading-7 text-[#5F5365] mt-6 max-w-md">
            Bring your people, products, inventory and daily
            operations together in one organised workspace.
          </p>
        </div>

        <p className="text-xs text-[#5F5365]">
          ERP Management System
        </p>
      </section>

      {/* Right login panel */}
      <main className="w-full lg:w-[52%] flex items-center justify-center px-6 py-8 sm:px-12 lg:px-14">
        <div className="w-full max-w-[430px]">
          <div className="lg:hidden mb-3">
            <Brand />
          </div>

          <div className="mb-1">
            <FloatingIllustration />
          </div>

          <div className="mb-7">
            <p className="font-serif italic text-xl text-[#7D6E80] mb-2">
              Welcome back
            </p>

            <h2 className="text-3xl sm:text-4xl font-semibold text-[#382B3C] tracking-tight">
              Sign in to your account
            </h2>

            <p className="text-[15px] text-[#6F6874] mt-3">
              Enter your details to access your workspace.
            </p>
          </div>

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
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
