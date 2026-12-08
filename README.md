# 施工管理工具 — Windows 桌面版 + Android App

施工管理工具 v1.0（单文件网页应用）的打包工程：Windows exe 用 Electron 打包，
Android App 用 Capacitor 打包，两个平台都由 GitHub Actions 自动构建。

- 应用名：施工管理
- Windows 应用名（electron-builder）：`construction-manager`
- Android 应用 id：`com.lgwu.constructionmanager`
- 数据：全部保存在本机 localStorage（键名 `sggl_db_v1`），不联网。

## 项目文件清单

| 文件 | 说明 |
|---|---|
| `construction-manager-v1.html` | 工具本体（已交的 v1.0 单文件应用，未改动；Electron 直接加载它） |
| `construction-manager-manual-v1.md` | 随附的用户手册 |
| `package.json` | 依赖 + 构建脚本 + electron-builder 配置（只打 Windows x64） |
| `main.js` | Electron 主进程：加载同目录 html，窗口 1280×800，可最大化 |
| `capacitor.config.ts` | Capacitor 配置：appId、应用名、webDir `www` |
| `www/index.html` | Android 启动页，与 v1.html 内容一致，仅多一行加载 `capacitor-patch.js` |
| `www/construction-manager-v1.html` | 同上，原名备份 |
| `www/capacitor-patch.js` | Android 导出补丁（见下） |
| `build/icon.ico` / `build/icon.png` | 应用图标（ico 供 Windows 安装包用） |
| `android/` | Capacitor 生成的 Android 原生工程（`npx cap add android` 的结果） |
| `.github/workflows/build-windows.yml` | Windows 构建 |
| `.github/workflows/build-android.yml` | Android 构建 |

## 本地构建

先装好 Node.js 20（或更新），再：

```bash
npm install
```

### Windows exe（在 Windows 电脑上跑）

```bash
npm run dist:win
# 或直接启动调试：
npm start
```

产物在 `dist/` 目录：

- `施工管理-1.0.0-setup-x64.exe` —— 安装包（NSIS，可选安装目录、桌面快捷方式）
- `施工管理-1.0.0-portable-x64.exe` —— 绿色免安装版，双击即用

注意：Windows 安装包（NSIS）只能在 Windows 上打；在 Linux/Mac 上跑
`electron-builder --win` 会因缺少 wine 而失败，属正常现象，以 GitHub Actions
的 windows-latest 构建结果为准。

### Android App

```bash
npx cap sync android
cd android && ./gradlew assembleDebug   # Windows 上用 gradlew.bat
```

产物：`android/app/build/outputs/apk/debug/app-debug.apk`，拷到手机安装即可。
也可以用 Android Studio 打开 `android/` 目录点 Run。

本机没有 Java 17 时 `./gradlew` 跑不起来，属正常现象，以 GitHub Actions 的
构建结果为准（workflow 里装了 Java 17）。

## GitHub 上怎么构建

1. 主号新建仓库，把本目录全部文件推上去（`node_modules/`、`dist/` 不用推，
   已在 `.gitignore` 里）。
2. 打开仓库的 **Actions** 页，选 `Build Windows` 或 `Build Android`，
   点 **Run workflow** 即可手动触发。
3. 也可以打 tag 自动构建并发 Release：

```bash
git tag v1.0.0
git push origin v1.0.0
```

## 产物在哪里下载

- **手动触发的构建**：Actions → 对应那次运行 → 最下方的 **Artifacts**
  （`windows-installers` / `app-debug-apk`），点开下载。Artifacts 默认保留 90 天。
- **打 tag 的构建**：仓库 **Releases** 页的 `v1.0.0` 版本下，直接下载 exe / apk。

## Android 端数据与备份说明

- **localStorage 正常保存**：Capacitor 的 WebView 默认开启 localStorage，
  数据存在应用数据目录里，退出重进不丢失；卸载 App 或清除应用数据会丢，
  务必先导出备份。
- **导出（备份 JSON、各功能 CSV、报表 CSV）**：Android WebView 不支持
  `<a download>` 下载 blob 链接，原工具点导出会没反应。因此 `www/index.html`
  在 `</body>` 前多加载了一行 `www/capacitor-patch.js`：它只在 Capacitor 环境里
  生效，拦截 blob 下载点击，改走 `@capacitor/filesystem` 写文件，保存到手机
  存储的 `Documents/文件名`，文件管理器里能找到。浏览器里打开时该补丁静默
  不执行，行为与原文件一致。
- **导入备份**：用的是 `<input type=file>` + FileReader，WebView 原生支持，
  点「导入备份文件」选 JSON 即可。

## 图标

`build/icon.ico` 是用脚本生成的简单图标（蓝底 + 黄色安全帽 + CM 字样），
已包含 16/32/48/64/128/256 六种尺寸；想换图标时替换 `build/icon.ico`
（Windows 安装包用）即可，`main.js` 里图标缺失时不报错、直接跳过。
Android 图标在 `android/app/src/main/res/` 里由 Capacitor 生成，如需更换
可用 Android Studio 的 Image Asset 功能替换。
