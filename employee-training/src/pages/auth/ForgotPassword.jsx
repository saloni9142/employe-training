import { useState } from "react";
import {
  Mail,
  Lock,
  ArrowLeft,
  Send,
  KeyRound,
  CheckCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { resetPassword } from "../../services/authService";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !newPassword.trim()) {
      setMessage("Please enter your email and new password.");
      setSubmitted(false);
      return;
    }

    try {
      setLoading(true);
      const data = await resetPassword(email, newPassword);
      setSubmitted(true);
      setMessage(data.message || "Password updated successfully.");
      setNewPassword("");
    } catch (err) {
      setSubmitted(false);
      setMessage(err.response?.data?.message || "Password reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-7 sm:p-10">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
          <KeyRound size={30} />
        </div>

        <h1 className="text-2xl font-bold text-gray-800">
          Reset Password
        </h1>

        <p className="text-gray-500 mt-3 text-sm leading-6">
          Enter your registered email and a new password.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-3.5 text-gray-400"
              />

              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setMessage("");
                  setSubmitted(false);
                }}
                placeholder="Enter your registered email"
                required
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              New Password
            </label>

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3 top-3.5 text-gray-400"
              />

              <input
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setMessage("");
                  setSubmitted(false);
                }}
                placeholder="Enter new password (min 6 chars)"
                minLength={6}
                required
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {message && (
            <div
              className={`p-3 rounded-lg text-sm flex gap-2 ${
                submitted
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {submitted && <CheckCircle size={18} />}
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
          >
            {loading ? "Updating..." : "Reset Password"}
            <Send size={17} />
          </button>
        </form>

        <Link
          to="/login"
          className="flex items-center justify-center gap-2 text-sm text-blue-600 font-medium mt-7 hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to Login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
