import test from "node:test";
import assert from "node:assert/strict";
import { buildBookmarkHtml } from "../src/utils/bookmarkTools.js";

test("buildBookmarkHtml 生成书签格式并转义 HTML", () => {
  const html = buildBookmarkHtml([{ name: 'A & <B> "x"', url: 'https://example.com/?a=1&b="2"' }]);
  assert.match(html, /<!DOCTYPE NETSCAPE-Bookmark-file-1>/);
  assert.match(html, /A &amp; &lt;B&gt; &quot;x&quot;/);
  assert.match(html, /HREF="https:\/\/example\.com\/\?a=1&amp;b=&quot;2&quot;"/);
  assert.doesNotMatch(html, /<script/i);
});

test("buildBookmarkHtml 支持空列表", () => {
  const html = buildBookmarkHtml([]);
  assert.match(html, /<DL><p>/);
  assert.doesNotMatch(html, /<A HREF/);
});
