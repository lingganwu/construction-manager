import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lgwu.constructionmanager',
  appName: '施工管理',
  // Android 启动页：www/construction-manager-v1.html，
  // Capacitor 固定加载 webDir 下的 index.html，因此 www/index.html 与
  // construction-manager-v1.html 内容一致（仅在 </body> 前多一行加载
  // capacitor-patch.js 的脚本标签，见 www/capacitor-patch.js 注释）。
  webDir: 'www',
  backgroundColor: '#1f4e79',
  server: {
    androidScheme: 'https'
  }
};

export default config;
