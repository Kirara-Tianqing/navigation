import test from "node:test";
import assert from "node:assert/strict";
import { clearSiteStorage, SITE_STORAGE_KEYS } from "../src/utils/storage.js";

test("clearSiteStorage 只删除本站自己的 key", () => {
  const map = new Map([
    ["setData", "{}"],
    ["siteData", "{}"],
    ["statusData", "{}"],
    ["other-app-data", "keep"],
  ]);
  clearSiteStorage({ removeItem: (key) => map.delete(key) });
  assert.deepEqual([...map.keys()], ["other-app-data"]);
  assert.deepEqual(SITE_STORAGE_KEYS, ["setData", "siteData", "statusData"]);
});
