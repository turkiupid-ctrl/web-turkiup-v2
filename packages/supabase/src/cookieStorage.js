const COOKIE_PREFIX = "turkiup-auth";
const CHUNK_SIZE = 3500;
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

const canUseSharedCookie = () =>
  typeof window !== "undefined" && window.location.hostname.endsWith(".turkiup.id");

const getCookieOptions = () => `; Path=/; Domain=.turkiup.id; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;

function readCookies() {
  return document.cookie.split("; ").reduce((result, item) => {
    const separator = item.indexOf("=");
    if (separator === -1) return result;
    result[item.slice(0, separator)] = decodeURIComponent(item.slice(separator + 1));
    return result;
  }, {});
}

export const sharedCookieStorage = {
  getItem(key) {
    if (!canUseSharedCookie()) return window.localStorage.getItem(key);
    const cookies = readCookies();
    const count = Number(cookies[`${COOKIE_PREFIX}:${key}:count`] || 0);
    if (!count) return cookies[`${COOKIE_PREFIX}:${key}`] || null;
    let value = "";
    for (let index = 0; index < count; index += 1) value += cookies[`${COOKIE_PREFIX}:${key}:${index}`] || "";
    return value || null;
  },
  setItem(key, value) {
    if (!canUseSharedCookie()) {
      window.localStorage.setItem(key, value);
      return;
    }
    this.removeItem(key);
    const chunks = value.match(new RegExp(`.{1,${CHUNK_SIZE}}`, "g")) || [value];
    if (chunks.length === 1) {
      document.cookie = `${COOKIE_PREFIX}:${key}=${encodeURIComponent(value)}${getCookieOptions()}`;
      return;
    }
    document.cookie = `${COOKIE_PREFIX}:${key}:count=${chunks.length}${getCookieOptions()}`;
    chunks.forEach((chunk, index) => {
      document.cookie = `${COOKIE_PREFIX}:${key}:${index}=${encodeURIComponent(chunk)}${getCookieOptions()}`;
    });
  },
  removeItem(key) {
    if (!canUseSharedCookie()) {
      window.localStorage.removeItem(key);
      return;
    }
    const cookies = readCookies();
    const count = Number(cookies[`${COOKIE_PREFIX}:${key}:count`] || 0);
    const expired = "; Path=/; Domain=.turkiup.id; Max-Age=0; SameSite=Lax";
    document.cookie = `${COOKIE_PREFIX}:${key}=;${expired}`;
    document.cookie = `${COOKIE_PREFIX}:${key}:count=;${expired}`;
    for (let index = 0; index < count; index += 1) document.cookie = `${COOKIE_PREFIX}:${key}:${index}=;${expired}`;
  },
};
