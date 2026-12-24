<template>
  <!-- 搜索框 -->
  <div
    :class="[
      'search-input',
      set.smallInput ? 'small' : null,
      status.siteStatus === 'focus' ? 'focus' : null,
    ]"
    @click.stop
  >
    <!-- 搜索框遮罩 -->
    <div
      v-if="status.siteStatus === 'focus'"
      class="mask"
      @click="closeSearchInput(false)"
      @contextmenu.stop="
        (event) => {
          event.preventDefault();
        }
      "
    />
    <!-- 主搜索框 -->
    <div class="all">
      <button
        type="button"
        class="engine"
        title="切换搜索引擎"
        aria-label="切换搜索引擎"
        @click="changeEngine"
      >
        <Transition name="fade" mode="out-in">
          <SvgIcon
            :iconName="`icon-${
              set.searchEngine !== 'custom' ? defaultEngine[set.searchEngine]?.icon : 'custom'
            }`"
            :key="set.searchEngine"
          />
        </Transition>
      </button>
      <input
        class="input"
        id="main-input"
        ref="searchInputRef"
        type="text"
        aria-label="搜索"
        title="请输入搜索内容"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        enterkeyhint="search"
        :placeholder="inputTip"
        v-model="status.searchInputValue"
        @focus="status.setSiteStatus('focus')"
        @click.stop="status.setEngineChangeStatus(false)"
        @keydown.stop="pressKeyboard"
      />
      <button
        type="button"
        class="go"
        title="搜索"
        aria-label="搜索"
        @click="toSearch(status.searchInputValue)"
      >
        <SvgIcon iconName="icon-search" className="search" />
      </button>
    </div>
    <!-- 搜索引擎切换 -->
    <SearchEngine />
    <!-- 搜索建议 -->
    <Suggestions
      ref="suggestionsRef"
      :keyWord="status.searchInputValue"
      @toSearch="toSearch"
      @changeInput="status.setSearchInputValue"
    />
  </div>
</template>

<script setup>
import { nextTick, onMounted, ref } from "vue";
import { statusStore, setStore } from "@/stores";
import SearchEngine from "@/components/search/SearchEngine.vue";
import Suggestions from "@/components/search/Suggestions.vue";
import defaultEngine from "@/assets/defaultEngine.json";
import { normalizeHttpUrl, openUrl } from "@/utils/urlTools";

const set = setStore();
const status = statusStore();

// 搜索框配置
const inputTip = import.meta.env.VITE_INPUT_TIP ?? "想要搜点什么";

// 搜索框数据
const searchInputRef = ref(null);

// 搜索建议子组件
const suggestionsRef = ref(null);

// 关闭搜索框
const closeSearchInput = (check = false) => {
  if (check && !set.autoInputBlur) {
    status.setSiteStatus("focus");
  } else {
    status.setSearchInputValue("");
    status.setSiteStatus("normal");
    searchInputRef.value?.blur();
  }
  status.setEngineChangeStatus(false);
};

// 前往搜索
const toSearch = (val, type = 1) => {
  const searchValue = String(val ?? "").trim();
  // 是否为空
  if (searchValue) {
    const searchFormat = encodeURIComponent(searchValue);
    let targetUrl = "";
    let allowMailto = false;
    switch (type) {
      // 默认搜索
      case 1: {
        if (set.searchEngine === "custom") {
          targetUrl = set.customEngineUrl ? set.customEngineUrl + searchFormat : "";
        } else {
          const engine = defaultEngine[set.searchEngine] ?? defaultEngine.baidu;
          targetUrl = engine.url + searchFormat;
        }
        break;
      }
      // 快捷翻译
      case 2: {
        const hasTranslation = defaultEngine[set.searchEngine]?.translation;
        targetUrl = hasTranslation
          ? hasTranslation + searchFormat
          : `https://fanyi.baidu.com/#en/zh/${searchFormat}`;
        break;
      }
      // 电子邮件
      case 3:
        targetUrl = `mailto:${searchValue}`;
        allowMailto = true;
        break;
      // 直接访问
      case 4: {
        targetUrl = normalizeHttpUrl(searchValue);
        break;
      }
      default:
        break;
    }

    if (!targetUrl) {
      $message.warning(
        type === 4 ? "请输入正确的网址" : "当前搜索引擎配置无效，请重新选择搜索引擎",
      );
      return;
    }
    if (!openUrl(targetUrl, set.urlJumpType, { allowMailto })) {
      $message.error("链接无效，无法打开");
      return;
    }
    closeSearchInput(true);
  } else {
    if (status.siteStatus === "focus") {
      $message.info("请输入搜索内容", { duration: 1500 });
    }
    status.setSiteStatus("focus");
    searchInputRef.value?.focus();
  }
};

