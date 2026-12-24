<template>
  <!-- 捷径 -->
  <div class="shortcut__layout">
    <Transition name="fade" mode="out-in">
      <div v-if="shortcutData[0]" class="shortcut">
        <n-scrollbar class="scrollbar">
          <n-grid
            class="all-shortcut"
            responsive="screen"
            cols="2 s:3 m:4 l:5"
            :x-gap="10"
            :y-gap="10"
          >
            <n-grid-item
              v-for="item in shortcutData"
              :key="item.id"
              class="shortcut-item"
              role="button"
              tabindex="0"
              @contextmenu="shortCutContextmenu($event, item)"
              @click="shortCutJump(item.url)"
              @keydown="shortCutKeydown($event, item)"
              @keydown.enter.prevent="shortCutJump(item.url)"
              @keydown.space.prevent="shortCutJump(item.url)"
            >
              <span class="name">{{ item.name }}</span>
            </n-grid-item>
            <n-grid-item
              class="shortcut-item"
              role="button"
              tabindex="0"
              @contextmenu="
                (e) => {
                  e.preventDefault();
                }
              "
              @click="addShortcutModalOpen"
              @keydown.enter.prevent="addShortcutModalOpen"
              @keydown.space.prevent="addShortcutModalOpen"
            >
              <SvgIcon iconName="icon-add" />
              <span class="name">添加捷径</span>
            </n-grid-item>
          </n-grid>
        </n-scrollbar>
      </div>
      <div v-else class="not-shortcut">
        <span class="tip">暂无捷径，去添加吧</span>
        <n-button strong secondary @click="addShortcutModalOpen">
          <template #icon>
            <SvgIcon iconName="icon-add" />
          </template>
          添加捷径
        </n-button>
      </div>
    </Transition>
  </div>
  <!-- 添加捷径 -->
  <n-modal
    preset="card"
    v-model:show="addShortcutModalShow"
    :title="`${addShortcutModalType ? '编辑' : '添加'}捷径`"
    :bordered="false"
    @mask-click="addShortcutClose"
  >
    <n-form
      ref="addShortcutRef"
      :rules="addShortcutRules"
      :model="addShortcutValue"
      :label-width="80"
    >
      <n-form-item label="ID" path="id">
        <n-input-number
          disabled
          placeholder="请输入ID"
          v-model:value="addShortcutValue.id"
          style="width: 100%"
          :show-button="false"
        />
      </n-form-item>
      <n-form-item label="捷径名称" path="name">
        <n-input
          clearable
          show-count
          :maxlength="MAX_SHORTCUT_NAME_LENGTH"
          v-model:value="addShortcutValue.name"
          placeholder="请输入捷径名称"
        />
      </n-form-item>
      <n-form-item label="站点链接" path="url">
        <n-input clearable v-model:value="addShortcutValue.url" placeholder="请输入站点链接" />
      </n-form-item>
    </n-form>
    <template #footer>
      <n-space justify="end">
        <n-button strong secondary @click="addShortcutClose"> 取消 </n-button>
        <n-button strong secondary @click="addOrEditShortcuts">
          {{ addShortcutModalType ? "编辑" : "添加" }}
        </n-button>
      </n-space>
    </template>
  </n-modal>
  <!-- 捷径右键菜单 -->
  <n-dropdown
    placement="bottom-start"
    trigger="manual"
    size="large"
    :x="shortCutDropdownX"
    :y="shortCutDropdownY"
    :options="shortCutDropdownOptions"
    :show="shortCutDropdownShow"
    :on-clickoutside="
      () => {
        shortCutDropdownShow = false;
      }
    "
    @select="shortCutDropdownSelect"
  />
</template>

