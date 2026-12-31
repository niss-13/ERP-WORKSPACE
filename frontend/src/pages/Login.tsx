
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

// Decorative floating business illustration
function FloatingIllustration() {
  return (
    <div className="login-scene relative w-full max-w-[440px] mx-auto" aria-hidden="true">
      <div className="scene-cloud scene-cloud-one" />
      <div className="scene-cloud scene-cloud-two" />

      {/* Main floating parcel */}
      <div className="scene-float scene-parcel">
        <div className="scene-glossy-box">
          <Package size={65} strokeWidth={1.3} />
        </div>
        <div className="scene-label">Your business</div>
      </div>

      {/* Floating shopping bag */}
      <div className="scene-float scene-bag">
        <div className="scene-small-box scene-peach">
          <ShoppingBag size={42} strokeWidth={1.5} />
        </div>
      </div>

      {/* Floating invoice */}
      <div className="scene-float scene-invoice">
        <div className="scene-paper">
          <FileText size={36} strokeWidth={1.5} />
          <div className="scene-paper-line" />
          <div className="scene-paper-line short" />
          <div className="scene-paper-line" />
        </div>
      </div>

      {/* Decorative elements */}
      <Sparkles className="scene-sparkle sparkle-one" size={25} />
      <Sparkles className="scene-sparkle sparkle-two" size={19} />
      <Sparkles className="scene-sparkle sparkle-three" size={22} />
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
    <div className="min-h-screen flex bg-[#F6F3F6]">

      <style>{`
        @keyframes sceneFloat {
          0%, 100% {
            transform: translateY(0) rotate(-7deg);
          }
          50% {
            transform: translateY(-19px) rotate(-2deg);
          }
        }

        @keyframes sceneFloatReverse {
          0%, 100% {
            transform: translateY(0) rotate(8deg);
          }
          50% {
            transform: translateY(17px) rotate(14deg);
          }
        }

        @keyframes sceneDrift {
          0%, 100% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(12px, -12px);
          }
        }

        @keyframes sceneTwinkle {
          0%, 100% {
            opacity: 0.5;
            transform: scale(0.8) rotate(0deg);
          }
          50% {
            opacity: 1;
            transform: scale(1.3) rotate(25deg);
          }
        }

        .login-scene {
          height: 285px;
          overflow: visible;
        }

        .scene-float {
          position: absolute;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .scene-parcel {
          left: 34%;
          top: 35px;
          z-index: 2;
          animation: sceneFloat 4.5s ease-in-out infinite;
        }

        .scene-glossy-box {
          width: 155px;
          height: 140px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #5C4D61;
          border: 2px solid rgba(255,255,255,0.85);
          border-radius: 30px 30px 40px 40px;
          background: linear-gradient(
            145deg,
            #FFF6FF 0%,
            #DDC5EB 48%,
            #AA8FC1 100%
          );
          box-shadow:
            0 22px 35px rgba(92,77,97,0.25),
            inset 6px 7px 15px rgba(255,255,255,0.9),
            inset -6px -8px 14px rgba(92,77,97,0.16);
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
          background: rgba(255,255,255,0.4);
        }

        .scene-label {
          margin-top: 10px;
          color: #6B5B70;
          font-size: 11px;
          letter-spacing: 0.1em;
          font-weight: 700;
        }

        .scene-bag {
          left: 5%;
          top: 125px;
          z-index: 3;
          animation: sceneFloatReverse 5s ease-in-out infinite;
        }

        .scene-small-box {
          width: 95px;
          height: 95px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 25px;
          box-shadow:
            0 18px 28px rgba(163,111,103,0.25),
            inset 5px 6px 13px rgba(255,255,255,0.85);
        }

        .scene-peach {
          color: #95665E;
          background: linear-gradient(145deg, #FFF0E5, #EBAE99);
        }

        .scene-invoice {
          right: 3%;
          top: 70px;
          z-index: 1;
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
            0 18px 28px rgba(75,57,79,0.22),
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

        .scene-cloud {
          position: absolute;
          border-radius: 999px;
          background: rgba(255,255,255,0.65);
          box-shadow: 0 8px 20px rgba(255,255,255,0.25);
          animation: sceneDrift 7s ease-in-out infinite;
        }

        .scene-cloud-one {
          width: 85px;
          height: 30px;
          left: 26%;
          top: 22px;
        }

        .scene-cloud-two {
          width: 70px;
          height: 25px;
          right: 10%;
          bottom: 15px;
          animation-delay: -3s;
        }

        .scene-sparkle {
          position: absolute;
          color: #9678A0;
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

        @media (max-width: 480px) {
          .login-scene {
            height: 220px;
            transform: scale(0.82);
            transform-origin: center top;
            margin-bottom: -35px;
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

        <div className="max-w-lg">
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
      <main className="w-full lg:w-1/2 flex items-center justify-center px-6 py-8 sm:px-12">
        <div className="w-full max-w-[420px]">

          <div className="lg:hidden mb-4">
            <Brand />
          </div>

          {/* Larger floating illustration */}
          <div className="mb-1 sm:mb-3">
            <FloatingIllustration />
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
          </form>
        </div>
      </main>
    </div>
  );
}

export default Login;
