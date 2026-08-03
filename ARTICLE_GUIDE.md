# 文章新增与修改指南

现在不需要手工同时修改首页、归档、RSS 和 sitemap。文章管理助手会自动完成这些重复工作。

## 最简单的使用方式

双击项目根目录中的：

```text
manage-articles.cmd
```

菜单提供六项操作：

```text
1. 查看全部文章
2. 新增文章
3. 修改文章信息
4. 打开文章正文
5. 重建并检查网站
6. 发布修改到 GitHub Pages
```

## 新增文章

1. 双击 `manage-articles.cmd`。
2. 输入 `2`。
3. 按提示依次填写文章信息。

字段说明：

- 文章标题：页面上显示的中文标题。
- slug：文章的英文文件名。可以输入英文短语，系统会自动转换，例如 `A chicken and egg situation` 会变成 `a-chicken-and-egg-situation`。
- 文章摘要：显示在首页和归档页中的简短介绍。
- 分类英文名：例如 `javascript`、`git`。
- 分类显示名称：例如 `JavaScript`、`Git`。
- 标签：使用英文或中文逗号分隔，例如 `JavaScript,网络请求,Fetch`。
- 日期：必须使用 `YYYY-MM-DD`，例如 `2026-08-03`。
- 阅读时间：填写整数分钟数。
- 精选：输入 `y` 表示在首页精选区域展示，输入 `n` 表示不精选。

创建完成后会自动生成：

```text
articles/你的-slug.html
```

## 修改正文

在管理菜单中输入 `4`，再输入文章 slug。

文章会使用 VS Code 打开；如果系统找不到 VS Code 命令，则使用记事本打开。

新文章中会有两个标记：

```html
<!-- ARTICLE_BODY_START -->

这里是正文

<!-- ARTICLE_BODY_END -->
```

只修改两个标记之间的内容。例如：

```html
<!-- ARTICLE_BODY_START -->
<p>今天我学习了 Fetch API。</p>

<h2>发送第一个请求</h2>
<p>Fetch 可以向服务器请求数据。</p>

<pre><code>fetch("https://example.com/data")
    .then(response => response.json())
    .then(data => console.log(data));</code></pre>
<!-- ARTICLE_BODY_END -->
```

文章目录和代码复制按钮由 JavaScript 自动生成，不需要手写。

## 正文如何分段和排版？

每一个自然段都使用一组独立的 `<p>` 标签：

```html
<p>这是第一段内容。</p>

<p>这是第二段内容。</p>
```

不要在一个 `<p>` 中使用大量空格或连续按 Enter 来分段。HTML 会合并普通空格和换行。

二级标题使用：

```html
<h2>背景</h2>
```

三级标题使用：

```html
<h3>另一种观点</h3>
```

无序列表使用：

```html
<ul>
    <li>第一项</li>
    <li>第二项</li>
</ul>
```

有顺序的步骤使用：

```html
<ol>
    <li>第一步</li>
    <li>第二步</li>
</ol>
```

引用内容使用：

```html
<blockquote>
    <p>这里是一段引用内容。</p>
</blockquote>
```

正文段落已经通过 CSS 自动设置：

```css
text-indent: 2em;
```

`2em` 表示首行缩进两个当前字号的宽度，适合中文文章。你不需要在段首手动输入两个空格。

## 修改标题、摘要、分类或日期

1. 在菜单中输入 `3`。
2. 从列表中找到文章 slug。
3. 输入 slug。
4. 每个问题直接按 Enter 表示保留当前值，输入新内容表示修改。

完成后，管理助手会同步更新：

- 文章详情页
- 首页文章卡片
- 首页精选文章
- 文章归档页
- 分类筛选按钮
- 相关文章
- 上一篇和下一篇
- RSS
- sitemap
- 文章数量和主题数量

## 检查网站

正文保存后，在菜单中输入 `5`。

管理助手会：

1. 根据文章数据重建相关页面。
2. 检查 HTML 页面和本地资源链接。
3. 检查 JavaScript 语法。

看到“网站重建与检查通过”后再发布。

## 发布上线

在菜单中输入 `6`，填写本次修改说明。

菜单会自动执行：

```text
重建网站
检查网站
git add
git commit
git push
```

GitHub Pages 通常在几十秒后更新：

https://startaaa.github.io/personal_website/

## 哪些文件可以手工修改？

可以修改：

- `articles/*.html` 中正文标记之间的内容
- `css/style.css`
- `js/script.js`
- `about.html`

文章信息的唯一数据源：

```text
data/articles.json
```

以下区域由脚本生成，不建议手工修改，否则下次重建会被覆盖：

- `index.html` 中的 `FEATURED`、`FILTERS`、`ARTICLES` 标记区域
- `archive.html` 中的 `FILTERS`、`ARCHIVE` 标记区域
- `feed.xml`
- `sitemap.xml`
- 文章的相关文章和前后篇导航

## 命令行方式

如果以后熟悉终端，也可以直接执行：

```powershell
node scripts/article-manager.mjs list
node scripts/article-manager.mjs add
node scripts/article-manager.mjs edit first-post
node scripts/article-manager.mjs build
node scripts/check-site.mjs
```

建议先使用中文菜单，理解流程后再学习命令行。