<script setup>
import { ref, nextTick, h } from "vue";
import {
  NButton,
  NScrollbar,
  NGrid,
  NGridItem,
  NSpace,
  NModal,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NDropdown,
} from "naive-ui";
import { storeToRefs } from "pinia";
import { siteStore, setStore } from "@/stores";
import SvgIcon from "@/components/common/SvgIcon.vue";
import { MAX_SHORTCUT_NAME_LENGTH, MAX_SHORTCUTS } from "@/utils/bookmarkTools";
import { isHttpUrlInput, normalizeHttpUrl, openUrl } from "@/utils/urlTools";

const set = setStore();
const site = siteStore();
const { shortcutData } = storeToRefs(site);

// 图标渲染
const renderIcon = (icon) => {
  return () => {
    return h(SvgIcon, { iconName: `icon-${icon}` }, null);
  };
};

// 添加捷径数据
const addShortcutRef = ref(null);
const addShortcutModalShow = ref(false);
const addShortcutModalType = ref(false); // false 添加 / true 编辑
const addShortcutValue = ref({
  id: null,
  name: "",
  url: "",
});
const addShortcutRules = {
  id: {
    required: true,
    type: "number",
    message: "请输入合法 ID",
    trigger: ["input", "blur"],
  },
  name: {
    required: true,
    message: "请输入名称",
    trigger: ["input", "blur"],
  },
  url: {
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error("请输入站点链接");
      } else if (!isHttpUrlInput(value)) {
        return new Error("请检查是否为正确的网址");
      }
      return true;
    },
    trigger: ["input", "blur"],
  },
};

// 右键菜单数据
const shortCutDropdownX = ref(0);
const shortCutDropdownY = ref(0);
const shortCutDropdownShow = ref(false);
const shortCutDropdownOptions = [
  {
    label: "编辑",
    key: "edit",
    icon: renderIcon("edit"),
  },
  {
    label: "删除",
    key: "delete",
    icon: renderIcon("delete-1"),
  },
];

// 关闭弹窗
const addShortcutClose = () => {
  addShortcutModalShow.value = false;
  addShortcutValue.value = {
    id: null,
    name: "",
    url: "",
  };
};

// 开启添加捷径
const addShortcutModalOpen = () => {
  if (shortcutData.value.length >= MAX_SHORTCUTS) {
    $message.warning(`快捷方式已达 ${MAX_SHORTCUTS} 条上限`);
    return;
  }
  // 生成 ID
  const shortcutMaxID = shortcutData.value.reduce((max, item) => {
    const id = Number(item.id);
    return Number.isFinite(id) && id > max ? id : max;
  }, -1);
  // 生成表单数据
  addShortcutValue.value = {
    id: shortcutMaxID + 1,
    name: "",
    url: "",
  };
  addShortcutModalType.value = false;
  addShortcutModalShow.value = true;
};

// 添加或编辑捷径
const addOrEditShortcuts = () => {
  addShortcutRef.value?.validate((errors) => {
    if (errors) {
      $message.error("请检查您的输入");
      return false;
    }
    const isEditing = addShortcutModalType.value;
    const draftId = addShortcutValue.value.id;
    const draftName = addShortcutValue.value.name?.trim();
    const draftUrl = normalizeHttpUrl(addShortcutValue.value.url);
    if (!draftName || !draftUrl) {
      $message.error("请检查您的输入");
      return false;
    }

    // 新增与编辑都要校验重复项（编辑时排除自身）
    const isDuplicate = shortcutData.value.some(
      (item) =>
        item.id !== draftId && (item.name === draftName || normalizeHttpUrl(item.url) === draftUrl),
    );
    if (isDuplicate) {
      $message.error("名称或链接与已有捷径重复");
      return false;
    }

    // 新增捷径
    if (!isEditing) {
      if (shortcutData.value.length >= MAX_SHORTCUTS) {
        $message.warning(`快捷方式已达 ${MAX_SHORTCUTS} 条上限`);
        return false;
      }
      shortcutData.value.push({
        id: draftId,
        name: draftName,
        url: draftUrl,
      });
      $message.success("捷径添加成功");
      addShortcutClose();
      return true;
    } else {
      // 编辑捷径
      const index = shortcutData.value.findIndex((item) => item.id === draftId);
      if (index === -1) {
        $message.error("捷径中不存在该项，请重试");
        return false;
      }
      shortcutData.value[index].name = draftName;
      shortcutData.value[index].url = draftUrl;
      $message.success("捷径编辑成功");
      addShortcutClose();
      return true;
    }
  });
};

