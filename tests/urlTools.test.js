import test from "node:test";
import assert from "node:assert/strict";
import { isHttpUrlInput, normalizeHttpUrl } from "../src/utils/urlTools.js";

test("normalizeHttpUrl 补全协议并规范化地址", () => {
  assert.equal(normalizeHttpUrl("example.com"), "https://example.com/");
  assert.equal(normalizeHttpUrl("localhost:3000/path"), "https://localhost:3000/path");
  assert.equal(normalizeHttpUrl("127.0.0.1:8080"), "https://127.0.0.1:8080/");
  assert.equal(normalizeHttpUrl("  http://example.com/a?b=1  "), "http://example.com/a?b=1");
  assert.equal(normalizeHttpUrl("//example.com/x"), "https://example.com/x");
});

test("normalizeHttpUrl 拒绝非 http(s) 协议和空输入", () => {
  assert.equal(normalizeHttpUrl(""), "");
  assert.equal(normalizeHttpUrl(null), "");
  assert.equal(normalizeHttpUrl("javascript:alert(1)"), "");
  assert.equal(normalizeHttpUrl("data:text/html,hi"), "");
  assert.equal(normalizeHttpUrl("mailto:a@b.com"), "");
  assert.equal(normalizeHttpUrl("https://"), "");
});

test("isHttpUrlInput 区分网址与普通单词", () => {
  assert.equal(isHttpUrlInput("https://example.com"), true);
  assert.equal(isHttpUrlInput("www.example.com"), true);
  assert.equal(isHttpUrlInput("localhost:5173"), true);
  assert.equal(isHttpUrlInput("hello"), false);
  assert.equal(isHttpUrlInput("hello world"), false);
  assert.equal(isHttpUrlInput("user@example.com"), false);
  assert.equal(isHttpUrlInput("javascript:alert(1)"), false);
});
