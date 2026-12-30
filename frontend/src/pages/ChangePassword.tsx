
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  changePassword,
} from "../services/auth";

function ChangePassword() {
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Handles password form submission.
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    try {
      setLoading(true);

      const response = await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });

      setSuccess(response.message || "Password changed successfully!");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        "Unable to change password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Reusable password input field.
  const renderPasswordField = (
    label: string,
    value: string,
    setValue: (value: string) => void,
    visible: boolean,
    setVisible: (value: boolean) => void,
    placeholder: string
  ) => (
    <div>
      <label className="block text-sm font-medium text-[#514354] mb-2">
        {label}
      </label>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full border border-[#E5DCD6] bg-[#FBF9F7] px-4 py-3 pr-12 text-sm text-[#514354] outline-none transition focus:border-[#806B82] focus:ring-2 focus:ring-[#E8DCEB]"
        />

        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8B7D89] hover:text-[#514354]"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Page heading */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-[#8B7D89] hover:text-[#514354] mb-5"
        >
          <ArrowLeft size={16} />
          Go back
        </button>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 flex items-center justify-center bg-[#E8DCEB] text-[#76577D]">
            <LockKeyhole size={21} strokeWidth={1.7} />
          </div>

          <div>
            <h1 className="text-2xl font-semibold text-[#514354]">
              Change Password
            </h1>
            <p className="text-sm text-[#8B7D89] mt-1">
              Update your password to keep your account secure.
            </p>
          </div>
        </div>
      </div>

      {/* Password form */}
      <div className="bg-[#FBF9F7] border border-[#E9E0DA] p-6 sm:p-8">

        <div className="flex items-start gap-3 pb-5 border-b border-[#E9E0DA] mb-6">
          <ShieldCheck
            size={22}
            className="text-[#57745A] shrink-0"
            strokeWidth={1.7}
          />

          <div>
            <h2 className="text-sm font-semibold text-[#514354]">
              Password Security
            </h2>
            <p className="text-xs text-[#8B7D89] mt-1">
              Choose a strong password that you don't use elsewhere.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {renderPasswordField(
            "Current Password",
            currentPassword,
            setCurrentPassword,
            showCurrent,
            setShowCurrent,
            "Enter your current password"
          )}

          {renderPasswordField(
            "New Password",
            newPassword,
            setNewPassword,
            showNew,
            setShowNew,
            "Enter your new password"
          )}

          {renderPasswordField(
            "Confirm New Password",
            confirmPassword,
            setConfirmPassword,
            showConfirm,
            setShowConfirm,
            "Re-enter your new password"
          )}

          <p className="text-xs text-[#8B7D89]">
            Your new password must contain at least 8 characters.
          </p>

          {/* Error message */}
          {error && (
            <div className="flex items-start gap-2 bg-[#F8E8E5] border border-[#EAD1CB] p-3 text-sm text-[#A36F67]">
              <AlertCircle size={17} className="shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          {/* Success message */}
          {success && (
            <div className="flex items-start gap-2 bg-[#DFE9DE] border border-[#C8D9C6] p-3 text-sm text-[#57745A]">
              <CheckCircle2 size={17} className="shrink-0 mt-0.5" />
              {success}
            </div>
          )}

          <div className="flex justify-end pt-4 border-t border-[#E9E0DA]">
            <button
              type="submit"
              disabled={loading}
              className="bg-[#514354] text-white px-6 py-3 text-sm font-medium hover:bg-[#655469] transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Updating..." : "Save New Password"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default ChangePassword;
