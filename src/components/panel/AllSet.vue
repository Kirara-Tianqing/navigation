<template>
  <div class="all-set">
    <n-tabs class="set" size="large" justify-content="space-evenly" animated>
      <n-tab-pane name="main" tab="基础设置">
        <n-scrollbar class="scrollbar">
          <n-h6 prefix="bar"> 主题与壁纸 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">主题类别</span>
              <span class="tip">切换全站主题类别</span>
            </div>
            <n-select class="set" v-model:value="themeType" :options="themeTypeOptions" />
          </n-card>
          <n-card
            class="set-item cover"
            :content-style="{
              flexDirection: 'column',
              alignItems: 'flex-start',
            }"
          >
            <div class="desc">
              <div class="name">
                <span class="title">壁纸偏好</span>
                <span class="tip"> 除本地默认外，其他选项需要联网加载壁纸 </span>
              </div>
            </div>
            <n-grid class="cover-selete" responsive="screen" cols="1 s:3" :x-gap="16" :y-gap="16">
              <n-grid-item
                v-for="item in backgroundTypeArr"
                :key="item.value"
                :class="item.value === activeBackgroundType ? 'item check' : 'item'"
                @click="selectBackground(item.value)"
              >
                <span class="name">{{ item.name }}</span>
              </n-grid-item>
            </n-grid>
          </n-card>
          <n-h6 prefix="bar"> 搜索 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">搜索引擎</span>
              <span class="tip">切换或自定义搜索引擎</span>
            </div>
            <n-button
              strong
              secondary
              @click="
                () => {
                  status.setSiteStatus('focus');
                  status.setEngineChangeStatus(true);
                }
              "
            >
              前往调整
            </n-button>
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">搜索建议</span>
              <span class="tip">是否显示搜索建议</span>
            </div>
            <n-switch v-model:value="showSuggestions" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">跳转方式</span>
              <span class="tip">全站链接跳转方式</span>
            </div>
            <n-select class="set" v-model:value="urlJumpType" :options="urlJumpTypeOptions" />
          </n-card>
        </n-scrollbar>
      </n-tab-pane>
      <n-tab-pane name="personalization" tab="个性调整">
        <n-scrollbar class="scrollbar">
          <n-h6 prefix="bar"> 壁纸 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">壁纸遮罩</span>
              <span class="tip">壁纸周围是否显示暗色遮罩</span>
            </div>
            <n-switch v-model:value="showBackgroundGray" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">壁纸模糊</span>
              <span class="tip">调整壁纸高斯模糊的程度</span>
            </div>
            <n-slider
              class="set"
              v-model:value="backgroundBlur"
              :step="0.01"
              :min="0"
              :max="10"
              :tooltip="false"
            />
          </n-card>
          <n-h6 prefix="bar"> 时间 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">时钟样式</span>
              <span class="tip">选择一种时钟样式</span>
            </div>
            <n-select class="set" v-model:value="timeStyle" :options="timeStyleOptions" />
          </n-card>
          <n-card v-if="timeStyle === 'one'" class="set-item">
            <div class="name">
              <span class="title">时间显秒</span>
              <span class="tip">是否在分钟后面显示秒数</span>
            </div>
            <n-switch v-model:value="showSeconds" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">时钟显零</span>
              <span class="tip">是否在时钟小于 10 时补 0</span>
            </div>
            <n-switch v-model:value="showZeroTime" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">显示农历</span>
            </div>
            <n-switch v-model:value="showLunar" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">12 小时制</span>
            </div>
            <n-switch v-model:value="use12HourFormat" :round="false" />
          </n-card>
          <n-h6 prefix="bar"> 搜索框 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">自动收缩</span>
              <span class="tip">是否在非搜索状态时收起搜索框</span>
            </div>
            <n-switch v-model:value="smallInput" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">自动聚焦</span>
              <span class="tip">打开网站时自动聚焦搜索框</span>
            </div>
            <n-switch v-model:value="autoFocus" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">自动失焦</span>
              <span class="tip">跳转搜索后搜索框自动失焦</span>
            </div>
            <n-switch v-model:value="autoInputBlur" :round="false" />
          </n-card>
        </n-scrollbar>
      </n-tab-pane>
      <n-tab-pane name="other" tab="其他设置">
        <n-scrollbar class="scrollbar">
          <n-h6 prefix="bar"> 重置 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">站点重置</span>
              <span class="tip">若站点显示异常或出现问题时可尝试此操作</span>
            </div>
            <n-button strong secondary @click="resetSite"> 重置 </n-button>
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">捷径清空</span>
              <span class="tip">一键清空已添加的全部快捷方式</span>
            </div>
            <n-button strong secondary @click="clearShortcuts"> 清空 </n-button>
          </n-card>
          <n-h6 prefix="bar"> 备份 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">捷径备份</span>
              <span class="tip">将当前快捷方式下载为浏览器书签文件</span>
            </div>
            <n-button strong secondary @click="downloadHtmlFile"> 下载 </n-button>
          </n-card>
          <n-h6 prefix="bar"> 恢复 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">捷径恢复</span>
              <span class="tip">上传浏览器书签文件并导入其中的快捷方式</span>
            </div>
            <input
              ref="shortcutFileRef"
              type="file"
              style="display: none"
              accept=".html,.htm,text/html"
              @change="uploadHtmlFile"
            />
            <n-button strong secondary @click="shortcutFileRef?.click()"> 上传 </n-button>
          </n-card>
        </n-scrollbar>
      </n-tab-pane>
    </n-tabs>
    <!-- 自定义壁纸 -->
    <n-modal preset="card" title="自定义壁纸" v-model:show="customCoverModal" :bordered="false">
      <n-form>
        <n-form-item label="自定义壁纸链接">
          <n-input
            clearable
            type="text"
            v-model:value="customCoverUrl"
            placeholder="请输入自定义壁纸链接"
          />
        </n-form-item>
      </n-form>
      <template #footer>
        <n-space justify="end">
          <n-button strong secondary @click="customCoverModal = false"> 取消 </n-button>
          <n-button strong secondary @click="setCustomCover"> 确认 </n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from "vue";
