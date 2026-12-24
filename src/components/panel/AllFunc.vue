<template>
  <!-- 功能区 -->
  <div
    class="main-box"
    @click.stop
    @contextmenu.stop="
      (e) => {
        e.preventDefault();
      }
    "
  >
    <Transition name="fade" mode="out-in">
      <AllBox v-if="status.siteStatus === 'box'" />
      <AllSet v-else-if="status.siteStatus === 'set'" />
    </Transition>
  </div>
</template>

<script setup>
import { defineAsyncComponent } from "vue";
import { statusStore } from "@/stores";

// 设置面板和快捷方式面板体积较大，首次打开时再加载
const AllBox = defineAsyncComponent(() => import("@/components/panel/AllBox.vue"));
const AllSet = defineAsyncComponent(() => import("@/components/panel/AllSet.vue"));

const status = statusStore();
</script>

<style lang="scss" scoped>
.main-box {
  position: absolute;
  width: 80%;
  height: 64vh;
  max-width: 1200px;
  background-color: var(--main-background-light-color);
  backdrop-filter: blur(28px) saturate(1.15);
  color: var(--main-text-color);
  border: 1px solid var(--cute-border);
  border-radius: 28px;
  box-shadow: var(--cute-shadow);
  overflow: hidden;
  transition:
    opacity 0.3s,
    transform 0.3s,
    margin-top 0.3s,
    height 0.3s;
  z-index: 2;
  .all-set {
    overflow: hidden;
    height: 100%;
    :deep(.scrollbar) {
      max-height: calc(64vh - 84px);
      transition: max-height 0.3s;
    }
    :deep(.set-item) {
      width: 100%;
      border-radius: 18px;
      margin-bottom: 12px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 0 8px 24px rgba(40, 18, 34, 0.14);
      --n-color: rgba(255, 255, 255, 0.07);
      .n-card__content {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        .desc {
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          @media (max-width: 720px) {
            flex-direction: column;
            align-items: flex-start;
            .name {
              margin-bottom: 8px;
            }
          }
        }
        .name {
          display: flex;
          flex-direction: column;
          .title {
            font-size: 16px;
            font-weight: 600;
            letter-spacing: 0.02em;
          }
          .tip {
            font-size: 12.5px;
            opacity: 0.72;
          }
        }
        .set {
          width: 200px;
          @media (max-width: 768px) {
            width: 140px;
            min-width: 140px;
          }
        }
      }
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
  .all-box {
    overflow: hidden;
    height: 100%;
    // 下载 / 上传按钮已移至「设置 → 其他设置」，快捷方式区域占满整个面板
    :deep(.scrollbar) {
      max-height: 64vh;
    }
    :deep(.not-shortcut) {
      min-height: 64vh;
    }
  }
  @media (max-width: 478px) {
    height: 60vh;
  }
}
</style>
