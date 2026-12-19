const configuredAppUrls = (process.env.REACT_APP_ALLOWED_APP_URLS || "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

export const getCurrentAppUrl = () =>
  process.env.REACT_APP_APP_URL || window.location.origin;

export const getSafeRedirect = (value, fallback = getCurrentAppUrl()) => {
  try {
    const url = new URL(value || fallback, window.location.origin);
    const allowedOrigins = [window.location.origin, ...configuredAppUrls]
      .map((entry) => new URL(entry).origin);
    if (allowedOrigins.includes(url.origin)) return url.toString();
  } catch {
    // Ignore malformed or untrusted redirect values.
  }
  return fallback;
};

export const getAuthRedirectUrl = (targetUrl = getCurrentAppUrl()) => {
  const authUrl = process.env.REACT_APP_AUTH_URL;
  if (!authUrl) return getSafeRedirect(targetUrl);
  const redirect = encodeURIComponent(getSafeRedirect(targetUrl));
  return `${authUrl.replace(/\/$/, "")}/login?redirect=${redirect}`;
};

export const getPostLoginRedirect = (search, fallback = getCurrentAppUrl()) => {
  const params = new URLSearchParams(search || window.location.search);
  return getSafeRedirect(params.get("redirect"), fallback);
};

export const getAllowedAuthOrigins = () => [window.location.origin, ...configuredAppUrls]
  .map((entry) => new URL(entry).origin);

export const openAuthCenter = (targetUrl = getCurrentAppUrl()) => {
  const authUrl = process.env.REACT_APP_AUTH_URL;
  if (!authUrl) return null;
  const url = `${authUrl.replace(/\/$/, "")}/?redirect=${encodeURIComponent(getSafeRedirect(targetUrl))}&sourceOrigin=${encodeURIComponent(window.location.origin)}`;
  return window.open(url, "turkiup-auth", "width=480,height=720,resizable=yes");
};