import {
  NH6,
  NTabs,
  NTabPane,
  NSpace,
  NCard,
  NSwitch,
  NSelect,
  NScrollbar,
  NButton,
  NGrid,
  NGridItem,
  NModal,
  NForm,
  NFormItem,
  NInput,
  NSlider,
} from "naive-ui";
import { storeToRefs } from "pinia";
import { setStore, siteStore, statusStore } from "@/stores";
import identifyInput from "@/utils/identifyInput";

const set = setStore();
const site = siteStore();
const status = statusStore();
const {
  themeType,
  backgroundType,
  backgroundCustom,
  showBackgroundGray,
  backgroundBlur,
  smallInput,
  autoFocus,
  autoInputBlur,
  showLunar,
  showSeconds,
  showZeroTime,
  use12HourFormat,
  showSuggestions,
  urlJumpType,
  timeStyle,
} = storeToRefs(set);
const { shortcutData } = storeToRefs(site);
const shortcutFileRef = ref(null);
const customCoverModal = ref(false);
const customCoverUrl = ref("");

// 壁纸类别
const backgroundTypeArr = [
  { name: "本地默认", value: 0 },
  { name: "随机壁纸", value: 1 },
  { name: "自定义", value: 4 },
];

// 兼容旧版的随机壁纸类别（2 / 3），统一显示为「随机壁纸」
const activeBackgroundType = computed(() =>
  backgroundType.value === 0 || backgroundType.value === 4 ? backgroundType.value : 1,
);

// 主题类别
const themeTypeOptions = [
  {
    label: "浅色模式",
    value: "light",
  },
  {
    label: "深色模式",
    value: "dark",
  },
];

// 切换壁纸
const changeBackground = (type) => {
  const wallpaper = backgroundTypeArr.find((item) => item.value === type);
  if (!wallpaper) return;
  backgroundType.value = type;
  $message.success(`已切换为${wallpaper.name}，刷新后生效`);
};

// 选择壁纸偏好
const selectBackground = (type) => {
  if (type === 4) {
    customCoverModal.value = true;
    return;
  }
  changeBackground(type);
};

// 链接跳转方式
const urlJumpTypeOptions = [
  {
    label: "新页面打开",
    value: "open",
  },
  {
    label: "当前页打开",
    value: "href",
  },
];

// 时钟样式
const timeStyleOptions = [
  {
    label: "横向排布",
    value: "one",
  },
  {
    label: "竖向排布",
    value: "two",
  },
];

// 自定义壁纸
const setCustomCover = () => {
  if (identifyInput(customCoverUrl.value) === "url") {
    backgroundType.value = 4;
    backgroundCustom.value = customCoverUrl.value;
    customCoverModal.value = false;
    $message.success("已切换为自定义壁纸，刷新后生效");
  } else {
    $message.error("请输入正确的网址");
  }
};

