import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  X,
} from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { extractApiError, loginUserAsync } from "../features/authSlice.js";
import {
  forgetPassword,
  resetPassword,
  verifyOtp,
} from "../services/auth.service.js";
import api from "../config/api.js";

function ForgotPasswordModal({ close }) {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await forgetPassword(email.trim());
      setStatus("OTP sent to your email.");
      setStep("otp");
    } catch (err) {
      setError(extractApiError(err, "Unable to send OTP"));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await verifyOtp({ email: email.trim(), otp: otp.trim() });
      setResetToken(res.resetToken);
      setStatus("OTP verified. Enter your new password.");
      setStep("reset");
    } catch (err) {
      setError(extractApiError(err, "Invalid or expired OTP"));
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setBusy(true);
    try {
      await resetPassword({ email: email.trim(), resetToken, newPassword });
      setStatus("Password reset successfully. You can now sign in.");
      setTimeout(close, 1200);
    } catch (err) {
      setError(extractApiError(err, "Unable to reset password"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={close}>
      <div className="creation-modal" onClick={(e) => e.stopPropagation()}>
        <div className="creation-modal-head">
          <div>
            <span className="creation-kicker">ACCOUNT RECOVERY</span>
            <h2>Reset password</h2>
          </div>
          <button type="button" className="modal-close" onClick={close}>
            <X size={18} />
          </button>
        </div>

        {status && <p className="auth-status-banner">{status}</p>}

        {step === "email" && (
          <form onSubmit={handleSendOtp}>
            <label>
              Email address
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoFocus
              />
            </label>
            {error && <p className="creation-error">{error}</p>}
            <div className="creation-actions">
              <button type="button" className="cancel-button" onClick={close}>
                Cancel
              </button>
              <button type="submit" className="primary-button" disabled={busy}>
                {busy ? "Sending..." : "Send OTP"}
              </button>
            </div>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp}>
            <label>
              Enter OTP sent to {email}
              <input
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="6-digit code"
                autoFocus
              />
            </label>
            {error && <p className="creation-error">{error}</p>}
            <div className="creation-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setStep("email")}
              >
                Back
              </button>
              <button type="submit" className="primary-button" disabled={busy}>
                {busy ? "Verifying..." : "Verify OTP"}
              </button>
            </div>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleReset}>
            <label>
              New password
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                autoFocus
              />
            </label>
            {error && <p className="creation-error">{error}</p>}
            <div className="creation-actions">
              <button type="button" className="cancel-button" onClick={close}>
                Cancel
              </button>
              <button type="submit" className="primary-button" disabled={busy}>
                {busy ? "Saving..." : "Reset password"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const { isAuthenticated, loading } = useSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onBlur" });

  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (!loading && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const submitHandler = async (data) => {
    setSubmitError("");
    try {
      await dispatch(loginUserAsync(data)).unwrap();
      navigate("/");
    } catch (error) {
      setSubmitError(
        typeof error === "string"
          ? error
          : "Unable to sign in. Please check your credentials.",
      );
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-art">
        <Link className="welcome-brand" to="/welcome">
          <span>V</span>Vynq
        </Link>
        <div className="auth-art-copy">
          <span className="eyebrow">WORKSPACE ACCESS</span>
          <h1>
            Good ideas
            <br />
            <em>need company.</em>
          </h1>
          <p>
            Return to your channels, teammates, and shared work in one calm,
            distraction-free workspace.
          </p>
          <div className="auth-highlights">
            <div>
              <strong>Real-time channels</strong>
              <span>Instant Socket.IO updates</span>
            </div>
            <div>
              <strong>Clean file sharing</strong>
              <span>Images, videos & docs</span>
            </div>
          </div>
        </div>
        <small className="auth-footer">Vynq Workspace · 2026</small>
      </div>

      <section className="auth-panel">
        <Link className="back-link" to="/welcome">
          <ArrowLeft size={14} /> Back to overview
        </Link>
        <div className="auth-card">
          <div className="auth-heading">
            <span>WELCOME BACK</span>
            <h2>Sign in to Vynq</h2>
            <p>Enter your credentials to access your servers.</p>
          </div>
          {submitError && <div className="auth-error-banner">{submitError}</div>}
          <form onSubmit={handleSubmit(submitHandler)} noValidate>
            <label>
              Email address
              <div className="auth-input">
                <Mail size={16} />
                <input
                  type="email"
                  placeholder="you@example.com"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^\S+@\S+\.\S+$/,
                      message: "Enter a valid email address",
                    },
                  })}
                />
              </div>
              {errors.email && (
                <small className="form-error">{errors.email.message}</small>
              )}
            </label>
            <label>
              Password
              <div className="auth-input">
                <LockKeyhole size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Use at least 6 characters",
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  title="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && (
                <small className="form-error">{errors.password.message}</small>
              )}
            </label>
            <div className="form-options">
              <label className="check-label">
                <input type="checkbox" {...register("rememberMe")} /> Remember
                me
              </label>
              <button
                type="button"
                className="text-button"
                onClick={() => setShowForgot(true)}
              >
                Forgot password?
              </button>
            </div>
            <button className="auth-submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Log in"}{" "}
              <ArrowRight size={15} />
            </button>
            <div className="auth-divider">
              <span>or continue with</span>
            </div>
            <button
              onClick={() => {
                window.location.href = `${api.defaults.baseURL}/auth/google`;
              }}
              type="button"
              className="google-button"
            >
              <span>G</span> Continue with Google
            </button>
          </form>
          <p className="auth-switch">
            New to Vynq? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </section>
      {showForgot && (
        <ForgotPasswordModal close={() => setShowForgot(false)} />
      )}
    </main>
  );
}

export default Login;
