import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { loginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const [role, setRole] = useState("employee");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  if (user) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin/dashboard" : "/employee/dashboard"}
        replace
      />
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await loginUser(form.email, form.password);

      if (data.user.role !== role) {
        setError(
          `This account is registered as ${data.user.role}. Please select the correct role.`
        );
        return;
      }

      login(data.user, data.token, rememberMe);

      if (data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/employee/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">

      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">

        {/* Left Section */}
        <div className="hidden md:flex flex-col justify-between bg-[#111827] text-white p-10">

          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <GraduationCap size={28} />
            </div>

            <div>
              <h1 className="text-xl font-bold">Trainify</h1>
              <p className="text-gray-400 text-xs">
                Training Management System
              </p>
            </div>
          </div>

          <div className="my-12">
            <h2 className="text-4xl font-bold leading-tight">
              Grow Your Skills.
              <span className="text-blue-400 block">
                Track Your Progress.
              </span>
            </h2>

            <p className="text-gray-400 mt-5 leading-7">
              Manage employee training, monitor daily learning
              activities and build a culture of continuous improvement.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-blue-400" />
                <span className="text-sm text-gray-300">
                  Secure role-based access
                </span>
              </div>

              <div className="flex items-center gap-3">
                <GraduationCap className="text-blue-400" />
                <span className="text-sm text-gray-300">
                  Track employee development
                </span>
              </div>
            </div>
          </div>

          <p className="text-gray-500 text-xs">
            © 2026 Trainify. All rights reserved.
          </p>
        </div>

        {/* Right Section */}
        <div className="p-6 sm:p-10 lg:p-12">

          {/* Mobile Logo */}
          <div className="flex items-center gap-2 mb-8 md:hidden">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <GraduationCap size={23} />
            </div>

            <h1 className="font-bold text-xl text-gray-800">
              Trainify
            </h1>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800">
              Welcome Back!
            </h2>

            <p className="text-gray-500 mt-2">
              Sign in to access your account.
            </p>
          </div>

          {/* Role Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Login As
            </label>

            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => setRole("employee")}
                className={`py-3 rounded-lg border font-medium transition ${
                  role === "employee"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-200 text-gray-500 hover:bg-gray-50"
                }`}
              >
                Employee
              </button>

              <button
                type="button"
                onClick={() => setRole("admin")}
                className={`py-3 rounded-lg border font-medium transition ${
                  role === "admin"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-200 text-gray-500 hover:bg-gray-50"
                }`}
              >
                Admin
              </button>

            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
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
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  className="w-full border border-gray-200 rounded-lg pl-10 pr-12 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-700"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Remember and Forgot */}
            <div className="flex justify-between items-center text-sm">

              <label className="flex items-center gap-2 text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-blue-600 w-4 h-4"
                />
                Remember me
              </label>

              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Forgot Password?
              </button>

            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition"
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Create Account
            </Link>
          </p>

          <p className="text-center text-xs text-gray-400 mt-4">
            Secure Employee Training Management Portal
          </p>

        </div>
      </div>
    </div>
  );
};

export default Login;

