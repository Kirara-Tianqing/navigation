import test from "node:test";
import assert from "node:assert/strict";
import identifyInput from "../src/utils/identifyInput.js";

test("identifyInput 识别网址、邮箱与普通文本", () => {
  assert.equal(identifyInput("https://example.com/a?b=1"), "url");
  assert.equal(identifyInput("example.com"), "url");
  assert.equal(identifyInput("127.0.0.1:8080"), "url");
  assert.equal(identifyInput("localhost:5173"), "url");
  assert.equal(identifyInput("user@example.com"), "email");
  assert.equal(identifyInput("hello world"), "text");
  assert.equal(identifyInput("javascript:alert(1)"), "text");
});
