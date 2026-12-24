const SCHEME_RE = /^([a-z][a-z0-9+.-]*):/i;
const HOST_PORT_RE = /^[a-z0-9.-]+:\d+(?:[/?#]|$)/i;
const IPV4_RE = /^(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?(?:[/?#].*)?$/;
const LOCALHOST_RE = /^localhost(?::\d+)?(?:[/?#].*)?$/i;
const DOMAIN_RE = /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#].*)?$/i;

/**
 * 把用户输入规范成 http(s) URL；非法或非 http(s) 协议返回空字符串。
 * 支持 example.com、localhost:3000、127.0.0.1:8080 以及显式 http(s) 链接。
 * @param {unknown} value
 * @returns {string}
 */
export const normalizeHttpUrl = (value) => {
  const raw = String(value ?? "").trim();
  if (!raw) return "";

  let candidate = raw;
  const scheme = SCHEME_RE.exec(raw)?.[1]?.toLowerCase();
  if (scheme !== "http" && scheme !== "https") {
    if (scheme && !HOST_PORT_RE.test(raw)) return "";
    candidate = `https://${raw.replace(/^\/\//, "")}`;
  }

  try {
    const url = new URL(candidate);
    if ((url.protocol !== "http:" && url.protocol !== "https:") || !url.hostname) return "";
    return url.href;
  } catch {
    return "";
  }
};

/**
 * 判断输入是否像一个可访问的 http(s) 地址。
 * 比 normalizeHttpUrl 更严格：不接受没有协议、也没有域名/端口特征的纯单词。
 * @param {unknown} value
 * @returns {boolean}
 */
export const isHttpUrlInput = (value) => {
  const raw = String(value ?? "").trim();
  if (!raw) return false;
  const looksLikeUrl =
    /^https?:\/\//i.test(raw) ||
    /^\/\/[^/\s]+/.test(raw) ||
    IPV4_RE.test(raw) ||
    LOCALHOST_RE.test(raw) ||
    DOMAIN_RE.test(raw);
  return looksLikeUrl && Boolean(normalizeHttpUrl(raw));
};

/**
 * 统一跳转入口，新窗口打开时始终带上 noopener,noreferrer。
 * @param {unknown} value
 * @param {"open" | "href"} [jumpType]
 * @param {{ allowMailto?: boolean }} [options]
 * @returns {boolean}
 */
export const openUrl = (value, jumpType = "open", { allowMailto = false } = {}) => {
  const raw = String(value ?? "").trim();
  let target = normalizeHttpUrl(raw);
  if (!target && allowMailto && /^mailto:/i.test(raw)) target = raw;
  if (!target) return false;

  if (jumpType === "href") {
    window.location.href = target;
  } else {
    window.open(target, "_blank", "noopener,noreferrer");
  }
  return true;
};
