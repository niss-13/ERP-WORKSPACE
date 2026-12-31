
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
  Sparkles,
  LockKeyhole,
} from "lucide-react";

const inputClass =
  "w-full h-12 px-4 rounded-lg border border-[#D5CED8] bg-white text-[15px] text-[#2F2233] placeholder:text-[#948C98] outline-none focus:border-[#6B5B70] focus:ring-2 focus:ring-[#6B5B70]/20 transition";

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-11 h-11 rounded-xl bg-[#6B5B70] flex items-center justify-center text-white shadow-sm">
        <Blocks size={22} strokeWidth={1.7} />
      </div>

      <p className="text-sm font-bold tracking-[0.13em] text-[#382B3C]">
        ERP WORKSPACE
      </p>
    </div>
  );
}

// Three softly floating objects arranged diagonally
function FloatingIllustration() {
  return (
    <div
      className="login-scene relative"
      aria-hidden="true"
    >
      <div className="scene-backdrop" />

      {/* Main parcel */}
      <div className="scene-float scene-parcel">
        <div className="scene-glossy-box">
          <Package size={65} strokeWidth={1.3} />
        </div>
        <div className="scene-label">Your business</div>
      </div>

      {/* Shopping bag */}
      <div className="scene-float scene-bag">
        <div className="scene-small-box scene-peach">
          <ShoppingBag size={40} strokeWidth={1.5} />
        </div>
      </div>

      {/* Invoice */}
      <div className="scene-float scene-invoice">
        <div className="scene-paper">
          <FileText size={35} strokeWidth={1.5} />
          <div className="scene-paper-line" />
          <div className="scene-paper-line short" />
          <div className="scene-paper-line" />
        </div>
      </div>

      {/* Minimal decorative sparkles */}
      <Sparkles className="scene-sparkle sparkle-one" size={23} />
      <Sparkles className="scene-sparkle sparkle-two" size={19} />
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
        @keyframes sceneFloat {
          0%, 100% {
            transform: translateY(0) rotate(-6deg);
          }
          50% {
            transform: translateY(-13px) rotate(-2deg);
          }
        }

        @keyframes sceneFloatReverse {
          0%, 100% {
            transform: translateY(0) rotate(8deg);
          }
          50% {
            transform: translateY(11px) rotate(12deg);
          }
        }

        @keyframes sceneTwinkle {
          0%, 100% {
            opacity: 0.4;
            transform: scale(0.9) rotate(0deg);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.12) rotate(18deg);
          }
        }

        .login-scene {
          width: calc(100% + 100px);
          max-width: 540px;
          height: 300px;
          margin-left: -50px;
          overflow: visible;
        }

        .scene-backdrop {
          position: absolute;
          width: 340px;
          height: 265px;
          left: 48%;
          top: 10px;
          transform: translateX(-50%);
          border-radius: 50%;
          background: radial-gradient(
            ellipse,
            rgba(220, 204, 230, 0.43),
            rgba(246, 238, 246, 0.12) 68%,
            transparent 100%
          );
          filter: blur(12px);
        }

        .scene-float {
          position: absolute;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        /* Main object: slightly above the centre */
        .scene-parcel {
          left: 39%;
          top: 12px;
          z-index: 3;
          animation: sceneFloat 5s ease-in-out infinite;
        }

        .scene-glossy-box {
          width: 155px;
          height: 142px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #5C4D61;
          border: 2px solid rgba(255,255,255,0.9);
          border-radius: 30px 30px 40px 40px;
          background: linear-gradient(
            145deg,
            #FFF8FF 0%,
            #DDC5EB 48%,
            #AA8FC1 100%
          );
          box-shadow:
            0 20px 34px rgba(92,77,97,0.20),
            inset 6px 7px 15px rgba(255,255,255,0.9),
            inset -6px -8px 14px rgba(92,77,97,0.13);
          position: relative;
          overflow: hidden;
        }

        .scene-glossy-box::before {
          content: "";
          position: absolute;
          width: 55px;
          height: 170px;
          top: -25px;
          left: -30px;
          transform: rotate(30deg);
          background: rgba(255,255,255,0.38);
        }

        .scene-label {
          margin-top: 10px;
          color: #6B5B70;
          font-size: 11px;
          letter-spacing: 0.1em;
          font-weight: 700;
        }

        /* Peach object: upper-left */
        .scene-bag {
          left: 12%;
          top: 105px;
          z-index: 4;
          animation: sceneFloatReverse 5.5s ease-in-out infinite;
        }

        .scene-small-box {
          width: 91px;
          height: 91px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 25px;
          box-shadow:
            0 17px 27px rgba(163,111,103,0.20),
            inset 5px 6px 13px rgba(255,255,255,0.85);
        }

        .scene-peach {
          color: #95665E;
          background: linear-gradient(145deg, #FFF0E5, #EBAE99);
        }

        /* Invoice: lower-right */
        .scene-invoice {
          right: 8%;
          top: 137px;
          z-index: 2;
          animation: sceneFloat 5.5s ease-in-out infinite reverse;
        }

        .scene-paper {
          width: 88px;
          height: 108px;
          padding: 15px;
          border-radius: 12px;
          color: #6B5B70;
          background: linear-gradient(145deg, #FFFFFF, #E8DCEC);
          box-shadow:
            0 17px 27px rgba(75,57,79,0.17),
            inset 3px 3px 8px white;
        }

        .scene-paper-line {
          width: 100%;
          height: 3px;
          margin-top: 6px;
          background: #CFC0D6;
          border-radius: 5px;
        }

        .scene-paper-line.short {
          width: 65%;
        }

        .scene-sparkle {
          position: absolute;
          color: #9678A0;
          animation: sceneTwinkle 3.5s ease-in-out infinite;
        }

        .sparkle-one {
          top: 30px;
          left: 23%;
        }

        .sparkle-two {
          right: 12%;
          top: 38px;
          animation-delay: 1.5s;
        }

        @media (max-width: 1023px) {
          .login-scene {
            width: 100%;
            max-width: 500px;
            margin-left: 0;
            height: 280px;
          }
        }

        @media (max-width: 480px) {
          .login-scene {
            height: 240px;
            transform: scale(0.86);
            transform-origin: center top;
            margin-bottom: -30px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .login-scene *,
          .login-scene {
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