// 键盘事件
const pressKeyboard = (event) => {
  // 输入法组字中的回车交给输入法处理，不触发搜索
  if (event.isComposing) return;

  if (event.key === "Escape") {
    event.preventDefault();
    if (status.engineChangeStatus) {
      status.setEngineChangeStatus(false);
      return;
    }
    closeSearchInput(false);
    return;
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    suggestionsRef.value?.keyboardEvents(event);
    return;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    toSearch(status.searchInputValue, 1);
  }
};

// 更换搜索引擎
const changeEngine = () => {
  status.setSiteStatus("focus", false);
  status.setEngineChangeStatus(!status.engineChangeStatus);
};

onMounted(() => {
  if (!set.autoFocus) return;
  nextTick(() => {
    status.setSiteStatus("focus");
    searchInputRef.value?.focus();
  });
});
</script>

<style lang="scss" scoped>
.search-input {
  position: absolute;
  display: flex;
  flex-direction: row;
  align-items: center;
  max-width: 680px;
  width: calc(100% - 60px);
  transition: width 0.35s linear;
  .mask {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
  }
  .all {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    height: 42px;
    width: 100%;
    border-radius: 30px;
    color: var(--main-text-color);
    background-color: var(--main-background-color);
    backdrop-filter: blur(10px);
    opacity: 1;
    animation: fade-up-in 0.7s cubic-bezier(0.37, 0.99, 0.36, 1);
    transition:
      transform 0.3s,
      background-color 0.3s,
      opacity 0.5s;
    z-index: 1;
    .input {
      display: flex;
      justify-content: center;
      height: 100%;
      width: 100%;
      padding: 0;
      margin: 0;
      border: none;
      outline: none;
      background: none;
      font-size: 16px;
      color: var(--main-text-color);
      &::placeholder {
        width: 100%;
        text-align: center;
        color: var(--main-text-color);
        letter-spacing: 2px;
        transition: opacity 0.3s;
      }
    }
    .engine,
    .go {
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      width: 64px;
      padding: 0;
      border: none;
      background: transparent;
      font: inherit;
      font-size: 20px;
      border-radius: 30px;
      transition:
        background-color 0.3s,
        opacity 0.3s;
      &:hover {
        background-color: var(--main-background-color);
      }
      @media (max-width: 520px) {
        font-size: 18px;
      }
    }
  }
  &.small {
    width: 260px;
    .all {
      .engine,
      .go {
        opacity: 0;
      }
      .input {
        &::placeholder {
          opacity: 0.6;
        }
      }
      &.focus {
        .engine,
        .go {
          opacity: 1;
        }
      }
    }
    &:hover {
      // width: calc(100% - 60px);
      .all {
        .input {
          &::placeholder {
            opacity: 1;
          }
        }
      }
    }
  }
  &.focus {
    width: calc(100% - 60px);
    .all {
      transform: translateY(-60px);
      background-color: var(--main-input-hover-color);
      .input {
        color: var(--main-text-hover-color);
        &::placeholder {
          opacity: 0;
        }
      }
      .engine,
      .go,
      .delete {
        opacity: 1;
        color: var(--main-text-hover-color);
      }
    }
  }
}
</style>
