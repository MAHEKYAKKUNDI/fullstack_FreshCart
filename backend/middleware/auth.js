import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ message: "Sign in to continue." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(payload.sub).select("name email role addresses tokenVersion");
    if (!req.user || (payload.tokenVersion ?? 0) !== req.user.tokenVersion) return res.status(401).json({ message: "Your session is no longer valid. Sign in again." });
    return next();
  } catch {
    return res.status(401).json({ message: "Your session has expired. Sign in again." });
  }
}

export async function optionalAuth(req, _res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return next();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(payload.sub).select("name email role addresses tokenVersion");
    if (req.user && (payload.tokenVersion ?? 0) !== req.user.tokenVersion) req.user = null;
  } catch {
    req.user = null;
  }
  return next();
}

export function requireRole(...roles) {
  return (req, res, next) => roles.includes(req.user?.role)
    ? next()
    : res.status(403).json({ message: "You don't have access to this action." });
}
