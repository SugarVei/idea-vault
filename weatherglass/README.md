# Weatherglass · 玻璃天气箱

双击同目录的 **index.html** 即可打开。推荐使用启用硬件加速、支持 WebGL 2 的 Chrome、Edge 或 Firefox。页面内嵌了 Three.js、地形、材质和声音合成代码，首次打开也可以断网。

这个本地版本依据 Leon Lin（@LexnLin）的公开演示和预览独立实现。地形、植被、声音和天气参数均在本项目中重新生成。[原始 Artifact](https://claude.ai/artifact/3bhygX763cPdpcHQYmfrPk) · [作者演示](https://x.com/LexnLin/status/2108159248148611292)

右上角的场记板开启电影运镜。镜头沿码头、瀑布和小屋移动，焦点跟随景物。点击画面可接手当前机位，点停或按 `R` 返回展柜全景。[线上作品](https://works.sugarv.mom/weatherglass/) · [直接观看运镜](https://works.sugarv.mom/weatherglass/?view=film)

## 操作

| 控件 | 操作与效果 |
| --- | --- |
| 手形 | 拖动空白处旋转展柜；长按云朵降雨，拖动云朵移动雨区，快速左右来回摇晃触发闪电。拖动太阳或月亮调整时间。 |
| 风刷 | 在山谷上划动，风会沿笔划方向推动云雾。 |
| 雨云 | 按住或划过地面，让雨云跟随；冬季会降雪。 |
| 雾刷 | 沿山谷涂出低处的雾气。 |
| 玻璃 | 选中后前侧玻璃起雾，拖动可擦出清晰的轨迹。 |
| 左下时钟 | 拖动时间曲线或点击播放键，让昼夜自动交替。 |
| 右下季节盘 | 点选四季标记、拖动圆环，或点击中心依次切换季节。 |
| 视角与声音 | 滚轮或双指缩放，点击左上标题复位。右上可开启环境音、全屏或隐藏控制栏。 |

快捷键：`1` 到 `5` 选择工具，`空格` 控制时钟，`C` 切换运镜，`M` 切换声音，`H` 切换控制栏，`F` 切换全屏，`R` 复位视角。

## 材质与渲染

岩壁与草甸混合使用 Rob Tuytel 拍摄的 CC0 纹理。木座采用 Jenelle van Heerden 的胡桃木饰面，桌面采用 Dimitrios Savva 和 Rico Cilliers 的木桌扫描。纹理在构建时嵌入网页。[Mossy Rock](https://polyhaven.com/a/mossy_rock) · [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) · [Walnut Veneer](https://polyhaven.com/a/walnut_veneer) · [Wood Table 001](https://polyhaven.com/a/wood_table_001) · [Poly Haven 许可](https://polyhaven.com/license)

展柜与湖面使用 Oliksiy Yakovlyev 拍摄的画室高动态范围环境光，玻璃箱内的山林倒影来自镜像机位。相机按场景深度处理景深、接触阴影与光束。合成器实时生成水声、风雨和鸟鸣，浏览器会在用户开启声音后启动音频。[Artist Workshop](https://polyhaven.com/a/artist_workshop)

## 修改源码

安装 Node.js 后，在此目录执行以下命令。

```sh
npm ci
npm run build
npm start
```

构建命令将 `src/` 打包为同目录的 `index.html`。本地服务器默认监听 [127.0.0.1:4173](http://127.0.0.1:4173/)，可通过环境变量 `PORT` 调整。
