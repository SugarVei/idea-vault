# PUNCH DRIVE · 重拳飞车 4.3

[正式入口](https://works.sugarv.mom/sumo-cars/) · [游戏源码](https://github.com/SugarVei/sumo-cars) · [本次构建对应的提交](https://github.com/SugarVei/sumo-cars/commit/7fda4588b743ff85148d5ae52ed038c3fd2754dc) · [操作说明](https://github.com/SugarVei/sumo-cars/blob/main/使用说明.md)

首页点「快速开赛」进入云海上的工业测试场 3v3。首次驾驶赛道红「疾风」从跟车视角开局，已保存的车漆和镜头偏好会保留。WASD 或方向键驾驶，Shift 漂移，空格释放氮气。按住鼠标左键或 J 蓄力，右键快拳。Q 使用竞速道具或熔毁小跳。单人擂台按 V 切换全场和跟车视角，Esc 暂停，结算按空格或 Enter 再来一局。

## 发布方式

1. 在 SugarVei/sumo-cars 仓库运行 `npm ci`、`npm run typecheck`、`npm run build`，按该仓库 README 运行验收。
2. 把构建产物 `Sumo Cars.html` 原样复制为此处的 `index.html`，同步 `THIRD-PARTY-LICENSES.txt` 和作品集预览图。
3. 记录源码提交号，核对 GitHub Pages 部署后的文件与离线包一致。

当前 HTML 的 SHA-256 为 `10547cc9a00224aad3f1d9d82523dae0f44978ad4612d60835e772329bd907e5`。网页运行无需外部资源。目录原有的 Saltworks 模型、独立样式、脚本与 Python 重打包工具保留作历史资料，当前构建不调用这些文件。
