/* 施工管理工具 · Windows 桌面版（Electron 主进程）
 * 入口：同目录的 construction-manager-v1.html（单文件应用，无外部依赖）。
 * 数据：localStorage，由 Electron 自动保存在用户数据目录，关闭重开不丢失。
 */
'use strict';

const { app, BrowserWindow, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const APP_FILE = 'construction-manager-v1.html';

function createWindow() {
  const iconPath = path.join(__dirname, 'build', 'icon.ico');
  const options = {
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 600,
    maximizable: true, // 可最大化
    resizable: true,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  };
  // 图标缺失不报错：只在文件存在时设置
  if (fs.existsSync(iconPath)) {
    options.icon = iconPath;
  }

  const win = new BrowserWindow(options);
  win.loadFile(path.join(__dirname, APP_FILE));
  win.once('ready-to-show', () => win.show());
  return win;
}

function buildMenu() {
  // 只保留基本项：文件 / 视图 / 帮助
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '重新加载',
          accelerator: 'CmdOrCtrl+R',
          click: (item, focusedWindow) => { if (focusedWindow) focusedWindow.reload(); }
        },
        { type: 'separator' },
        { label: '退出', accelerator: 'Alt+F4', role: 'quit' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { label: '切换全屏', accelerator: 'F11', role: 'togglefullscreen' },
        { label: '开发者工具', accelerator: 'F12', role: 'toggleDevTools' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于施工管理工具',
          click: () => {
            dialog.showMessageBox({
              type: 'info',
              title: '关于',
              message: '施工管理工具 v' + app.getVersion(),
              detail: '施工现场日常管理工具。数据保存在本机，换电脑前请先在「数据管理」里导出备份。'
            });
          }
        }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    buildMenu();
    createWindow();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}
