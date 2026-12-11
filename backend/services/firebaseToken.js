import { verify as verifySignature } from "node:crypto";

const CERT_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
let certificateCache;

async function getCertificates() {
  if (certificateCache && certificateCache.expiresAt > Date.now()) return certificateCache.certificates;

  const response = await fetch(CERT_URL);
  if (!response.ok) throw new Error(`Firebase signing certificates could not be loaded (${response.status}).`);

  const certificates = await response.json();
  const cacheControl = response.headers.get("cache-control") || "";
  const maxAge = Number(cacheControl.match(/max-age=(\d+)/i)?.[1] || 300);
  certificateCache = { certificates, expiresAt: Date.now() + maxAge * 1000 };
  return certificates;
}

export async function verifyFirebaseIdToken(token, projectId) {
  if (typeof token !== "string" || token.length > 16_384) throw new Error("auth/invalid-id-token");
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("auth/invalid-id-token");

  let header;
  let claims;
  try {
    header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    throw new Error("auth/invalid-id-token");
  }
  if (header.alg !== "RS256" || typeof header.kid !== "string") throw new Error("auth/invalid-id-token");

  const certificates = await getCertificates();
  const certificate = certificates[header.kid];
  if (!certificate) throw new Error("auth/invalid-id-token");
  const signedContent = Buffer.from(`${parts[0]}.${parts[1]}`);
  const signature = Buffer.from(parts[2], "base64url");
  if (!verifySignature("RSA-SHA256", signedContent, certificate, signature)) throw new Error("auth/invalid-id-token");

  const now = Math.floor(Date.now() / 1000);
  if (
    claims.aud !== projectId
    || claims.iss !== `https://securetoken.google.com/${projectId}`
    || typeof claims.sub !== "string"
    || claims.sub.length < 1
    || claims.sub.length > 128
    || !Number.isFinite(claims.exp)
    || claims.exp <= now
    || !Number.isFinite(claims.iat)
    || claims.iat > now + 300
    || !Number.isFinite(claims.auth_time)
    || claims.auth_time > now + 300
  ) {
    throw new Error("auth/invalid-id-token");
  }

  return claims;
}
