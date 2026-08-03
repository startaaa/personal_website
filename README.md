# 个人博客

一个使用原生 HTML、CSS 和 JavaScript 构建的响应式个人技术博客。

在线访问：https://startaaa.github.io/personal_website/

文章管理：[ARTICLE_GUIDE.md](ARTICLE_GUIDE.md)

## 功能

- 响应式首页与文章详情页
- 浅色、深色主题切换与本地保存
- 按分类筛选文章
- 按关键词搜索文章
- 搜索结果数量与一键清空
- 文章目录、阅读进度和代码复制
- 原生分享、链接复制和本地反馈
- RSS 订阅与自定义 404 页面
- GitHub Actions 自动断链检查与手动 Lighthouse 验收
- 上一篇、下一篇文章导航
- 返回顶部按钮
- 基础 SEO 与无障碍支持

## 本地使用

直接使用浏览器打开根目录中的 `index.html` 即可浏览。

如果编辑器提供本地服务器功能，也可以通过本地服务器打开，以获得更接近正式网站的访问方式。

## 项目结构

```text
personal_website/
├── articles/           # 文章详情页
├── css/style.css       # 全站样式
├── images/favicon.svg  # 网站图标
├── js/script.js        # 全站交互
├── scripts/check-site.mjs # 发布前站点检查
├── scripts/article-manager.mjs # 文章数据与页面同步
├── data/articles.json  # 文章信息的唯一数据源
├── manage-articles.cmd # 可双击运行的中文管理菜单
├── ARTICLE_GUIDE.md    # 新增、修改和发布文章说明
├── index.html          # 首页
├── archive.html        # 文章归档页
├── about.html          # 关于我页面
├── sitemap.xml         # 搜索引擎站点地图
├── robots.txt          # 搜索引擎抓取规则
├── feed.xml            # RSS 订阅
├── 404.html            # 自定义错误页
├── BLOG_PLAN.md        # 建设计划书
├── PRACTICAL_BLOG_PLAN.md # 实用化建设计划书
└── README.md           # 项目说明
```

## 新增文章

1. 复制 `articles` 目录中的一篇现有文章。
2. 修改文件名、页面标题、描述、日期和正文。
3. 在 `index.html` 的文章区域增加一张文章卡片。
4. 设置文章卡片的 `data-category` 分类。
5. 将“阅读全文”的 `href` 指向新文章文件。
6. 更新相邻文章的上一篇、下一篇链接。
7. 更新首页个人资料区域中的文章数量。
8. 在电脑和手机宽度下测试链接、主题、搜索和分类。

## 内容维护原则

- 文件名使用简短的英文小写单词和连字符。
- 每个页面只使用一个主要一级标题。
- 每篇文章都填写独立的 `title` 和 `description`。
- 日期使用带 `datetime` 属性的 `time` 标签。
- 添加图片时同时填写有意义的 `alt` 文本。

## 后续计划

详细路线与完成标准见 `BLOG_PLAN.md`。
