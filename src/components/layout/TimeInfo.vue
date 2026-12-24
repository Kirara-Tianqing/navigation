<template>
  <!-- 时间与日期 -->
  <div
    :class="['time-info', status.siteStatus, set.showLunar ? 'lunar' : null, set.timeStyle]"
    @click.stop
  >
    <div
      class="time"
      role="button"
      tabindex="0"
      aria-label="切换快捷方式面板"
      @click.stop="togglePanel"
      @keydown.enter.prevent="togglePanel"
      @keydown.space.prevent="togglePanel"
    >
      <img src="/favicon.png" alt="" aria-hidden="true" draggable="false" class="time-paw" />
      <span class="hour">{{ timeData.hour ?? "00" }}</span>
      <span class="separator" :key="set.showSeconds">:</span>
      <span class="minute">{{ timeData.minute ?? "00" }}</span>
      <Transition name="fade" mode="out-in">
        <span v-if="set.showSeconds" class="second">
          <span class="separator">:</span>
          <span class="second-num">{{ timeData.second ?? "00" }}</span>
        </span>
      </Transition>
      <template v-if="set.use12HourFormat">
        <span class="amPm">{{ timeData.amPm ?? "am" }}</span>
      </template>
    </div>
    <div v-if="set.showLunar" class="lunar">
      <span class="year">{{ timeData.lunar?.GanZhiYear }}</span>
      <span class="text">{{ timeData.lunar?.text }}</span>
    </div>
    <div class="date">
      <span class="month">{{ timeData.month ?? "0" }}</span>
      <span class="day">{{ timeData.day ?? "0" }}</span>
      <span class="weekday">{{ timeData.weekday ?? "星期八" }}</span>
    </div>
  </div>
</template>

<script setup>
import { getCurrentTime, loadLunarCalendar } from "@/utils/timeTools";
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { statusStore, setStore } from "@/stores";

const set = setStore();
const status = statusStore();

// 时间数据
const timeData = ref({});
let timeInterval = null;
let disposed = false;
let lunarRequestId = 0;

const togglePanel = () => {
  status.setSiteStatus(
    status.siteStatus !== "normal" && status.siteStatus !== "focus" ? "normal" : "box",
  );
};

// 更新时间
const updateTimeData = () => {
  timeData.value = getCurrentTime(set.showZeroTime, set.use12HourFormat, set.showLunar);
};

// 对齐到整秒刷新，避免 setInterval 累积漂移
const getNextTickDelay = () => {
  const now = Date.now();
  // 横向样式且开启显秒时才需要每秒刷新，其余情况对齐到分钟即可
  if (set.timeStyle === "one" && set.showSeconds) return 1000 - (now % 1000) + 5;
  return 60000 - (now % 60000) + 5;
};

const scheduleNextTick = () => {
  clearTimeout(timeInterval);
  timeInterval = setTimeout(() => {
    updateTimeData();
    scheduleNextTick();
  }, getNextTickDelay());
};

// 首次开启农历时再加载农历库，加载完成后补一次渲染
const ensureLunarLoaded = async () => {
  if (!set.showLunar) return;
  const requestId = ++lunarRequestId;
  await loadLunarCalendar();
  if (disposed || requestId !== lunarRequestId) return;
  updateTimeData();
};

// 页面不可见时暂停计时，回来后再刷新
const handleVisibilityChange = () => {
  if (document.hidden) {
    clearTimeout(timeInterval);
    timeInterval = null;
  } else {
    updateTimeData();
    scheduleNextTick();
  }
};

// 监听配置发生改变
watch(
  () => [set.showZeroTime, set.use12HourFormat],
  () => {
    updateTimeData();
  },
);

watch(
  () => set.showLunar,
  (showLunar) => {
    if (showLunar) ensureLunarLoaded();
    updateTimeData();
  },
);

watch(
  () => [set.showSeconds, set.timeStyle],
  () => {
    updateTimeData();
    if (!document.hidden) scheduleNextTick();
  },
);

onMounted(() => {
  updateTimeData();
  ensureLunarLoaded();
  if (!document.hidden) scheduleNextTick();
  document.addEventListener("visibilitychange", handleVisibilityChange);
});

onBeforeUnmount(() => {
  disposed = true;
  clearTimeout(timeInterval);
  document.removeEventListener("visibilitychange", handleVisibilityChange);
});
</script>

<style lang="scss" scoped>
.time-info {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
  transform: translateY(-140px);
  color: var(--main-text-color);
  animation: fade-time-in 0.6s cubic-bezier(0.21, 0.78, 0.36, 1);
  transition:
    transform 0.3s,
    opacity 0.5s,
    margin-bottom 0.3s;
  z-index: 1;
  .time {
    position: relative;
    z-index: 0;
    cursor: pointer;
    font-size: 3rem;
    margin: 6px 0px;
    text-shadow: var(--main-text-shadow);
    transition: transform 0.3s;
    .time-paw {
      position: absolute;
      top: 50%;
      left: 50%;
      width: clamp(220px, 20vw, 320px);
      height: auto;
      transform: translate(-50%, -50%);
      opacity: 0.16;
      pointer-events: none;
      user-select: none;
      z-index: -1;
    }
    .separator {
      opacity: 0.8;
      font-size: 2.8rem;
      display: inline-block;
      margin: 0 5px;
      transform: translateY(-4px);
      animation: separator-breathe 0.7s infinite alternate;
    }
    .amPm {
      font-size: 1rem;
      opacity: 0.6;
      margin-left: 6px;
    }
    &:hover {
      transform: scale(1.08);
    }
    &:active {
      transform: scale(1);
    }
  }
  .date {
    font-size: 1.15rem;
    opacity: 0.8;
    margin: 4px 0px;
    text-shadow: var(--main-text-shadow);
    .month {
      &::after {
        margin: 0 4px;
        content: "月";
      }
    }
    .day {
      &::after {
        margin: 0 8px 0 4px;
        content: "日";
      }
    }
  }
  .lunar {
    font-size: 0.9rem;
    opacity: 0.6;
    text-shadow: var(--main-text-shadow);
    .year {
      &::after {
        margin-right: 4px;
        content: "年";
      }
    }
  }
  &.focus {
    transform: translateY(-180px);
    // transform: translateY(-24vh);
  }
  &.box,
  &.set {
    // transform: translateY(-220px);
    transform: translateY(-34vh);
    @media (max-width: 478px) {
      transform: translateY(-32vh);
    }
  }
  &.lunar {
    margin-bottom: 50px;
  }
  &.two {
    padding-bottom: 60px;
    .time {
      display: flex;
      flex-direction: column;
      align-items: center;
      span {
        line-height: normal;
      }
      .separator,
      .second {
        display: none;
      }
      .hour {
        &::after {
          content: "/";
          font-size: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 0;
          opacity: 0.4;
          transform: rotate(50deg);
          margin: 12px 0;
        }
      }
    }
  }
}
</style>
