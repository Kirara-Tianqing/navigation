<template>
  <Provider>
    <!-- 壁纸 -->
    <Cover @loadComplete="loadComplete" />
    <!-- 主界面 -->
    <Transition name="fade" mode="out-in">
      <main
        v-if="status.imgLoadStatus"
        tabindex="0"
        id="main"
        :class="`main-${status.siteStatus}`"
        :style="{ pointerEvents: mainClickable ? 'auto' : 'none' }"
        @click="status.setSiteStatus('normal')"
        @contextmenu="mainContextmenu"
        @keydown="mainPressKeyboard"
      >
        <TimeInfo />
        <SearchInp @contextmenu.stop />
        <AllFunc @contextmenu.stop />
        <Footer />
        <!-- 状态切换 -->
        <Transition name="fade">
          <div
            class="all-controls"
            v-show="status.siteStatus !== 'focus' && status.siteStatus !== 'normal'"
          >
            <button
              type="button"
              class="change-status"
              :title="status.siteStatus !== 'set' ? '设置' : '首页'"
              :aria-label="status.siteStatus !== 'set' ? '打开设置' : '返回首页'"
              @click.stop="status.setSiteStatus(status.siteStatus !== 'set' ? 'set' : 'normal')"
            >
              <Transition name="fade" mode="out-in">
                <SvgIcon
                  :iconName="`icon-${status.siteStatus !== 'set' ? 'setting' : 'home'}`"
                  :key="status.siteStatus !== 'set' ? 'setting' : 'home'"
                />
              </Transition>
            </button>
          </div>
        </Transition>
      </main>
      <LoadingScreen v-else />
    </Transition>
  </Provider>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import { statusStore, setStore } from "@/stores";
import Provider from "@/components/common/Provider.vue";
import Cover from "@/components/layout/Cover.vue";
import LoadingScreen from "@/components/layout/LoadingScreen.vue";
import TimeInfo from "@/components/layout/TimeInfo.vue";
import SearchInp from "@/components/search/SearchInp.vue";
import AllFunc from "@/components/panel/AllFunc.vue";
import Footer from "@/components/layout/Footer.vue";

const set = setStore();
const status = statusStore();
const mainClickable = ref(false);

// 鼠标右键
const mainContextmenu = (event) => {
  event.preventDefault();
  status.setSiteStatus("box");
};

// 加载完成事件：沿用原版节奏，主界面动画结束后再允许交互
const loadComplete = () => {
  nextTick().then(() => {
    mainClickable.value = true;
  });
};

// 全局键盘事件
const mainPressKeyboard = (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    status.setEngineChangeStatus(false);
    status.setSiteStatus("normal");
    return;
  }
  // 只有在 main 自身获得焦点时，回车才聚焦搜索框，避免劫持内部按钮的回车
  if (event.key === "Enter" && event.target === event.currentTarget) {
    event.preventDefault();
    status.setSiteStatus("focus");
    document.getElementById("main-input")?.focus();
  }
};

// 根据主题类别更改
const changeThemeType = (val) => {
  const htmlElement = document.querySelector("html");
  const themeType = val === "light" ? "light" : "dark";
  htmlElement.setAttribute("theme", themeType);
};

// 监听颜色变化
watch(
  () => set.themeType,
  (val) => changeThemeType(val),
  { immediate: true },
);
</script>

<style lang="scss" scoped>
#main {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  &.main-normal,
  &.main-focus {
    .main-box {
      opacity: 0;
      margin-top: 0;
      transform: scale(0.35);
      pointer-events: none;
    }
  }
  &.main-box,
  &.main-set {
    .main-box {
      opacity: 1;
      margin-top: 20vh;
      transform: scale(1);
      visibility: visible;
      @media (max-width: 478px) {
        margin-top: 22vh;
      }
    }
    .search-input {
      :deep(.all) {
        opacity: 0;
        width: 0;
        visibility: hidden;
      }
    }
  }
  .all-controls {
    position: fixed;
    width: 100%;
    top: 0;
    padding: 10px;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-end;
    box-sizing: border-box;
    .change-status {
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26px;
      padding: 8px;
      border: none;
      border-radius: 16px;
      background: transparent;
      font-family: inherit;
      color: var(--main-text-color);
      z-index: 1;
      transition:
        opacity 0.3s,
        background-color 0.3s,
        transform 0.3s;
      &:hover {
        backdrop-filter: blur(20px);
        background-color: var(--main-background-light-color);
        color: var(--cute-pink);
        transform: translateY(-1px);
      }
      &:active {
        transform: scale(0.95);
      }
    }
  }
}
</style>
