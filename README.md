# 创意仓库 · Idea Vault

磨砂玻璃卡片风格的个人创意仓库，收着我做过的可交互网页作品，以及标注原作者的开源作品和创作工具收藏。中英双语，深色主题。

线上地址：https://works.sugarv.mom/

## 结构

| 文件 | 作用 |
|---|---|
| `index.html` | 页面骨架 |
| `style.css` | 全部样式 |
| `app.js` | 渲染卡片、详情、筛选、语言切换，以及管理员登录和导入 |
| `panorama.js` / `panorama.css` | 横向立体全景展示 |
| `arc-coverflow.js` / `arc-coverflow.css` | 弧形卡片展示，独立实现公开预览中的布局与交互 |
| `dissolve-carousel.js` / `dissolve-carousel.css` / `dissolve-effect.js` | 粒子轮播与封面溶解效果 |
| `particles-background.js` | 覆盖完整视口的粒子场：推开、点击扩散、回弹，跟随浏览器原生刷新率，不设帧率上限 |
| `particle-background.css` | 首页与两个设计画廊共用的背景层，适配各页面配色 |
| `background-controls.js` | 启动粒子背景，离开页面时释放 |
| `config.js` | Supabase 地址和 publishable key（可公开，数据库有行级权限保护） |
| `data/seed.json` | 内置作品资料与预览图构建素材。线上展示和密码状态以数据库为准 |
| `assets/` | 内置作品的配图 |
| `supabase/migrations/` | 数据库表、权限和图片存储桶的定义 |
| `serve.mjs` | 本地预览服务器 |

## 本地预览

```bash
node serve.mjs
```

然后打开 http://127.0.0.1:8420/ 。页面用了 ES 模块，直接双击 `index.html`（file:// 协议）打不开。

## 展示方式

