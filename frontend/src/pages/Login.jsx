import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBasket, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";
import "./Login.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const responseText = await response.text();
      let result = {};
      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(`Sign-in service returned an invalid response (HTTP ${response.status}). Restart the backend and try again.`);
      }
      if (!response.ok) throw new Error(result.message || `Sign-in service returned HTTP ${response.status}. Restart the backend and try again.`);
      if (!result.token || !result.user) throw new Error("Sign-in service returned an incomplete response. Restart the backend and try again.");

      localStorage.setItem("freshmart-token", result.token);
      localStorage.setItem("freshmart-user", JSON.stringify(result.user));
      navigate("/", { replace: true, state: { welcomeMessage: `Welcome back, ${result.user.name}!` } });
    } catch (error) {
      setMessage(error instanceof TypeError
        ? `Can't reach the sign-in service at ${API_BASE_URL}. Make sure the backend is running and try again.`
        : error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-left" aria-label="Fresh Mart welcome">
        <Link to="/" className="login-logo">
          <ShoppingBasket size={38} aria-hidden="true" />
          <div>
            <h2>FRESH MART</h2>
            <span>GROCERY &amp; MORE</span>
          </div>
        </Link>

        <div className="login-welcome">
          <span className="login-eyebrow">A FRESHER WAY TO SHOP</span>
          <h1>Fresh groceries, <br />just a login away.</h1>
          <p>Your everyday essentials, hand-picked and delivered with care. Sign in to make shopping a little easier.</p>
        </div>

        <div className="login-image">
          <img
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&amp;auto=format&amp;fit=crop&amp;q=85"
            alt="Fresh groceries"
          />
        </div>
        <p className="login-left-footer">Fresh choices. Happy shopping.</p>
      </section>

      <section className="login-right" aria-label="Sign in">
        <div className="login-form-container">
          <span className="login-form-eyebrow">YOUR FRESHMART ACCOUNT</span>
          <h1>Welcome back</h1>
          <p className="login-subtitle">Sign in to pick up where you left off.</p>

          <form onSubmit={handleLogin}>
            <label htmlFor="login-email">Email address</label>
            <div className="login-input">
              <Mail size={19} aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <label htmlFor="login-password">Password</label>
            <div className="login-input">
              <Lock size={19} aria-hidden="true" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <div className="login-options">
              <label className="remember-me">
                <input type="checkbox" />
                Remember me
              </label>
              <a href="mailto:support@freshmart.example?subject=Password%20reset">Forgot password?</a>
            </div>

            <button type="submit" className="login-button" disabled={isSubmitting}>
              {isSubmitting ? "Signing in…" : "Continue to your account"}
              {!isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
            </button>
            {message && <p className="login-message" role="status">{message}</p>}
          </form>

          <div className="login-register">
            New to Fresh Mart? <Link to="/register">Create Account</Link>
          </div>
          <Link to="/" className="back-home">
            <ArrowRight size={15} aria-hidden="true" /> Back to shopping
          </Link>
          <p className="login-security"><ShieldCheck size={15} aria-hidden="true" /> Your details are protected and secure</p>
        </div>
      </section>
    </main>
  );
}

export default Login;
