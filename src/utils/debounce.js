/**
 * 防抖函数
 * @param {Function} func - 要进行防抖处理的函数
 * @param {number} delay - 延迟时间，单位毫秒
 * @returns {Function & { cancel: () => void }} - 带 cancel 方法的防抖函数
 */
const debounce = (func, delay) => {
  let timerId;

  const debounced = (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = undefined;
      func(...args);
    }, delay);
  };

  // 组件卸载或关键字变化时取消尚未执行的调用
  debounced.cancel = () => {
    clearTimeout(timerId);
    timerId = undefined;
  };

  return debounced;
};

export default debounce;