作品分类右侧的五个按钮依次切换网格、全景、弧形、粒子和小卡片展示。所选视图保存在当前浏览器中。
弧形展示参考 [Coverflow 5 的公开预览](https://www.shadcnblocks.com/block/coverflow5)，使用本站作品封面。
左右拖动卡片外的区域、方向键或点击侧卡可切换作品；点击下方标题打开详情。
全景展示中的居中网页和交互作品默认加载可操作预览，直接在卡片内体验；只保留一张居中预览，避免同时加载多个网页。预览期间暂停自动轮播，可点「返回封面」恢复封面；封面卡片仍可点击查看详情。视频需点击播放，密码卡片仍先验证密码。
弧形展示保留「互动预览」按钮，点击后可在卡片内操作。
弧形展示可用 Home / End 跳到首尾。手机纵向滑动可滚动页面。
粒子展示参考 [MetalForge 的 Thanos 演示](https://metalforge.xyz/carousel#effect=thanos) 独立实现。卡片随拖动移动和缩放，离开中心的封面逐渐化成向外飘散的颗粒。支持手机横滑、横向滚动、轮播获得焦点后的滚轮操作，以及方向键和上一件／下一件按钮。有三件以上作品时循环浏览。
小卡片按屏幕宽度调整列数。点击封面查看作品详情，卡片右上角的菜单可以收藏或置顶作品。
上传新作品时，同时制作该作品的方形预览。根据内容选择实机画面、界面细节或视频帧，并在下方给标题留白。将 WebP 保存到 `assets/compact/`，与作品的本地首张封面同名。对于外部封面，在 `compact-artwork.js` 中登记封面网址和预览文件名。

运行 `python scripts/build-compact-samples.py`（需要 Pillow）即可从成品生成随页面加载的低分辨率预览。更新已有小卡片时，同步更新浏览器缓存版本并在桌面和手机宽度下查看主体、标题和图片加载效果。
五种样式共用分类、搜索、收藏、置顶和密码验证，支持双语、深色主题及减少动态效果设置。

## 导入新创意

1. 打开 `https://works.sugarv.mom/#admin`，右上角会出现「管理员登录」。
2. 第一次用：填邮箱和密码，点「首次注册」，去邮箱点确认链接，回到本站登录。
3. 登录后如果显示「未授权」，把弹窗里的账号 ID 加进 `vault_admins` 表（让 Claude 来做，或在 Supabase SQL Editor 执行
   `insert into public.vault_admins (user_id) values ('<账号 ID>');`），刷新页面。
4. 成为管理员后，点右上角「＋ 导入」或最后那张「导入新创意」卡片：上传图片（自动压缩成 WebP，并从封面取主色）、填中英文案，保存即发布。
5. 详情弹窗里可以「编辑」、「删除」或「设置访问密码」。取消勾选「发布」可以存成只有自己看得到的草稿。
6. 表单底部可以「从 JSON 导入」（一条会填进表单，多条直接批量导入）、「导出全部 JSON」备份，或下载 JSON 模板。

## 数据

- Supabase 项目 `usb-flip-game`，与日落柑橘港共用，本站的表都以 `vault_` 开头：`vault_ideas`（作品）、`vault_admins`（管理员）。
- 图片存在公开存储桶 `idea-vault`，单张上限 5 MB。
- 所有人只能读取已发布的作品；只有 `vault_admins` 里的账号能新增、修改、删除作品和上传图片。

## 部署

GitHub Pages，从 `main` 分支根目录发布。推送后等待 `pages build and deployment` 工作流成功。

自定义域名为 `works.sugarv.mom`，发布时保留根目录的 `CNAME` 文件。Spaceship 的 DNS 记录为 `CNAME works → sugarvei.github.io`，TTL 为 30 分钟。HTTPS 证书由 GitHub Pages 自动管理。

Supabase Auth 的 Redirect URLs 已添加 `https://works.sugarv.mom/`，供注册确认邮件返回本站。该 Supabase 项目与其他应用共用，调整回调地址时保留其他应用的配置。

新域名需要重新登录管理员账号。作品数据仍来自原 Supabase 项目；浏览器本地收藏、置顶和轻练记录按域名分别存储，不会自动从旧网址迁移。

## 卡片置顶

每张作品卡片都有图钉按钮，访客无需登录即可置顶或取消置顶。可同时置顶多张，最近置顶的卡片排在最前，取消后恢复原来的作品顺序；搜索、分类和收藏筛选仍然有效。

置顶偏好只保存在当前浏览器的 `vault-pins` 本地存储中，同一域名的其他标签页会同步更新。不同访客互不影响，不跨设备同步；清除站点数据会清除置顶选择。浏览器禁止保存时，本页仍可临时置顶。

## Sugar · 简历与求职管理

网站入口为 https://www.sugarv.mom/ ，源码为 https://github.com/SugarVei/sugar-job-system 。作品卡片包含总览、简历库和面试日历三张截图，来自该项目 README 的虚构演示数据；线上作品表和内置备用数据均收录该条目。卡片展示这些演示截图，避免实时嵌入时只显示登录页；详情中的在线入口仍指向正式网站。

## 单件作品的访问密码

管理员在作品详情底部点「设置访问密码」，输入 4 至 128 个字符后保存。已加锁的作品可以在同一位置更换或移除密码。管理员登录后可直接进入作品详情。

访客每次从作品集打开受保护的作品时都要输入密码。预览、体验链接、源码和下载入口随详情一起解锁。密码由 Supabase 验证，管理员导出的作品 JSON 不包含密码。Sugar’ memory 原有的访问密码继续有效。

保护范围是本作品集的入口。独立网站、公开源代码仓库和以前公开发布的文件仍按各自的托管权限访问。后续新增作品可通过管理页导入，数据库暂时不可用时页面提供重新加载。

## 开源收藏与图片来源

- 交互背景沿用 Bencho Particles 的推开、冲击波和弹簧回弹机制（用户提供的 MIT 许可源码，[原站许可说明](https://bencho.dev/licence)），保留相关物理解释注释。粒子均匀铺满整个视口，滚动到页面任何位置仍有背景；首页、GPT-UI 设计画廊和 Muse-UI 设计画廊均接入。没有圆形等聚合轮廓，也不设人为帧率上限，每个可用的浏览器动画帧均可更新。保留静止休眠、后台及弹窗暂停；按钮、链接和手机滚动行为不变。背景色跟随各页面原有主题。

- Model 3 汽车拆解图谱：`assets/car-atlas-*.jpg` 为线上网页的真实运行截图，展示内置参考模型的拆解、装配和部件详情。该模型为简化展示，非原厂工程数据。
- Factory Anatomy：原作者 Senthee / 吴斌与协作助手，[原仓库](https://github.com/Sentheecode/factory-anatomy)。`assets/factory-anatomy-*.webp` 为原仓库的六张场景预览图，[MIT 许可](assets/licenses/factory-anatomy-MIT.txt)。
- Anatomy：原作者 Ryan / wheresryan22，[原仓库](https://github.com/wheresryan22/anatomy)。`assets/anatomy-skill-*.webp` 为原仓库的发动机、波纹水槽和旋钮示例截图，[MIT 许可](assets/licenses/anatomy-MIT.txt)。
- 上述两项在卡片介绍中署名原作者，详情中标注为开源收藏，访问入口保留原项目链接。
- 字体：中文为 MiSans（通过 jsDelivr 按需分片加载），西文为 Geist（`assets/fonts/Geist-Latin.woff2` 为拉丁字符子集，[OFL 许可](assets/licenses/geist-OFL.txt)）。

## 石间 · 磁盘空间

新增石间工具条目，包含石头 / 3D 热力柱 / 手机端的真实网页截图；在线体验为 https://sugarvei.github.io/shijian-stone-space/ ，源码及 Windows 便携包安装说明见 https://github.com/SugarVei/shijian-stone-space 。网页使用固定分类数据，桌面版扫描真实目录；安装包在仓库 Releases。

## 工厂模型设计

分类键为 `factory`，中英文标签为「工厂模型设计 / Factory Model Design」，可通过 https://works.sugarv.mom/?category=factory 直接打开。资源使用官方固定封面，详情链接到原作者页面；数据库与内置数据均包含以下五项：

- [NVIDIA CAD to SimReady](https://github.com/NVIDIA/skills/tree/main/skills/omniverse-cad-to-simready)：官方代理技能与安装说明。
- [Airsup Factory Skill](https://www.airsup.ai/lab/factory-skill)：生产线离散事件仿真技能。
- [Airsup Machine Skill](https://www.airsup.ai/lab/skill)：交互式机械模型技能。
- [NVIDIA SimReady Assets](https://huggingface.co/datasets/nvidia/simready-assets)：官方 OpenUSD 资产数据集。
- [22 个工厂仓储模型精选](https://works.sugarv.mom/factory-models/)：本仓库的轻量预览页，支持双语搜索和分类筛选，下载入口指向官方固定版本资产页。

前四项卡片封面使用各官方页面／仓库公开的分享预览图。`factory-models/images/` 与 `assets/factory-models-cover.png` 为 NVIDIA SimReady Assets 随包提供的官方缩略图，保留原图；许可为 CC BY 4.0，完整来源与署名见 `factory-models/credits.html` 和 `factory-models/CC-BY-4.0.txt`。本站只发布预览图与资源链接，完整 USD、材质及纹理不进入此仓库。

小卡片中的 NVIDIA CAD 转 SimReady、官方模型库和工厂仓储精选三张预览使用上述 NVIDIA 缩略图，做了抠图、重新构图、配色和线稿处理。两张 Airsup 小卡片取自对应官方示例的装配线与发动机剖面预览。