// 站点重置
const resetSite = () => {
  $dialog.warning({
    title: "站点重置",
    content: "确认重置站点为默认状态？你的全部数据以及自定义设置都将丢失！",
    positiveText: "重置",
    negativeText: "取消",
    onPositiveClick: () => {
      localStorage.clear();
      $message.info("站点重置成功，即将刷新");
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    },
  });
};

// 清空快捷方式
const clearShortcuts = () => {
  if (!shortcutData.value.length) {
    $message.info("当前没有可清空的快捷方式");
    return;
  }
  $dialog.warning({
    title: "清空快捷方式",
    content: "确认清空已添加的全部快捷方式？此操作将无法恢复！",
    positiveText: "清空",
    negativeText: "取消",
    onPositiveClick: () => {
      shortcutData.value = [];
      $message.success("快捷方式已清空");
    },
  });
};

// 将快捷方式下载为浏览器书签文件
const downloadHtmlFile = () => {
  try {
    const escapeHtml = (value) =>
      String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    let DTinnerStr = "";
    shortcutData.value.forEach((item) => {
      DTinnerStr += `<DT><A HREF="${escapeHtml(item.url)}">${escapeHtml(item.name)}</A>\n`;
    });
    // 模仿浏览器书签下载后的文件格式
    const htmlStr = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<meta http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'none'; img-src data: *; object-src 'none'"></meta>
<TITLE>Bookmarks</TITLE>
<H1>SNav导航文件</H1>
<DL><p>
    <DT><H3 ADD_DATE="1716991740" LAST_MODIFIED="1716991740">SNav导航文件</H3>
    <DL><p>
${DTinnerStr}    </DL><p>
</DL>
`;
    const blob = new Blob([htmlStr], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const aLink = document.createElement("a");
    aLink.href = url;
    aLink.download = "SNav导航文件.html";
    aLink.style.display = "none";
    document.body.appendChild(aLink);
    aLink.click();
    aLink.remove();
    URL.revokeObjectURL(url);
    $message.success("捷径下载成功");
  } catch (error) {
    console.error("捷径下载失败：", error);
    $message.error("捷径下载失败");
  }
};

// 解析浏览器书签文件，将其中不重复的快捷方式导入
const importBookmarkHtml = (html) => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const anchors = Array.from(doc.querySelectorAll("a"));
  let nextId =
    shortcutData.value.reduce((max, item) => {
      const id = Number(item.id);
      return Number.isFinite(id) && id > max ? id : max;
    }, -1) + 1;
  let addedCount = 0;
  anchors.forEach((a) => {
    const name = a.textContent?.trim();
    const url = a.getAttribute("href")?.trim();
    if (!name || !url) return;
    const isDuplicate = shortcutData.value.some((item) => item.name === name || item.url === url);
    if (isDuplicate) return;
    shortcutData.value.push({
      id: nextId++,
      name,
      url,
    });
    addedCount++;
  });
  return { total: anchors.length, addedCount };
};

// 上传并导入浏览器书签文件
const uploadHtmlFile = async (event) => {
  const input = event.target;
  const file = input.files?.[0];
  if (!file) return;
  try {
    const result = importBookmarkHtml(await file.text());
    if (result.addedCount > 0) {
      $message.success(`已导入 ${result.addedCount} 个捷径`);
    } else if (result.total > 0) {
      $message.info("书签中的快捷方式均已存在");
    } else {
      $message.warning("未在文件中找到可导入的快捷方式");
    }
  } catch (error) {
    console.error("捷径导入失败：", error);
    $message.error("捷径导入失败，请检查书签文件");
  } finally {
    input.value = "";
  }
};

onMounted(() => {
  // 检测是否存在自定义壁纸
  if (backgroundCustom.value) customCoverUrl.value = backgroundCustom.value;
});
</script>

<style lang="scss">
.cover-selete {
  margin-top: 12px;
  .item {
    cursor: pointer;
    position: relative;
    width: 100%;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background-color: var(--main-background-light-color);
    transition:
      background-color 0.3s,
      box-shadow 0.3s;
    &.check {
      background-color: var(--main-background-hover-color);
      &::before {
        content: "";
        position: absolute;
        border-radius: 12px;
        top: -4px;
        left: -4px;
        right: -4px;
        bottom: -4px;
        border: 2px solid var(--main-background-hover-color);
        transition: opacity 0.3s;
      }
    }
    &:hover {
      background-color: var(--main-background-hover-color);
      box-shadow: 0 0 0px 2px var(--main-background-hover-color);
      &::before {
        opacity: 0;
      }
    }
    &:active {
      box-shadow: none;
    }
  }
}
</style>
