import test from "node:test";
import assert from "node:assert/strict";
import { getCurrentTime } from "../src/utils/timeTools.js";

test("getCurrentTime 格式化日期与 24 小时制时间", () => {
  const time = getCurrentTime(true, false, false, new Date(2026, 0, 5, 9, 7, 3));
  assert.equal(time.year, 2026);
  assert.equal(time.month, 1);
  assert.equal(time.day, "05");
  assert.equal(time.hour, "09");
  assert.equal(time.minute, "07");
  assert.equal(time.second, "03");
  assert.equal(time.weekday, "周一");
  assert.equal(time.amPm, "");
  assert.equal(time.lunar, null);
});

test("getCurrentTime 支持 12 小时制与不补零", () => {
  const midnight = getCurrentTime(false, true, false, new Date(2026, 0, 5, 0, 7, 3));
  assert.equal(midnight.hour, 12);
  assert.equal(midnight.amPm, "AM");

  const afternoon = getCurrentTime(false, true, false, new Date(2026, 0, 5, 15, 7, 3));
  assert.equal(afternoon.hour, 3);
  assert.equal(afternoon.amPm, "PM");
});
