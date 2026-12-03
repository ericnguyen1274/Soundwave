const API_BASE = "http://localhost:8081/api/auth";

const ACCESS_TOKEN_KEY = "soundwave_access_token";
const REFRESH_TOKEN_KEY = "soundwave_refresh_token";
const LEGACY_ACCESS_TOKEN_KEY = "melodicity_access_token";
const LEGACY_REFRESH_TOKEN_KEY = "melodicity_refresh_token";

function readMigratedToken(key, legacyKey) {
  const token = window.localStorage.getItem(key);
  if (token !== null) return token;

  const legacyToken = window.localStorage.getItem(legacyKey);
  if (legacyToken !== null) {
    window.localStorage.setItem(key, legacyToken);
    window.localStorage.removeItem(legacyKey);
  }
  return legacyToken;
}

export function getAccessToken() {
  if (typeof window === "undefined") return null;
  return readMigratedToken(ACCESS_TOKEN_KEY, LEGACY_ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  if (typeof window === "undefined") return null;
  return readMigratedToken(REFRESH_TOKEN_KEY, LEGACY_REFRESH_TOKEN_KEY);
}

function setTokens({ accessToken, refreshToken }) {
  window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function logout() {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.localStorage.removeItem(LEGACY_ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY);
}

async function handleResponse(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message || `Loi API (HTTP ${res.status})`);
  }
  return res.json();
}

export async function register({ email, password, name }) {
  const res = await fetch(`${API_BASE}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name }),
  });
  const data = await handleResponse(res);
  setTokens(data);
  return data.user;
}

export async function login({ email, password }) {
  const res = await fetch(`${API_BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await handleResponse(res);
  setTokens(data);
  return data.user;
}

/** Goi /api/auth/me bang access token dang luu - dung de kiem tra "con dang nhap khong" luc load app. */
export async function getCurrentUser() {
  const token = getAccessToken();
  if (!token) throw new Error("Chua dang nhap.");
  const res = await fetch(`${API_BASE}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
}