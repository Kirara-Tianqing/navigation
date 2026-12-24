import test from "node:test";
import assert from "node:assert/strict";
import debounce from "../src/utils/debounce.js";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test("debounce 只执行最后一次调用，并支持 cancel", async () => {
  const calls = [];
  const run = debounce((value) => calls.push(value), 15);

  run(1);
  run(2);
  run(3);
  await wait(40);
  assert.deepEqual(calls, [3]);

  run(4);
  run.cancel();
  await wait(40);
  assert.deepEqual(calls, [3]);
});
