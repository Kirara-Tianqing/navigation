<template>
  <Transition name="fadeDown" mode="out-in">
    <div
      v-if="
        set.showSuggestions &&
        searchKeyword !== null &&
        status.siteStatus === 'focus' &&
        !status.engineChangeStatus
      "
      class="suggestions"
      :style="{ height: `${suggestionsHeights}px` }"
    >
      <n-scrollbar style="max-height: 45vh">
        <!-- 快捷操作 -->
        <Transition
          name="fade"
          mode="out-in"
          @after-enter="changeSuggestionsHeights"
          @after-leave="changeSuggestionsHeights"
        >
          <div v-if="searchKeyword !== null" class="special-result" ref="specialallResultsRef">
            <!-- 快捷翻译 -->
            <button
              v-if="searchKeywordType === 'text'"
              type="button"
              class="s-result"
              @click.stop="toSearch(keyWord, 2)"
            >
              <SvgIcon iconName="icon-translation-two" />
              <span class="text">快捷翻译：{{ keyWord }}</span>
            </button>
            <!-- 直接访问 -->
            <button
              v-else
              type="button"
              class="s-result"
              @click.stop="toSearch(searchKeyword, searchKeywordType === 'email' ? 3 : 4)"
            >
              <SvgIcon :iconName="`icon-${searchKeywordType === 'email' ? 'email' : 'link'}`" />
              <span class="text">
                {{ searchKeywordType === "email" ? "发送邮件至" : "直接访问" }}：{{ searchKeyword }}
              </span>
            </button>
          </div>
        </Transition>
        <!-- 搜索建议 -->
        <Transition
          name="fade"
          mode="out-in"
          @after-enter="changeSuggestionsHeights"
          @after-leave="changeSuggestionsHeights"
        >
          <div v-if="searchSuggestionsData.length" class="all-result" ref="allResultsRef">
            <button
              v-for="(item, index) in searchSuggestionsData"
              :key="`${item}-${index}`"
              type="button"
              class="s-result"
              :class="{ focus: index === activeIndex }"
              @click.stop="toSearch(item, 1)"
              @mouseenter="activeIndex = index"
            >
              <SvgIcon iconName="icon-search" className="search" />
              <span class="text">{{ item }}</span>
            </button>
          </div>
        </Transition>
      </n-scrollbar>
    </div>
  </Transition>
</template>

<script setup>
import { NScrollbar } from "naive-ui";
import { nextTick, onBeforeUnmount, ref, watch } from "vue";
import { statusStore, setStore } from "@/stores";
import { getSearchSuggestions } from "@/api";
import debounce from "@/utils/debounce";
import identifyInput from "@/utils/identifyInput";

const set = setStore();
const status = statusStore();
const emit = defineEmits(["toSearch", "changeInput"]);

// 搜索关键字
const searchKeyword = ref(null);
// 搜索关键字类别
const searchKeywordType = ref("text");
// 搜索建议数据
const searchSuggestionsData = ref([]);
// 当前键盘高亮项
const activeIndex = ref(-1);
// 搜索建议元素
const specialallResultsRef = ref(null);
const allResultsRef = ref(null);
// 搜索建议高度
const suggestionsHeights = ref(0);
// 请求序号：只接受最新一次请求的结果
let requestId = 0;
// 由键盘选中建议而写入输入框的值，避免把它当成新的用户输入再次请求
let programmaticValue = null;

// 接收搜索框内容
const props = defineProps({
  // 搜索关键字
  keyWord: {
    type: String,
    required: true,
  },
});

const resetSuggestions = () => {
  searchSuggestionsData.value = [];
  activeIndex.value = -1;
};

