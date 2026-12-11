import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Mail, Lock, ShoppingBasket, UserRound } from "lucide-react";
import "./Login.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const responseText = await response.text();
      let result = {};
      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(`Account service returned an invalid response (HTTP ${response.status}). Restart the backend and try again.`);
      }
      if (!response.ok) throw new Error(result.message || `Account service returned HTTP ${response.status}. Restart the backend and try again.`);
      if (!result.token || !result.user) throw new Error("Account service returned an incomplete response. Restart the backend and try again.");
      localStorage.setItem("freshmart-token", result.token);
      localStorage.setItem("freshmart-user", JSON.stringify(result.user));
      navigate("/", { replace: true, state: { welcomeMessage: `Welcome to Fresh Mart, ${result.user.name}!` } });
    } catch (error) {
      setMessage(error instanceof TypeError
        ? `Can't reach the account service at ${API_BASE_URL}. Make sure the backend is running and try again.`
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
          <div><h2>FRESH MART</h2><span>GROCERY &amp; MORE</span></div>
        </Link>
        <div className="login-welcome">
          <span className="login-eyebrow">WELCOME TO FRESH MART</span>
          <h1>Good food, <br />made simple.</h1>
          <p>Create your account to make everyday grocery shopping easier.</p>
        </div>
        <p className="login-left-footer">Fresh choices. Happy shopping.</p>
      </section>

      <section className="login-right" aria-label="Create an account">
        <div className="login-form-container">
          <span className="login-form-eyebrow">CREATE YOUR ACCOUNT</span>
          <h1>Join Fresh Mart</h1>
          <p className="login-subtitle">It only takes a moment to get started.</p>
          <form onSubmit={handleRegister}>
            <label htmlFor="register-name">Full name</label>
            <div className="login-input"><UserRound size={19} aria-hidden="true" /><input id="register-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" maxLength={80} required /></div>
            <label htmlFor="register-email">Email address</label>
            <div className="login-input"><Mail size={19} aria-hidden="true" /><input id="register-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required /></div>
            <label htmlFor="register-password">Password</label>
            <div className="login-input"><Lock size={19} aria-hidden="true" /><input id="register-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required /></div>
            <button type="submit" className="login-button" disabled={isSubmitting}>
              {isSubmitting ? "Creating account…" : "Create account"}
              {!isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
            </button>
            {message && <p className="login-message" role="status">{message}</p>}
          </form>
          <div className="login-register">Already have an account? <Link to="/login">Sign in</Link></div>
          <Link to="/" className="back-home"><ArrowRight size={15} aria-hidden="true" /> Back to shopping</Link>
        </div>
      </section>
    </main>
  );
}

export default Register;
