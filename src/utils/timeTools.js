// 农历库按需加载：只有开启“显示农历”时才下载对应 chunk
let lunarCalendar = null;
let lunarLoadPromise = null;
let cachedLunarDateKey = "";
let cachedLunarInfo = null;

/**
 * 动态加载 lunar-calendar；失败时允许下次重试。
 * @returns {Promise<object | null>}
 */
export const loadLunarCalendar = () => {
  if (lunarCalendar) return Promise.resolve(lunarCalendar);
  if (!lunarLoadPromise) {
    lunarLoadPromise = import("lunar-calendar")
      .then((module) => {
        lunarCalendar = module.default ?? module;
        return lunarCalendar;
      })
      .catch((error) => {
        console.error("农历数据加载失败：", error);
        lunarLoadPromise = null;
        return null;
      });
  }
  return lunarLoadPromise;
};

/**
 * 获取指定日期的农历信息；农历库未加载时返回 null。
 * 同一天内复用缓存，避免每秒重复计算。
 * @param {Date} time
 */
export const getLunarInfo = (time) => {
  if (!lunarCalendar) return null;
  const dateKey = `${time.getFullYear()}-${time.getMonth() + 1}-${time.getDate()}`;
  if (cachedLunarDateKey === dateKey) return cachedLunarInfo;

  try {
    const lunar = lunarCalendar.solarToLunar(
      time.getFullYear(),
      time.getMonth() + 1,
      time.getDate(),
    );
    cachedLunarDateKey = dateKey;
    cachedLunarInfo = {
      data: lunar,
      year: lunar.lunarYear,
      month: lunar.lunarMonthName,
      day: lunar.lunarDayName,
      GanZhiYear: lunar.GanZhiYear,
      GanZhiMonth: lunar.GanZhiMonth,
      GanZhiDay: lunar.GanZhiDay,
      text: lunar.lunarMonthName + lunar.lunarDayName,
    };
    return cachedLunarInfo;
  } catch (error) {
    console.error("农历获取出错：" + error);
    return null;
  }
};

/**
 * 获取当前时间
 * @param {boolean} [ShowZero=true] - 小时不足 10 时是否补 0
 * @param {boolean} [Use12Hour=false] - 是否使用 12 小时制
 * @param {boolean} [includeLunar=true] - 是否附带农历（农历库未加载时为 null）
 * @param {Date} [time=new Date()] - 可注入的时间，便于测试
 * @returns {Object} 时间对象
 */
export const getCurrentTime = (
  ShowZero = true,
  Use12Hour = false,
  includeLunar = true,
  time = new Date(),
) => {
  try {
    // 格式化
    const formatTime = (value) => (value < 10 ? "0" + value : value);
    const format12Hour = (hour) => (hour % 12 === 0 ? 12 : hour % 12);
    const getAmPm = (hour) => (hour >= 12 ? "PM" : "AM");
    // 处理时间
    const year = time.getFullYear();
    const month = time.getMonth() + 1;
    const day = formatTime(time.getDate());
    // 处理时钟
    let hour = ShowZero ? formatTime(time.getHours()) : time.getHours();
    let amPm = "";
    if (Use12Hour) {
      hour = format12Hour(hour);
      amPm = getAmPm(time.getHours());
    }
    const minute = formatTime(time.getMinutes());
    const second = formatTime(time.getSeconds());
    const weekdayArr = ["日", "一", "二", "三", "四", "五", "六"];
    const weekday = "周" + weekdayArr[time.getDay()];

    return {
      year,
      month,
      day,
      hour,
      minute,
      second,
      weekday,
      amPm,
      lunar: includeLunar ? getLunarInfo(time) : null,
    };
  } catch (error) {
    console.error("时间获取出错：" + error);
    return {};
  }
};