// 搜索框联想
const keywordsSearch = debounce(async (val) => {
  // 防抖期间关键字已经变了，直接丢弃过期调用
  if (val !== props.keyWord) return;
  const searchValue = val?.trim();
  // 是否为空
  if (!searchValue) {
    searchKeyword.value = null;
    resetSuggestions();
    return;
  }
  // 关闭切换搜索引擎
  status.setEngineChangeStatus(false);
  // 赋值关键字
  searchKeyword.value = searchValue;

  const currentRequestId = ++requestId;
  const res = await getSearchSuggestions(searchValue);
  // 旧请求后返回时不能覆盖新结果
  if (currentRequestId !== requestId || searchValue !== props.keyWord.trim()) return;
  searchSuggestionsData.value = Array.isArray(res) ? res : [];
  activeIndex.value = -1;
  nextTick().then(changeSuggestionsHeights);
}, 300);

// 把高亮建议同步回输入框（通过父组件 v-model，而不是直接改 DOM）
const selectSuggestion = (index) => {
  activeIndex.value = index;
  const text = searchSuggestionsData.value[index];
  programmaticValue = text;
  emit("changeInput", text);
};

// 响应键盘事件（上下键由这里处理，回车/ Esc 由输入框统一处理）
const keyboardEvents = (event) => {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  const items = searchSuggestionsData.value;
  if (!items.length) return;
  event.preventDefault();
  const delta = event.key === "ArrowDown" ? 1 : -1;
  const nextIndex = Math.max(0, Math.min(activeIndex.value + delta, items.length - 1));
  selectSuggestion(nextIndex);
};

// 计算元素高度并改变
const changeSuggestionsHeights = () => {
  try {
    const allResultsHeight = allResultsRef.value?.offsetHeight;
    const specialallResultsHeight = specialallResultsRef.value?.offsetHeight;
    suggestionsHeights.value = (specialallResultsHeight || 0) + (allResultsHeight || 0);
  } catch (error) {
    console.error("计算高度时出现错误：" + error);
  }
};

// 触发父组件搜索事件
const toSearch = (val, type = 1) => {
  emit("toSearch", val, type);
};

// 监听搜索框变化
watch(
  () => props.keyWord,
  (val) => {
    // 键盘选中建议触发的值变化不再重新请求
    if (programmaticValue !== null) {
      const isProgrammatic = val === programmaticValue;
      programmaticValue = null;
      if (isProgrammatic) return;
    }

    // 任何新输入都让在途请求失效
    requestId++;
    keywordsSearch.cancel();

    if (!set.showSuggestions) {
      searchKeyword.value = null;
      resetSuggestions();
      return;
    }

    // 清空结果，判断类型
    resetSuggestions();
    searchKeywordType.value = identifyInput(val);
    // 调用搜索结果
    keywordsSearch(val);
  },
);

onBeforeUnmount(() => {
  requestId++;
  keywordsSearch.cancel();
});

// 暴露方法
defineExpose({ keyboardEvents });
</script>

<style lang="scss" scoped>
.suggestions {
  position: absolute;
  top: -10px;
  left: 0;
  width: 100%;
  max-height: 45vh;
  overflow: hidden;
  color: var(--main-text-color);
  background-color: var(--main-background-light-color);
  backdrop-filter: blur(30px) saturate(1.25);
  border: 1px solid var(--cute-border);
  border-radius: 24px;
  box-shadow: var(--cute-shadow);
  transition:
    height 0.2s ease,
    opacity 0.3s ease,
    transform 0.3s ease;
  z-index: 1;

  .all-result,
  .special-result {
    .s-result {
      cursor: pointer;
      box-sizing: border-box;
      display: flex;
      flex-direction: row;
      align-items: center;
      width: 100%;
      border: none;
      border-radius: 14px;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: left;
      padding: 6px 12px;
      font-size: 14px;
      transition:
        background-color 0.3s,
        padding-left 0.3s,
        color 0.3s;
      .i-icon {
        opacity: 0.8;
        margin-right: 8px;
      }
      .text {
        width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      @media (min-width: 520px) {
        &:hover,
        &.focus {
          background-color: var(--cute-pink-soft);
          color: var(--cute-pink);
          padding-left: 18px;
        }
      }
      &:active {
        background-color: var(--cute-pink-soft);
        padding-left: 18px;
      }
    }
  }
}
</style>
