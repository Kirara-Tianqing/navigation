export const SITE_STORAGE_KEYS = Object.freeze(["setData", "siteData", "statusData"]);

/**
 * 只清理本项目自己的 localStorage key，避免误伤同域名下的其他应用。
 * @param {Storage} [storage]
 */
export const clearSiteStorage = (storage = window.localStorage) => {
  for (const key of SITE_STORAGE_KEYS) {
    try {
      storage.removeItem(key);
    } catch (error) {
      console.error(`清理本地数据失败：${key}`, error);
    }
  }
};
