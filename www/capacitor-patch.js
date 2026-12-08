/* Android 端导出补丁：仅在 Capacitor 原生环境里生效，浏览器里打开时静默不执行。
 *
 * 原因：Android WebView 不支持 <a download> 下载 blob: 链接。原工具的全部导出
 * （备份 JSON、各功能 CSV、报表 CSV）都走 downloadText() -> a[download].click()，
 * 在手机上点导出会没有任何反应。本补丁拦截这类点击，改走 Filesystem 写文件。
 *
 * 导入（<input type=file> + FileReader）在 WebView 里原生可用，无需处理。
 * localStorage 在 WebView 里默认开启，数据保存在应用数据目录，正常保存。
 */
(function () {
  var cap = window.Capacitor;
  if (!cap || !cap.Plugins || !cap.Plugins.Filesystem) return; // 非 App 环境：什么都不做
  var Filesystem = cap.Plugins.Filesystem;

  var origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    var href = this.getAttribute('href') || '';
    var filename = this.getAttribute('download');
    if (filename && href.indexOf('blob:') === 0) {
      fetch(href)
        .then(function (resp) { return resp.text(); })
        .then(function (text) {
          return Filesystem.writeFile({
            path: filename,
            data: text,
            directory: 'DOCUMENTS',
            encoding: 'utf8',
            recursive: true
          });
        })
        .then(function () {
          alert('已保存到手机存储 Documents/' + filename + '，可在文件管理器里查看。');
        })
        .catch(function (err) {
          alert('保存失败：' + (err && err.message ? err.message : err) + '，请重试。');
        });
      return; // 不执行原来的点击（WebView 里本来也不会下载）
    }
    return origClick.call(this);
  };
})();
