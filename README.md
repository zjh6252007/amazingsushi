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
- 扫码菜单可在顶部或分类面板切换 English / Español，首次按浏览器语言选择，之后优先读取本机偏好。按英文菜名在 `public/assets/js/ayce-es.js` 中更新西语译名和说明；价格、份量和图片沿用同一份数据。用餐规则修改时请同步检查 `qr.html` 中的两种语言。
- 默认根据奥兰多的星期与时段预选，节假日为全天晚餐，客人可手动切换。维护后检查两种餐段、原桌卡路径和普通外卖路径。
- 印刷前用未登录手机扫码检查正式域名。带 Vercel 登录保护的预览地址只供内测。

## 自动检查与发布

- 在仓库根目录用 Node.js 24 运行 `node scripts/check-site.mjs`，无需安装依赖。它检查静态资源、脚本语法、旧桌卡跳转、外卖与堂食目录隔离、双语份量、图片和 AS v12 分类顺序。纸质菜单换版时请同步核对脚本里的分类顺序和午晚餐总数。
- 推送分支后，GitHub Actions 运行 **Site checks**，Vercel 的 GitHub 集成负责部署。建议先推送非 `main` 分支、检查预览和二维码，再合入 `main` 发布正式站。
- Vercel 在构建时独立运行同一检查，失败时不会切换正式域名。无需在 GitHub 保存 Vercel 令牌，也不要再添加一套重复部署的工作流。
- 回退时可在 Vercel 选择上一个正常的正式部署，并在 GitHub 撤销有问题的提交，保持 `main` 与线上版本一致。

## 部署和演示范围

- Vercel 的静态输出目录为 `public`，配置见 `vercel.json`。当前演示配置要求搜索引擎不要索引。
- 外带点单是演示流程，不会把订单发送给餐厅。
- 评论区目前展示明确标注的 4–5 星示例卡片，不会请求 Google Reviews API。
- 随附字体与图片的来源说明见 `public/assets/fonts/LICENSE.txt` 和 `public/assets/img/sushi-bar/photo-credits.txt`。
