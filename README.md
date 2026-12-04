# Amazing Sushi AYCE · Orlando

餐厅网站的静态演示版，包含首页、堂食菜单和外带点单演示。线上预览：[amazing-sushi-orlando-demo.vercel.app](https://amazing-sushi-orlando-demo.vercel.app/)。

## 本地预览

无需安装前端依赖，也无需构建。在仓库根目录运行：

```sh
python -m http.server 8000 --directory public
```

然后打开 http://localhost:8000/ 。主要入口是 `public/index.html`、`public/menu.html` 和 `public/order.html`；样式、脚本、字体、图片和响应式封面视频位于 `public/assets/`。

## 部署和演示范围

- Vercel 的静态输出目录为 `public`，配置见 `vercel.json`。当前演示配置要求搜索引擎不要索引。
- 外带点单是演示流程，不会把订单发送给餐厅。
- 评论区目前展示明确标注的 4–5 星示例卡片，不会请求 Google Reviews API。
- 随附字体与图片的来源说明见 `public/assets/fonts/LICENSE.txt` 和 `public/assets/img/sushi-bar/photo-credits.txt`。
