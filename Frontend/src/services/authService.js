import { api } from "./api";
import {
  setAdminAuth,
  clearAdminAuth,
  getAdminToken,
  setStoredAdmin,
  clearOwnerAuth,
  getOwnerToken,
} from "../utils/authToken";

/**
 * Decodes JWT payload safely using standard base64 decoding.
 * @param {string} token
 * @returns {object|null}
 */
export const decodeJwtPayload = (token) => {
  if (!token || typeof token !== "string") return null;
  try {
    const base64Payload = token.split(".")[1];
    if (!base64Payload) return null;
    const payload = atob(base64Payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(
      decodeURIComponent(
        Array.from(payload)
          .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
          .join("")
      )
    );
  } catch {
    return null;
  }
};

/**
 * Checks whether a JWT token is expired based on exp claim.
 * @param {string} token
 * @returns {boolean}
 */
export const isTokenExpired = (token) => {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") return true;
  return Math.floor(Date.now() / 1000) >= payload.exp;
};

/**
 * Inspects the current Admin session state from local storage.
 * @returns {object} Session inspection result
 */
export const getAdminSession = () => {
  const token = getAdminToken();
  if (!token) {
    return { isAuthenticated: false, token: null, payload: null, reason: "NO_TOKEN" };
  }
  const payload = decodeJwtPayload(token);
  if (!payload) {
    return { isAuthenticated: false, token: null, payload: null, reason: "MALFORMED_TOKEN" };
  }
  const isRoleValid = payload.role === "admin" || payload.role === "super_admin";
  if (!isRoleValid) {
    return { isAuthenticated: false, token, payload, reason: "INVALID_ROLE" };
  }
  const hasSessionId = typeof payload.sessionId === "string" && payload.sessionId.trim().length > 0;
  if (!hasSessionId) {
    return { isAuthenticated: false, token, payload, reason: "SESSION_REQUIRED" };
  }
  const expired = isTokenExpired(token);
  if (expired) {
    return { isAuthenticated: false, token, payload, reason: "TOKEN_EXPIRED" };
  }
  return {
    isAuthenticated: true,
    token,
    payload,
    userId: payload.userId,
    role: payload.role,
    sessionId: payload.sessionId,
    expiresAt: payload.exp ? new Date(payload.exp * 1000) : null,
  };
};

/**
 * Authenticates an Administrator via username/email and password.
 * Persists token with mandatory sessionId and stores admin user metadata.
 */
export const loginAdmin = async ({ username, email, password }) => {
  const response = await api.post("/api/auth/login", { username, email, password });
  const data = response.data;
  if (data?.success && data?.token) {
    setAdminAuth(data.token);
    if (data.admin) {
      setStoredAdmin(data.admin);
    }
  }
  return data;
};

/**
 * Signs out an Administrator.
 * Calls backend POST /api/auth/logout with admin token to revoke session in DB.
 * Guarantees local admin auth state is purged in all cases (network error, 401, 500).
 * Never touches or clears unrelated ownerToken / ownerUser.
 */
export const logoutAdmin = async () => {
  const adminToken = getAdminToken();
  try {
    if (adminToken && !isTokenExpired(adminToken)) {
      await api.post(
        "/api/auth/logout",
        {},
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );
    }
  } catch (err) {
    // Fail-safe: even if server is unreachable or responds with error, local session must be cleaned
    console.warn("[Auth] Admin server logout notification encountered error:", err?.message || err);
  } finally {
    clearAdminAuth();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth_state_changed"));
    }
  }
  return { success: true };
};

/**
 * Signs out an Owner / Staff member.
 * Purges ownerToken and ownerUser without touching adminToken.
 */
export const logoutOwner = async () => {
  const ownerToken = getOwnerToken();
  try {
    if (ownerToken && !isTokenExpired(ownerToken)) {
      await api.post("/api/auth/logout", {}).catch(() => {});
    }
  } catch {
    // ignore
  } finally {
    clearOwnerAuth();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth_state_changed"));
    }
  }
  return { success: true };
};

export default {
  decodeJwtPayload,
  isTokenExpired,
  getAdminSession,
  loginAdmin,
  logoutAdmin,
  logoutOwner,
};
