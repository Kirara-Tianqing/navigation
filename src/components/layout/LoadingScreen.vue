<template>
  <div id="loading" class="loading-screen" role="status" aria-live="polite" aria-label="页面加载中">
    <div class="loading-inner">
      <span class="paw" aria-hidden="true"></span>
      <p class="hint" aria-hidden="true">
        <span>加载中</span>
        <span class="dots"><i></i><i></i><i></i></span>
      </p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.loading-screen {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: #fff3df;
  background:
    radial-gradient(72% 66% at 8% 96%, rgba(77, 36, 25, 0.42) 0%, transparent 68%),
    linear-gradient(155deg, #6b4532 0%, #8f5a3c 46%, #b3764c 100%);
  font-family:
    "ZCOOL KuaiLe",
    "HarmonyOS_Regular",
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    "PingFang SC",
    "Microsoft YaHei",
    sans-serif;
  user-select: none;
}

.loading-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  text-align: center;
}

.paw {
  display: block;
  width: clamp(68px, 10vw, 112px);
  aspect-ratio: 1;
  background-color: #ffead0;
  -webkit-mask: url("/favicon.png") center / contain no-repeat;
  mask: url("/favicon.png") center / contain no-repeat;
  filter: drop-shadow(0 10px 24px rgba(47, 22, 12, 0.35));
  animation: paw-float 3.6s ease-in-out infinite;
}

.hint {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: clamp(18px, 3vh, 26px) 0 0;
  font-family: inherit;
  font-size: clamp(15px, 1.6vw, 18px);
  font-weight: 400;
  letter-spacing: 0.22em;
  color: rgba(255, 243, 223, 0.78);
}

.dots {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 14px;

  i {
    display: block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #ffd494;
    animation: dot-bounce 1.2s ease-in-out infinite;

    &:nth-child(2) {
      background: #ffb97c;
      animation-delay: 0.15s;
    }
    &:nth-child(3) {
      background: #ffe0a3;
      animation-delay: 0.3s;
    }
  }
}

@keyframes paw-float {
  0%,
  100% {
    transform: translateY(0) rotate(-3deg);
  }
  50% {
    transform: translateY(-7px) rotate(3deg);
  }
}

@keyframes dot-bounce {
  0%,
  60%,
  100% {
    opacity: 0.45;
    transform: translateY(0);
  }
  30% {
    opacity: 1;
    transform: translateY(-5px);
  }
}

@media (max-width: 480px) {
  .paw {
    width: 64px;
  }
  .hint {
    letter-spacing: 0.16em;
  }
}
</style>
