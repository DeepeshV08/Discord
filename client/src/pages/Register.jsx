import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api from "../config/api.js";
import { useDispatch, useSelector } from "react-redux";
import { registerUserAsync } from "../features/authSlice.js";

function Register() {
  const [submitError, setSubmitError] = useState("");
  const [pfpPreview, setPfpPreview] = useState("");
  const { isAuthenticated, loading } = useSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onBlur" });

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const termsAccepted = watch("terms");
  const selectedFile = watch("profile_pic")?.[0];

  useEffect(() => {
    if (!selectedFile) {
      setPfpPreview("");
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPfpPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  if (!loading && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (data) => {
    setSubmitError("");
    const formData = new FormData();

    formData.append("username", data.username.trim());
    formData.append("fullname", data.fullName.trim());
    formData.append("email", data.email.trim());
    formData.append("password", data.password);

    if (data.profile_pic?.[0]) {
      formData.append("image", data.profile_pic[0]);
    }

    try {
      await dispatch(registerUserAsync(formData)).unwrap();
      navigate("/");
    } catch (error) {
      setSubmitError(
        typeof error === "string"
          ? error
          : "Unable to create your account. Please try again.",
      );
    }
  };

  return (
    <main className="auth-page register-page">
      <div className="auth-art">
        <Link className="welcome-brand" to="/welcome">
          <span>V</span>Vynq
        </Link>
        <div className="auth-art-copy">
          <span className="eyebrow">CREATE AN ACCOUNT</span>
          <h1>
            Make space
            <br />
            <em>for possibility.</em>
          </h1>
          <p>
            Create your profile, join existing servers with an invite code, or
            launch your own community workspace.
          </p>
          <div className="auth-highlights">
            <div>
              <strong>Custom profiles</strong>
              <span>Upload your own avatar</span>
            </div>
            <div>
              <strong>Fast setup</strong>
              <span>Ready in under a minute</span>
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
            <span>GET STARTED</span>
            <h2>Create your account</h2>
            <p>Fill in your details to join Vynq.</p>
          </div>
          {submitError && <div className="auth-error-banner">{submitError}</div>}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="register-fields">
              <label>
                Username
                <div className="auth-input">
                  <UserRound size={15} />
                  <input
                    placeholder="alex.m"
                    {...register("username", {
                      required: "Username is required",
                      minLength: {
                        value: 3,
                        message: "Use at least 3 characters",
                      },
                      maxLength: {
                        value: 20,
                        message: "Use at most 20 characters",
                      },
                    })}
                  />
                </div>
                {errors.username && (
                  <small className="form-error">{errors.username.message}</small>
                )}
              </label>
              <label>
                Full name
                <div className="auth-input">
                  <input
                    placeholder="Alex Morgan"
                    {...register("fullName", {
                      required: "Full name is required",
                    })}
                  />
                </div>
                {errors.fullName && (
                  <small className="form-error">{errors.fullName.message}</small>
                )}
              </label>
            </div>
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
                  type="password"
                  placeholder="At least 6 characters"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Use at least 6 characters",
                    },
                  })}
                />
              </div>
              {errors.password && (
                <small className="form-error">{errors.password.message}</small>
              )}
            </label>

            <label className="upload-field">
              <span className="upload-thumb">
                {pfpPreview ? (
                  <img src={pfpPreview} alt="Profile preview" />
                ) : (
                  <ImagePlus size={17} />
                )}
              </span>
              <span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  {...register("profile_pic")}
                />
                <strong>
                  {selectedFile ? selectedFile.name : "Add a profile photo"}
                </strong>
                <small>
                  {selectedFile
                    ? `${Math.round(selectedFile.size / 1024)} KB selected`
                    : "Optional · JPG, PNG or WebP"}
                </small>
              </span>
              <ArrowRight size={15} />
            </label>

            <label className="check-label terms-check">
              <span
                className={`fake-checkbox ${termsAccepted ? "is-checked" : ""}`}
              >
                {termsAccepted && <Check size={11} />}
              </span>
              <input
                type="checkbox"
                {...register("terms", {
                  required: "Please accept the community guidelines",
                })}
              />{" "}
              I agree to the Vynq terms and community guidelines.
            </label>
            {errors.terms && (
              <small className="form-error terms-error">
                {errors.terms.message}
              </small>
            )}
            <button className="auth-submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create account"}{" "}
              <ArrowRight size={15} />
            </button>
            <div className="auth-divider">
              <span>or</span>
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
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Register;
