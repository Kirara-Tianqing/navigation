# Snavigation（优化版）

基于 [imsyy/SNav](https://github.com/imsyy/SNav) `dev` 分支（v2.0.0-beta.5）整理的可运行版本：一个简约、纯前端、可自建的浏览器起始页 / 个人导航站。打开即是时钟 + 搜索框，右键唤出快捷方式面板，配置全部存在浏览器本地，无需后端与数据库。

删除了天气和原作者未完善的书签、备忘板块，在原项目基础上修复了若干已失效的功能点，并做了工程现代化与体验细节打磨。遵循上游 **GPL-3.0** 许可。

> 仓库中的 `.env` 与图标均为通用示例值，不包含任何个人标题、作者或备案信息；个人配置请放在本地 `.env.local`（已被 `.gitignore` 忽略）。

---

## 一、效果展示

### 1. 首页

![首页效果](docs/screenshots/01-home.png)

默认使用深色模式与 `https://t.alcy.cc/pc` 随机壁纸；显秒 + 显示农历，日期与星期一并展示，时间文字背后有放大的 favicon 猫爪水印背景；搜索框左侧为当前搜索引擎（默认百度），右侧为搜索按钮；带遮罩与可调模糊；右下角为页脚（站点名 / 年份 / 作者 / 关于）。

### 2. 捷径面板（页面上右键唤出）

![捷径面板](docs/screenshots/02-shortcuts.png)

快捷方式网格自适应列数，支持添加 / 编辑 / 删除（右键单项）；导出 / 导入入口在「设置 → 其他设置」的「备份 / 恢复」，可把捷径下载为 HTML 书签文件，或上传书签文件导入；已移除上游多余的标签栏，面板更紧凑。

### 3. 设置面板

![设置面板](docs/screenshots/03-settings.png)

设置分为「基础设置 / 个性调整 / 其他设置」三组，涵盖主题、壁纸偏好、搜索引擎、搜索建议、跳转方式、时间样式、显秒、显零、农历、12 小时制，以及快捷方式的下载备份与上传恢复。

---

## 二、核心特性

| 分类 | 特性                                                                                  |
| ---- | ------------------------------------------------------------------------------------- |
| 导航 | 自定义快捷方式、右键编辑 / 删除、书签文件导入导出                                     |
| 搜索 | 多引擎切换（含自定义引擎）、百度搜索建议、回车即搜                                    |
| 时钟 | 显秒、农历、12/24 小时制、两种时钟样式                                                |
| 外观 | 23 张本地壁纸随机、随机壁纸（t.alcy.cc/pc）、自定义壁纸 URL、遮罩与高斯模糊、明暗主题 |
| 数据 | 配置存 `localStorage`；快捷方式可下载为 HTML 书签文件备份，或上传书签文件恢复         |
| 工程 | Vue 3 + Vite 4、PWA 离线缓存、构建产物 gzip 预压缩、零后端依赖                        |

---

## 三、相对上游的改动与优化点

| 项目     | 改动                                                                                                                                                     | 原因                                                                                                           |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 天气     | 移除天气模块（模板、高德接口调用、设置项、`.env` 中的 Key）                                                                                              | 上游内置的高德 Key 已失效，页面会显示 `N/A N/A ℃ N/A`；移除后主包减少约 60 KB                                  |
| 搜索引擎 | 默认 Bing → **百度**                                                                                                                                     | 符合国内使用习惯                                                                                               |
| 时钟     | 显秒、农历默认开启                                                                                                                                       | 默认展示的信息更完整                                                                                           |
| 占位面板 | 删除「便签」「待办」占位 tab，并去掉整条标签栏                                                                                                           | 两个面板只有占位文案，没有实际功能；只剩一个 tab 时标签栏纯属装饰                                              |
| 捷径面板 | 移除底部「下载 / 上传」按钮，移入「设置 → 其他设置」的「备份 / 恢复」；导入时跳过重复项并生成正确 ID                                                     | 面板更简洁，导出 / 导入与备份 / 恢复语义统一                                                                   |
| 壁纸     | 默认改为深色模式 + 随机壁纸；壁纸偏好精简为「本地默认 / 随机壁纸 / 自定义」三个选项，随机壁纸统一取自 `https://t.alcy.cc/pc`；本地图库随机数按 23 张配置 | 上游默认依赖的第三方壁纸接口已无法解析，每次加载都会弹「壁纸加载失败」；精简选项并替换为可用的随机壁纸接口     |
| 依赖布局 | `pnpm-workspace.yaml` 增加 `allowBuilds` 与 `nodeLinker: hoisted`                                                                                        | 适配 pnpm 10/11：构建脚本白名单已从 `package.json` 迁移到 workspace 配置；扁平布局避免符号链接导致的包解析失败 |
| 本地配置 | 新增 `vite.local.config.js`                                                                                                                              | 固定 `127.0.0.1:5588`、关闭「启动即开浏览器」、忽略缓存目录的文件监听（避免 `EBUSY` 崩溃）                     |
| 脚本     | 新增 `start-dev.ps1` / `build.ps1` / `serve-dist.ps1`                                                                                                    | 一键开发 / 构建 / 预览；并把 `TEMP` 指向项目内 `.tmp`，规避 esbuild 临时文件权限问题                           |
| 忽略项   | `.gitignore` 增加 `.pnpm-store`、`.tmp`                                                                                                                  | 安装缓存与构建临时目录                                                                                         |

### 2026-12 稳定性与性能优化

- **首屏加载沿用原版效果**：保留并简化了「加载中」页面，只展示回归的猫爪图标与三个跳动圆点（提示文字使用圆润可爱的 ZCOOL KuaiLe）；壁纸加载完成并延迟 300–600ms 后切换显示主界面，图片动画结束后才允许交互。随机/自定义壁纸失败自动回退到本地壁纸。
- **面板风格**：加入暖色果冻感毛玻璃与圆角设置/快捷方式卡片；搜索框、标签页、开关、按钮、输入框、字体、时钟日期与页脚保持原版。
- **搜索建议修复**：修复 JSONP 回调参数冲突、旧请求覆盖新结果、空结果异常、上下键高亮与 `v-model` 不同步等问题；输入法组字回车不再误触发搜索。
- **统一链接安全**：URL 规范化/校验与跳转逻辑收拢到 `src/utils/urlTools.js`，新窗口打开统一带 `noopener,noreferrer`；仅允许 `http(s)`（邮件快捷操作除外）。
- **快捷方式更稳健**：编辑与新增共用重复校验，导入书签过滤无效/重复链接、名称截断并限制最多 500 条。
- **重置范围收敛**：只移除本项目自己的 3 个 localStorage key，不再清空整个域名的数据。
- **按需加载**：设置面板、快捷方式面板、农历库拆为异步 chunk；首屏 JS 约 450 KB（gzip 136 KB，之前约 675 KB / 199 KB）。
- **本地资源与 PWA**：自托管 HarmonyOS Sans 子集字体；补齐 192/512 图标与中文 manifest；图片/字体缓存设置上限，随机壁纸不进入 Service Worker 缓存；Service Worker 入口改为 `sw-v2.js` 并兼容清理旧 `/sw.js` 注册。
- **体验与无障碍**：首帧前恢复主题避免闪烁、移除全局禁止选中、补充按钮语义/键盘操作/Esc 关闭/reduced-motion、时钟对齐整秒并暂停后台刷新。
- **工程质量**：清理未使用的 axios / request / domTools 等；补 `.gitignore`、Node 内置测试、`lint:check` / `format:check` 与 GitHub Actions CI。

---

## 四、技术栈

- **框架**：Vue 3（`<script setup>`）+ Vite 4
- **状态**：Pinia + `pinia-plugin-persistedstate`（自动持久化到 `localStorage`）
- **UI**：naive-ui（弹窗、表单、开关、滑块等）+ 自定义 SCSS
- **图标**：iconfont（sprite 方式按需引用）
- **构建**：vite-plugin-pwa（Workbox 预缓存 + 有上限的 runtime 缓存）+ vite-plugin-compression（产出 `.gz`）+ terser
- **字体**：HarmonyOS Sans Regular 自托管子集 + 加载页使用 ZCOOL KuaiLe（站酷快乐体，`public/fonts`）

---

## 五、环境要求

- Node.js ≥ 18（建议 20 / 22）
- pnpm ≥ 10（pnpm 11 已实测可用）

## 六、安装依赖

```bash
pnpm install
```

pnpm 10/11 有两个坑，本项目已在配置里处理好：

1. **构建脚本白名单**：pnpm 10 起 `package.json` 的 `pnpm` 字段不再被读取，白名单要写在 `pnpm-workspace.yaml`：

   ```yaml
   allowBuilds:
     esbuild: true
     "@parcel/watcher": true
     vue-demi: true
   ```

2. **依赖布局**：默认的符号链接布局在部分环境（Windows + Node 24）下会出现 `Cannot find package 'esbuild'`，因此固定为扁平布局：

   ```yaml
   nodeLinker: hoisted
   ```

   > 在受限环境（无法派生子进程）里安装时，可加 `--ignore-scripts`；本项目的 esbuild 二进制来自可选依赖包，不跑生命周期脚本也能正常使用。

## 七、开发与构建

```bash
# Windows 脚本
.\scripts\start-dev.ps1     # 开发模式 http://127.0.0.1:5588/
.\scripts\build.ps1         # 产物输出到 dist/
.\scripts\serve-dist.ps1    # 用 Python 静态托管 dist（默认 5589）

# 等价的直接命令
node node_modules/vite/bin/vite.js --config vite.local.config.js
node node_modules/vite/bin/vite.js build --config vite.local.config.js

# 质量检查
pnpm lint:check      # 只检查、不修改源码
pnpm format:check
pnpm test            # Node 内置测试运行器
pnpm verify          # lint + format + test + build
```

`build.ps1` 会把 `TEMP/TMP` 指向项目内的 `.tmp/`，避免 esbuild 在系统临时目录删临时文件时报 `Access is denied`。

## 八、目录结构

```
.
├── docs/screenshots/            # 效果展示截图
├── public/                      # 静态资源（原样拷贝到产物）
│   ├── background/              #   本地壁纸（23 张）
│   ├── fonts/                   #   自托管 HarmonyOS Sans 子集 + CSS
│   ├── icon/                    #   站点图标 / PWA 图标
│   ├── lib/iconfont.js          #   图标 sprite
│   └── favicon.ico|.png
├── scripts/                     # 本地辅助脚本
│   ├── start-dev.ps1            #   启动开发服务器（5588）
│   ├── build.ps1                #   构建生产包（dist/）
│   └── serve-dist.ps1           #   静态托管构建产物（5589）
├── src/                         # 应用源码
│   ├── api/                     #   接口封装（搜索建议）
│   ├── assets/                  #   默认搜索引擎、默认捷径配置
│   ├── components/
│   │   ├── common/              #   通用组件（Provider、SvgIcon）
│   │   ├── layout/              #   页面骨架（Cover 壁纸、LoadingScreen 加载页、TimeInfo 时钟、Footer 页脚）
│   │   ├── panel/               #   功能面板（AllFunc 容器、AllSet 设置、AllBox 捷径、ShortCut）
│   │   └── search/              #   搜索相关（SearchInp、SearchEngine、Suggestions）
│   ├── stores/                  #   Pinia：站点数据 / 运行状态
│   ├── style/                   #   全局样式与主题变量
│   ├── utils/                   #   时间、输入识别、链接、书签、存储、防抖等
│   ├── App.vue                  #   根组件
│   └── main.js                  #   入口
├── tests/                       # Node 内置测试（URL/输入识别/书签/存储/时间/防抖）
├── .github/workflows/ci.yml     # lint + format + test + build
├── index.html                   # HTML 模板（注入 .env 变量）
├── .env                         # 站点信息（标题、作者、图标、备案号等）
├── .editorconfig                # 编辑器统一风格
├── vite.config.js               # 基础构建配置
├── vite.local.config.js         # 本地运行配置（端口、host、watch 忽略）
├── package.json / pnpm-lock.yaml
├── pnpm-workspace.yaml          # pnpm 构建白名单与依赖布局
└── README.md
```

## 九、站点配置

**构建期配置**（改完需重新构建）在根目录 `.env`：

> 请不要把个人标题、作者、备案号等隐私信息写进会提交到 Git 的 `.env`；在本地创建 `.env.local` 覆盖同名变量即可（Vite 会自动读取，且该文件已被 `.gitignore` 忽略）。

| 变量                                      | 说明                       |
| ----------------------------------------- | -------------------------- |
| `VITE_SITE_TITLE`                         | 站点标题                   |
| `VITE_SITE_ANTHOR`                        | 作者                       |
| `VITE_SITE_KEYWORDS` / `VITE_SITE_DES`    | SEO 关键词 / 描述          |
| `VITE_SITE_LOGO` / `VITE_SITE_APPLE_LOGO` | favicon 与 touch icon 路径 |
| `VITE_SITE_COPYRIGHTLINK`                 | 页脚版权链接               |
| `VITE_INPUT_TIP`                          | 搜索框提示词               |
| `VITE_ICP`                                | 备案号，不需要留空         |

**运行期配置**：页面上右键 → 设置（搜索引擎、快捷方式、壁纸、遮罩、模糊、时间样式、显秒、农历、12 小时制等），全部存 `localStorage`；「设置 → 其他设置」的「备份 / 恢复」可将快捷方式下载为 HTML 书签文件或上传书签文件导入。

**默认捷径**：`src/assets/defaultShortCut.json`（数组，含 `id` / `name` / `url`）。
**壁纸**：`public/background/`，增删图片后同步修改 `src/components/layout/Cover.vue` 里的随机数（当前为 `Math.random() * 23 + 1`）。

## 十、构建产物与部署

| 文件                             | 体积                 | gzip   |
| -------------------------------- | -------------------- | ------ |
| `assets/index-*.js`（首屏）      | 450 KB               | 136 KB |
| `assets/index-*.css`             | 22 KB                | 5 KB   |
| 异步：设置面板 `AllSet-*.js`     | 148 KB               | 40 KB  |
| 异步：快捷方式 `AllBox-*.js`     | 37 KB                | 12 KB  |
| 异步：农历 `LunarCalendar-*.js`  | 12 KB                | 6 KB   |
| 整站（含 23 张壁纸与自托管字体） | 19.7 MB / 205 个文件 | —      |

`dist/` 是纯静态文件，可直接放到 Vercel、Cloudflare Pages、Nginx 或任意静态空间：

- 单页应用，与 history 路由无关，`index.html` 放根路径即可，无需 rewrite 规则
- 构建带 PWA（`sw-v2.js` + 内联注册 + `manifest.webmanifest`）；`index.html` 会先注销旧 `/sw.js` 再注册 `/sw-v2.js`。部署时请对 `sw-v2.js` 设 `Cache-Control: no-cache, no-store, must-revalidate`，对 `index.html`、`registerSW.js`、`manifest.webmanifest` 设 `no-cache`，不要把 Service Worker 和入口 HTML 纳入 CDN 长缓存；极旧版本首次升级如仍是旧页，`Ctrl + F5` 一次即可切换
- 若用 Nginx，建议开启 `gzip` / `gzip_static`（构建会产出 `.gz`），并给带 hash 的静态资源加长缓存（注意上面的 `sw-v2.js` / `index.html` 例外）

## 十一、已知问题

- 构建时会输出 `DEPRECATION WARNING [legacy-js-api]`，来自 sass 1.108 与 Vite 4 的旧 JS API，不影响产物；想消掉可把 `sass` 固定到 `1.77.x`。
- 壁纸设置里的「随机壁纸」依赖第三方免费接口 `t.alcy.cc`，随时可能失效；长期使用建议本地壁纸或自定义 URL。
- 搜索建议使用百度 JSONP 接口，需要联网；接口不可用时只保留「快捷翻译 / 直接访问」等本地功能。
- 上游仓库已归档，`README` 里挂着的「一言 / 书签 / 备忘」始终未实现。

## 十二、致谢与许可

- 原项目：[imsyy/SNav](https://github.com/imsyy/SNav)（GPL-3.0），本项目在其基础上修改
- HarmonyOS Sans 字体文件来自原公共 CDN 分片并改为自托管，版权归原权利人
- 样式与交互灵感部分来自 [青柠起始页](https://limestart.cn/)
- 本项目同样采用 **GPL-3.0** 许可，二次分发请保留相同协议与版权声明
