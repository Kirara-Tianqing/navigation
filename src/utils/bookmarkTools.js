import { isHttpUrlInput, normalizeHttpUrl } from "./urlTools.js";

export const MAX_SHORTCUTS = 500;
export const MAX_SHORTCUT_NAME_LENGTH = 14;
export const BOOKMARK_FILENAME = "SNav导航文件.html";

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * 生成浏览器可导入的 Netscape 书签 HTML。
 * @param {{ name: string, url: string }[]} shortcuts
 * @returns {string}
 */
export const buildBookmarkHtml = (shortcuts = []) => {
  const items = shortcuts
    .map((item) => `<DT><A HREF="${escapeHtml(item.url)}">${escapeHtml(item.name)}</A>\n`)
    .join("");

  return `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<meta http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'none'; img-src data: *; object-src 'none'"></meta>
<TITLE>Bookmarks</TITLE>
<H1>SNav导航文件</H1>
<DL><p>
    <DT><H3 ADD_DATE="1716991740" LAST_MODIFIED="1716991740">SNav导航文件</H3>
    <DL><p>
${items}    </DL><p>
</DL>
`;
};

/**
 * 解析浏览器书签 HTML，过滤无效/重复项并限制最大条数。
 * 仅允许 http(s) 链接；名称会按表单上限截断。
 * @param {string} html
 * @param {{ id: number, name: string, url: string }[]} [existingShortcuts]
 */
export const parseBookmarkHtml = (html, existingShortcuts = []) => {
  const doc = new DOMParser().parseFromString(String(html ?? ""), "text/html");
  const anchors = Array.from(doc.querySelectorAll("a"));
  const nextId =
    existingShortcuts.reduce((max, item) => {
      const id = Number(item.id);
      return Number.isFinite(id) && id > max ? id : max;
    }, -1) + 1;

  const names = new Set(existingShortcuts.map((item) => item.name));
  const urls = new Set(existingShortcuts.map((item) => item.url));
  const added = [];
  let skippedCount = 0;
  let limitedCount = 0;

  for (const anchor of anchors) {
    const rawName = anchor.textContent?.trim();
    const rawUrl = anchor.getAttribute("href")?.trim();
    if (!rawName || !rawUrl || !isHttpUrlInput(rawUrl)) {
      skippedCount++;
      continue;
    }

    const name = rawName.slice(0, MAX_SHORTCUT_NAME_LENGTH);
    const url = normalizeHttpUrl(rawUrl);
    if (!url || names.has(name) || urls.has(url)) {
      skippedCount++;
      continue;
    }

    if (existingShortcuts.length + added.length >= MAX_SHORTCUTS) {
      limitedCount++;
      continue;
    }

    added.push({ id: nextId + added.length, name, url });
    names.add(name);
    urls.add(url);
  }

  return {
    total: anchors.length,
    added,
    addedCount: added.length,
    skippedCount,
    limitedCount,
  };
};
