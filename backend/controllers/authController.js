import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import User from "../models/User.js";
import { verifyFirebaseIdToken } from "../services/firebaseToken.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  return jwt.sign({ sub: user._id.toString(), email: user.email, role: user.role, tokenVersion: user.tokenVersion || 0 }, secret, { expiresIn: "7d" });
}

const publicUser = (user) => ({
  id: user._id, name: user.name, email: user.email, role: user.role,
  addresses: (user.addresses || []).map((address) => ({ id: address._id, label: address.label, line: address.line, pin: address.pin })),
});

export async function register(req, res) {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!name || !emailPattern.test(email) || password.length < 8) {
      return res.status(400).json({ message: "Enter your name, a valid email, and a password of at least 8 characters." });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(409).json({ message: "An account with this email already exists." });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
    return res.status(201).json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists." });
    console.error("Registration failed:", error.message);
    return res.status(500).json({ message: "Account creation failed. Please try again." });
  }
}

export async function login(req, res) {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!emailPattern.test(email) || !password) return res.status(400).json({ message: "Enter a valid email address and password." });
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: "Email or password is incorrect." });
    return res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ message: "Sign-in is temporarily unavailable. Please try again." });
  }
}

export async function googleLogin(req, res) {
  const idToken = typeof req.body.idToken === "string" ? req.body.idToken : "";
  if (!idToken) return res.status(400).json({ message: "A Firebase sign-in token is required." });

  try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    if (!projectId) return res.status(503).json({ message: "Google sign-in is not configured on the server." });

    const identity = await verifyFirebaseIdToken(idToken, projectId);
    const email = typeof identity.email === "string" ? identity.email.trim().toLowerCase() : "";
    const name = typeof identity.name === "string" ? identity.name.trim().slice(0, 80) : "";
    if (!identity.uid || !emailPattern.test(email) || identity.email_verified !== true) {
      return res.status(401).json({ message: "Google did not provide a verified email address." });
    }

    let user = await User.findOne({ firebaseUid: identity.uid });
    if (!user) {
      user = await User.findOne({ email }).select("+password");
      if (user) {
        user.firebaseUid = identity.uid;
        if (!user.name && name) user.name = name;
        await user.save();
      } else {
        user = await User.create({
          name: name || email.split("@")[0],
          email,
          firebaseUid: identity.uid,
          password: await bcrypt.hash(randomBytes(32).toString("hex"), 12),
        });
      }
    }

    return res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This Google account is already linked to another FreshCart account." });
    if (error.code?.startsWith?.("auth/")) return res.status(401).json({ message: "Google sign-in token is invalid or expired. Please try again." });
    console.error("Google sign-in failed:", error.message);
    return res.status(500).json({ message: "Google sign-in is temporarily unavailable. Please try again." });
  }
}

export async function forgotPassword(req, res) {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!emailPattern.test(email)) return res.status(400).json({ message: "Enter a valid email address." });
  const emailConfigured = Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
  const developmentMode = process.env.NODE_ENV !== "production";
  if (!emailConfigured && !developmentMode) return res.status(503).json({ message: "Password reset email delivery is not configured. Ask the site administrator to configure it." });
  try {
    const user = await User.findOne({ email });
    const token = randomBytes(32).toString("hex");
    if (user) {
      user.passwordResetTokenHash = createHash("sha256").update(token).digest("hex");
      user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();
    }
    if (user && emailConfigured) {
      const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/forgot-password?token=${token}`;
      const mail = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [user.email], subject: "Reset your FreshCart password", text: `Use this one-time link to reset your FreshCart password. It expires in 30 minutes: ${resetUrl}` }),
      });
      if (!mail.ok) return res.status(503).json({ message: "We couldn't send a reset email right now. Try again later." });
    }
    return res.status(202).json({ message: "If that email is registered, a password reset link will arrive shortly.", ...(!emailConfigured ? { developmentResetPath: `/forgot-password?token=${token}` } : {}) });
  } catch (error) {
    console.error("Password reset email failed:", error.message);
    return res.status(503).json({ message: "We couldn't send a reset email right now. Try again later." });
  }
}

export async function resetPassword(req, res) {
  const token = typeof req.body.token === "string" ? req.body.token.trim() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!/^[a-f0-9]{64}$/.test(token) || password.length < 8) return res.status(400).json({ message: "Use a valid reset link and a password of at least 8 characters." });
  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({ passwordResetTokenHash: tokenHash, passwordResetExpiresAt: { $gt: new Date() } }).select("+passwordResetTokenHash +passwordResetExpiresAt");
    if (!user) return res.status(400).json({ message: "That password reset link is invalid or has expired. Request a new one." });
    user.password = await bcrypt.hash(password, 12);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    return res.json({ message: "Your password has been reset. Sign in with your new password." });
  } catch (error) {
    console.error("Password reset failed:", error.message);
    return res.status(500).json({ message: "We couldn't reset your password right now. Try again." });
  }
}

export function getMe(req, res) { return res.json({ user: publicUser(req.user) }); }

export async function updateMe(req, res) {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (!name || name.length > 80) return res.status(400).json({ message: "Enter a name up to 80 characters." });
  req.user.name = name;
  await req.user.save();
  return res.json({ user: publicUser(req.user) });
}

export async function addAddress(req, res) {
  const label = String(req.body.label || "Home").trim();
  const line = String(req.body.line || "").trim();
  const pin = String(req.body.pin || "").trim();
  if (!line || !/^\d{6}$/.test(pin)) return res.status(400).json({ message: "Enter a delivery address and a valid 6-digit PIN code." });
  req.user.addresses.push({ label, line, pin });
  await req.user.save();
  return res.status(201).json({ user: publicUser(req.user) });
}

export async function deleteAddress(req, res) {
  const address = req.user.addresses.id(req.params.id);
  if (!address) return res.status(404).json({ message: "Address not found." });
  address.deleteOne();
  await req.user.save();
  return res.json({ user: publicUser(req.user) });
}
