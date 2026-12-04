# MIRÉ — Drop 01 / After Hours

基于 Scrolltide 公开展示独立实现的交互服装网页。人物和服饰图像取自公开演示画面，页面结构、滚动动画、商品热点和本地购物袋为本次复刻实现。原作展示可见 [Scrolltide · MIRÉ](https://www.scrolltide.co/templates/mire)。

## 本地运行

解压整个文件夹后，在浏览器里打开 `index.html`。也可以在此目录运行 `python -m http.server 8000`，访问 `http://localhost:8000/`。项目无需安装依赖或构建。

## 文件

- `hero.js` 和 `hero.css` 控制视线跟随、滚动帧序列、服饰散开和商品热点。
- `editorial.js` 和 `editorial.css` 包含 Lookbook、宣言、洗护标签、访客名单和页脚。
- `site.js` 和 `site.css` 负责导航、购物袋和通用样式。
- `assets/` 包含全部动画帧图集、造型照、商品图和本地字体。字体许可证随字体保存在 `assets/fonts/` 中。

购物袋和访客名单保存在当前浏览器。线上作品及打包源码可从[作品页](https://works.sugarv.mom/mire/)访问。