// 删除捷径
const delShortcuts = () => {
  const deleteId = addShortcutValue.value.id;
  if (typeof deleteId === "number") {
    const indexToRemove = shortcutData.value.findIndex((item) => item.id === deleteId);
    if (indexToRemove !== -1) {
      shortcutData.value.splice(indexToRemove, 1);
      // 重新整理 ID，避免导入或旧数据中 ID 不连续时出现重复
      shortcutData.value.forEach((item, index) => {
        item.id = index;
      });
      $message.success("捷径删除成功");
      return true;
    }
    $message.error("捷径删除失败，请重试");
  } else {
    $message.error("捷径删除失败，请重试");
  }
};

// 打开快捷方式菜单
const openShortcutMenu = (data, x, y) => {
  shortCutDropdownShow.value = false;
  // 写入弹窗数据
  const { id, name, url } = data;
  addShortcutValue.value = { id, name, url };
  nextTick().then(() => {
    shortCutDropdownShow.value = true;
    shortCutDropdownX.value = x;
    shortCutDropdownY.value = y;
  });
};

// 开启右键菜单
const shortCutContextmenu = (e, data) => {
  e.preventDefault();
  openShortcutMenu(data, e.clientX, e.clientY);
};

// 键盘方式打开菜单（菜单键或 Shift + F10）
const shortCutKeydown = (event, item) => {
  if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
  event.preventDefault();
  const rect = event.currentTarget.getBoundingClientRect();
  openShortcutMenu(item, rect.left + 16, rect.top + 16);
};

// 右键菜单点击
const shortCutDropdownSelect = (key) => {
  shortCutDropdownShow.value = false;
  switch (key) {
    case "edit":
      addShortcutModalType.value = true;
      addShortcutModalShow.value = true;
      break;
    case "delete":
      $dialog.warning({
        title: "删除捷径",
        content: `确认删除 ${addShortcutValue.value.name} 捷径？此操作将无法恢复！`,
        positiveText: "删除",
        negativeText: "取消",
        onPositiveClick: () => {
          delShortcuts();
        },
      });
      break;
    default:
      break;
  }
};

// 捷径跳转
const shortCutJump = (url) => {
  if (!openUrl(url, set.urlJumpType)) {
    $message.error("捷径链接无效，请编辑后重试");
  }
};
</script>

<style lang="scss" scoped>
.shortcut__layout {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .shortcut {
    width: 100%;
    height: 100%;
    overflow-y: auto;
    .all-shortcut {
      /* 顶部留白收窄：面板已经没有标签栏了，再留 20px 会显得空 */
      padding: 12px 20px 20px;
      box-sizing: border-box;
      .shortcut-item {
        cursor: pointer;
        height: 60px;
        padding: 0 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--main-background-light-color);
        border: 1px solid var(--cute-border);
        border-radius: 18px;
        font-size: 16px;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
        transition:
          background-color 0.3s,
          box-shadow 0.3s,
          border-color 0.3s,
          transform 0.3s;
        .i-icon {
          width: 1rem;
          margin-right: 6px;
          font-size: 20px;
          opacity: 1;
        }
        .name {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        &:hover {
          border-color: var(--cute-pink-border);
          background-color: rgba(255, 184, 210, 0.18);
          box-shadow:
            0 10px 24px rgba(45, 18, 36, 0.24),
            0 0 0 3px var(--cute-pink-soft);
          transform: translateY(-3px) scale(1.02);
        }
        &:active {
          box-shadow: none;
          transform: translateY(0) scale(0.98);
        }
      }
    }
  }
  .not-shortcut {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    .tip {
      font-size: 24px;
      margin-bottom: 20px;
    }
  }
}
</style>
