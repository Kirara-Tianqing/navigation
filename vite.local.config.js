// 本地运行专用配置：在原始 vite.config.js 之上做几处“只为本地跑起来”的调整。
// 用法：node node_modules/vite/bin/vite.js --config vite.local.config.js
//      node node_modules/vite/bin/vite.js build --config vite.local.config.js
import base from "./vite.config.js";

export default {
  ...base,
  server: {
    ...base.server,
    host: "127.0.0.1",
    port: 5588,
    strictPort: true,
    // 不自动拉起浏览器：在无桌面/受限环境下 open 失败会直接让 dev server 崩掉
    open: false,
    watch: {
      // 这些是安装缓存、构建产物和编辑器的原子写临时目录，
      // watcher 一旦碰到被占用的文件就会 EBUSY 崩溃（已经踩过两次）
      ignored: [
        "**/.pnpm-store/**",
        "**/.tmp/**",
        "**/dist/**",
        "**/*.tmp",
        "**/.*.tmpdir/**",
      ],
    },
  },
};
