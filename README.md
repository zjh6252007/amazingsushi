# Amazing Sushi AYCE · Orlando

餐厅网站的静态演示版，包含首页、堂食菜单和外带点单演示。线上预览：[amazing-sushi-orlando-demo.vercel.app](https://amazing-sushi-orlando-demo.vercel.app/)。

## 本地预览

无需安装前端依赖，也无需构建。在仓库根目录运行：

```sh
python -m http.server 8000 --directory public
```

然后打开 http://localhost:8000/ 。主要入口是 `public/index.html`、`public/menu.html` 和 `public/order.html`；样式、脚本、字体、图片和响应式封面视频位于 `public/assets/`。

## 堂食扫码菜单

- 新桌卡直接用 `/qr.html`。已印的堂食桌卡 `/order.html?qr=1#apps-kitchen` 由 Vercel 按参数转到同一页，请保留此规则。普通 `/order.html` 仍是外带演示。指向 Toast 的二维码与本站无关。
- 堂食以 AS 菜单 v12 第 1–2 页为准。`public/assets/js/ayce-menu.js` 维护午晚餐菜品、用料、份量和标识，`public/qr.html` 维护价格与规则。外带的 `menu-data.js` 与堂食独立，只有图片共用 `public/assets/img/menu-demo/`；无对应照片的菜用文字列出。
- 扫码菜单可在顶部或分类面板切换 English / Español，首次按浏览器语言选择，之后优先读取本机偏好。按英文菜名在 `public/assets/js/ayce-es.js` 中更新西语译名和说明；价格、份量和图片沿用同一份数据。用餐规则按纸质菜单的 7 条写在 `qr.html` 搜索栏上方的 `#dining-rules`，修改时同步两种语言。
- 默认根据奥兰多的星期与时段预选，客人可手动切换。全天供应晚餐的固定节日（目前是圣诞节和元旦）写在 `public/assets/js/qr-menu.js` 开头的 `DINNER_ALL_DAY` 里，这些日期中午也默认选晚餐；增减节日时改这个列表。维护后检查两种餐段、原桌卡路径和普通外卖路径。
- 印刷前用未登录手机扫码检查正式域名。带 Vercel 登录保护的预览地址只供内测。

## 酒水页和节日通知

- 酒水页是 `/drinks.html`（Bar menu），入口在扫码菜单顶部的卡片、分类面板里 Drinks 下面一行、Drinks 分类末尾，以及搜索无结果时的提示。语言偏好与扫码菜单共用。
- 餐厅提供的海报放在 `public/assets/img/posters/`。四张酒水海报各有原尺寸和 720 宽两个 WebP：页面里显示 720 宽的，点“View larger”才加载原尺寸；节日弹窗里的两张图只有 720 宽，卡片上的缩略图是 240 宽。页面上每张海报旁边的文字清单是同一内容的英文和西语版本，手机阅读和读屏靠它。Soft drinks 一栏不在海报上，是纸质堂食菜单 DRINKS 里的那几款（没有标价），和扫码菜单的 Drinks 分类是同一份名单：增减时 `ayce-menu.js`、`ayce-es.js` 和 `drinks.html` 一起改。换海报或调价时，两个尺寸的图片和 `drinks.html` 里对应的文字、`data-es` 译文要一起改，并把图片地址后的 `?v=posters-1` 换成新编号（图片缓存一天）。季节性海报下架时删掉对应的 `<section>`、顶部的跳转链接，以及页脚里提到它的那半句：英文的 “Holiday cocktails are seasonal.” 和同一个 `data-es` 里的 “Los cocteles navideños son de temporada.”，后半句的 21 岁提示两种语言都保留。
- 扫码菜单顶部的节日卡片和弹窗都在 `qr.html` 里（`#holiday-card` 和 `#holiday`）。卡片上的 `data-from` 和 `data-until` 是奥兰多日期（含首尾两天），期间自动显示，过期自动隐藏。下一个节日改这两个日期和两处文字、海报即可；不再需要时把这两段直接删掉，菜单不受影响。弹窗中的营业时间和节日晚餐价说明与首页一致，首页改动时请同步。

## 隐私政策和短信条款

- `/privacy.html` 是隐私政策，`/terms.html` 是排队短信的条款，首页、堂食菜单页和外带页的页脚都有链接。短信服务商 Twilio 审核餐厅的发信号码时会打开这两页，提交后不要改文件名或删页。
- 审核要求的原句由 `scripts/check-site.mjs` 核对，不能改写，例如隐私政策里以 “All the above categories exclude” 开头的那一句。
- 内容必须和实际做法一致。这些情况要同步修改，并更新两页顶部的日期：外带页开始真正把订单、姓名或电话发出去，网站加了统计或广告代码，换了网站托管商或地图，排队收集的资料或短信的内容有变化。

## 自动检查与发布

- 在仓库根目录用 Node.js 24 运行 `node scripts/check-site.mjs`，无需安装依赖。它检查静态资源、脚本语法、旧桌卡跳转、外卖与堂食目录隔离、双语份量、图片和 AS v12 分类顺序，以及酒水页的双语价格、跳转链接、软饮名单（须与扫码菜单的 Drinks 分类一致）和节日卡片日期。纸质菜单换版时请同步核对脚本里的分类顺序和午晚餐总数。
- 推送分支后，GitHub Actions 运行 **Site checks**，Vercel 的 GitHub 集成负责部署。建议先推送非 `main` 分支、检查预览和二维码，再合入 `main` 发布正式站。
- Vercel 在构建时独立运行同一检查，失败时不会切换正式域名。无需在 GitHub 保存 Vercel 令牌，也不要再添加一套重复部署的工作流。
- 回退时可在 Vercel 选择上一个正常的正式部署，并在 GitHub 撤销有问题的提交，保持 `main` 与线上版本一致。

## 部署和演示范围

- Vercel 的静态输出目录为 `public`，配置见 `vercel.json`。当前演示配置要求搜索引擎不要索引。
- 外带点单是演示流程，不会把订单发送给餐厅。
- 评论区目前展示明确标注的 4–5 星示例卡片，不会请求 Google Reviews API。
- 随附字体与图片的来源说明见 `public/assets/fonts/LICENSE.txt` 和 `public/assets/img/sushi-bar/photo-credits.txt`。
