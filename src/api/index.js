import fetchJsonp from "fetch-jsonp";

/**
 * 获取搜索建议
 * https://suggestion.baidu.com
 * @param {String} keyWord - 搜索关键字
 */
export const getSearchSuggestions = async (keyWord) => {
  try {
    const encodedKeyword = encodeURIComponent(keyWord);
    const response = await fetchJsonp(`https://suggestion.baidu.com/su?wd=${encodedKeyword}`, {
      // 回调参数名由 fetch-jsonp 追加，不能同时在 URL 中写死 cb=jsonp
      jsonpCallback: "cb",
    });
    const data = await response.json();
    return Array.isArray(data?.s) ? data.s : [];
  } catch (error) {
    console.error("处理搜索建议发生错误：", error);
    return [];
  }
};
