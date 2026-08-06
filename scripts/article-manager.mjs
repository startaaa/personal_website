import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const root = process.cwd();
const dataFile = path.join(root, "data", "articles.json");
const siteUrl = "https://startaaa.github.io/personal_website";

function readArticles() {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function writeArticles(articles) {
    fs.writeFileSync(dataFile, JSON.stringify(articles, null, 2) + "\n", "utf8");
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function escapeXml(value) {
    return escapeHtml(value).replaceAll("'", "&apos;");
}

function formatDate(date) {
    const [year, month, day] = date.split("-").map(Number);
    return `${year}年${month}月${day}日`;
}

function replaceMarkedBlock(source, marker, content) {
    const pattern = new RegExp(`(<!-- ${marker}_START -->)[\\s\\S]*?(<!-- ${marker}_END -->)`);
    if (!pattern.test(source)) {
        throw new Error(`找不到生成标记：${marker}`);
    }
    return source.replace(pattern, `$1\n${content}\n                $2`);
}

function renderFilters(articles) {
    const categories = [];
    for (const article of articles) {
        if (!categories.some((item) => item.value === article.category)) {
            categories.push({ value: article.category, label: article.categoryLabel });
        }
    }

    return [
        '                <button class="active" type="button" data-filter="all" aria-pressed="true">全部</button>',
        ...categories.map((category) =>
            `                <button type="button" data-filter="${escapeHtml(category.value)}" aria-pressed="false">${escapeHtml(category.label)}</button>`
        )
    ].join("\n");
}

function renderCard(article) {
    return `            <article data-category="${escapeHtml(article.category)}" data-tags="${escapeHtml(article.tags.join(" "))}">
                <div class="post-cover post-cover-${escapeHtml(article.category)}" aria-hidden="true">
                    <span>${escapeHtml(article.categoryLabel)}</span>
                </div>
                <div class="recent-post-info">
                    <h3><a href="articles/${article.slug}.html">${escapeHtml(article.title)}</a></h3>
                    <div class="article-meta">
                        <span class="article-tag">${escapeHtml(article.categoryLabel)}</span>
                        <time datetime="${article.publishedDate}">${formatDate(article.publishedDate)}</time>
                        <span>约 ${article.readingTime} 分钟阅读</span>
                    </div>
                    <p>${escapeHtml(article.description)}</p>
                    <a class="read-more" href="articles/${article.slug}.html">阅读全文 →</a>
                </div>
            </article>`;
}

function renderFeatured(article) {
    return `                <a href="articles/${article.slug}.html">
                    <span class="article-tag">${escapeHtml(article.categoryLabel)}</span>
                    <strong>${escapeHtml(article.title)}</strong>
                    <span>${escapeHtml(article.description)}</span>
                </a>`;
}

function renderArchiveItem(article) {
    return `                <li data-category="${escapeHtml(article.category)}" data-tags="${escapeHtml(article.tags.join(" "))}">
                    <time datetime="${article.publishedDate}">${formatDate(article.publishedDate)}</time>
                    <div>
                        <span class="article-tag">${escapeHtml(article.categoryLabel)}</span>
                        <a href="articles/${article.slug}.html">${escapeHtml(article.title)}</a>
                        <p>${escapeHtml(article.description)}</p>
                    </div>
                </li>`;
}

function renderRelated(articles, currentIndex) {
    const current = articles[currentIndex];
    const candidates = articles
        .filter((article) => article.slug !== current.slug)
        .sort((a, b) => Number(b.category === current.category) - Number(a.category === current.category))
        .slice(0, 2);

    return `            <aside class="related-posts" aria-labelledby="related-title">
                <h2 id="related-title">继续阅读</h2>
${candidates.map((article) => `                <a href="${article.slug}.html">${escapeHtml(article.title)}</a>`).join("\n")}
            </aside>`;
}

function renderPostNavigation(articles, currentIndex) {
    const newer = currentIndex > 0 ? articles[currentIndex - 1] : null;
    const older = currentIndex < articles.length - 1 ? articles[currentIndex + 1] : null;
    return `            <nav class="post-navigation" aria-label="文章翻页">
                ${older ? `<a href="${older.slug}.html">← 上一篇：${escapeHtml(older.title)}</a>` : "<span></span>"}
                ${newer ? `<a href="${newer.slug}.html">下一篇：${escapeHtml(newer.title)} →</a>` : "<span></span>"}
            </nav>`;
}

function newArticleHtml(article, articles, currentIndex) {
    return `<!DOCTYPE html>
<html lang="zh-CN">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="${escapeHtml(article.description)}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="${escapeHtml(article.title)}">
    <meta property="og:description" content="${escapeHtml(article.description)}">
    <meta property="og:url" content="${siteUrl}/articles/${article.slug}.html">
    <link rel="canonical" href="${siteUrl}/articles/${article.slug}.html">
    <title>${escapeHtml(article.title)}</title>
    <link rel="icon" href="../images/favicon.svg" type="image/svg+xml">
    <link rel="alternate" type="application/rss+xml" title="牛石雷的个人博客 RSS" href="../feed.xml">
    <link rel="stylesheet" href="../css/style.css?v=20260806-2">
</head>

<body>
    <a class="skip-link" href="#main-content">跳到主要内容</a>
    <header>
        <h1>${escapeHtml(article.title)}</h1>
        <nav>
            <a href="../index.html">首页</a>
            <a href="../archive.html">文章归档</a>
            <a href="../about.html">关于我</a>
        </nav>
        <button id="theme-button" type="button">切换深色模式</button>
    </header>

    <main id="main-content">
        <nav class="breadcrumbs" aria-label="面包屑">
            <a href="../index.html">首页</a><span aria-hidden="true">/</span>
            <a href="../archive.html">文章归档</a><span aria-hidden="true">/</span>
            <span aria-current="page">${escapeHtml(article.title)}</span>
        </nav>
        <article class="post-content">
            <div class="article-meta">
                <span class="article-tag">${escapeHtml(article.categoryLabel)}</span>
                <time datetime="${article.publishedDate}">${formatDate(article.publishedDate)}</time>
                <span>更新于 ${formatDate(article.updatedDate)}</span>
                <span>约 ${article.readingTime} 分钟阅读</span>
            </div>

            <!-- ARTICLE_BODY_START -->
            <p>${escapeHtml(article.description)}</p>

            <h2>第一个小标题</h2>
            <p>请在这里写正文内容。</p>

            <h2>第二个小标题</h2>
            <p>请继续补充你的学习过程、示例或总结。</p>
            <!-- ARTICLE_BODY_END -->

${renderRelated(articles, currentIndex)}

${renderPostNavigation(articles, currentIndex)}
        </article>
    </main>

    <footer>
        <p>© <span class="current-year">2026</span> 牛石雷的个人博客</p>
        <p class="footer-note">使用 HTML、CSS 和 JavaScript 构建</p>
    </footer>
    <script src="../js/script.js"></script>
</body>

</html>
`;
}

function replaceFirst(source, pattern, replacement, label) {
    if (!pattern.test(source)) {
        throw new Error(`文章页面缺少可更新的 ${label}`);
    }
    return source.replace(pattern, replacement);
}

function syncExistingArticle(file, article, articles, currentIndex) {
    let html = fs.readFileSync(file, "utf8");
    html = replaceFirst(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(article.title)}</title>`, "title");
    html = replaceFirst(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(article.description)}">`, "description");
    html = replaceFirst(html, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escapeHtml(article.title)}">`, "og:title");
    html = replaceFirst(html, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escapeHtml(article.description)}">`, "og:description");
    html = replaceFirst(html, /<h1>[\s\S]*?<\/h1>/, `<h1>${escapeHtml(article.title)}</h1>`, "h1");
    html = replaceFirst(html, /<span aria-current="page">[\s\S]*?<\/span>/, `<span aria-current="page">${escapeHtml(article.title)}</span>`, "面包屑");
    html = replaceFirst(html, /<span class="article-tag">[\s\S]*?<\/span>/, `<span class="article-tag">${escapeHtml(article.categoryLabel)}</span>`, "分类");
    html = replaceFirst(html, /<time datetime="[^"]*">[\s\S]*?<\/time>/, `<time datetime="${article.publishedDate}">${formatDate(article.publishedDate)}</time>`, "发布日期");
    html = replaceFirst(html, /<span>更新于 [\s\S]*?<\/span>/, `<span>更新于 ${formatDate(article.updatedDate)}</span>`, "更新日期");
    html = replaceFirst(html, /<span>约 \d+ 分钟阅读<\/span>/, `<span>约 ${article.readingTime} 分钟阅读</span>`, "阅读时间");
    html = replaceFirst(html, /\s*<aside class="related-posts"[\s\S]*?<\/aside>/, `\n\n${renderRelated(articles, currentIndex)}`, "相关文章");
    html = replaceFirst(html, /\s*<nav class="post-navigation"[\s\S]*?<\/nav>/, `\n\n${renderPostNavigation(articles, currentIndex)}`, "文章翻页");
    fs.writeFileSync(file, html, "utf8");
}

function syncArticlePages(articles) {
    articles.forEach((article, index) => {
        const file = path.join(root, "articles", `${article.slug}.html`);
        if (fs.existsSync(file)) {
            syncExistingArticle(file, article, articles, index);
        } else {
            fs.writeFileSync(file, newArticleHtml(article, articles, index), "utf8");
        }
    });
}

function syncIndex(articles) {
    const file = path.join(root, "index.html");
    let html = fs.readFileSync(file, "utf8");
    html = replaceMarkedBlock(html, "FILTERS", renderFilters(articles));
    html = replaceMarkedBlock(html, "FEATURED", articles.filter((article) => article.featured).slice(0, 3).map(renderFeatured).join("\n"));
    html = replaceMarkedBlock(html, "ARTICLES", articles.map(renderCard).join("\n\n"));
    html = html.replace(/(<strong id="article-count">)\d+(<\/strong>)/, `$1${articles.length}$2`);
    html = html.replace(/(<strong id="topic-count">)\d+(<\/strong>)/, `$1${new Set(articles.map((article) => article.category)).size}$2`);
    html = html.replace(/(<span id="result-count">)[^<]*(<\/span>)/, `$1共 ${articles.length} 篇文章$2`);
    fs.writeFileSync(file, html, "utf8");
}

function syncArchive(articles) {
    const file = path.join(root, "archive.html");
    let html = fs.readFileSync(file, "utf8");
    html = replaceMarkedBlock(html, "FILTERS", renderFilters(articles));
    html = replaceMarkedBlock(html, "ARCHIVE", articles.map(renderArchiveItem).join("\n"));
    html = html.replace(/(<span id="result-count">)[^<]*(<\/span>)/, `$1共 ${articles.length} 篇文章$2`);
    fs.writeFileSync(file, html, "utf8");
}

function syncSitemap(articles) {
    const staticPages = ["/", "/archive.html", "/about.html"];
    const urls = [...staticPages.map((item) => siteUrl + item), ...articles.map((article) => `${siteUrl}/articles/${article.slug}.html`)];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `    <url>\n        <loc>${escapeXml(url)}</loc>\n    </url>`).join("\n")}
</urlset>
`;
    fs.writeFileSync(path.join(root, "sitemap.xml"), xml, "utf8");
}

function toRssDate(date) {
    return new Date(`${date}T00:00:00Z`).toUTCString();
}

function syncFeed(articles) {
    const latestDate = articles[0]?.updatedDate || new Date().toISOString().slice(0, 10);
    const items = articles.map((article) => `        <item>
            <title>${escapeXml(article.title)}</title>
            <link>${siteUrl}/articles/${article.slug}.html</link>
            <guid>${siteUrl}/articles/${article.slug}.html</guid>
            <pubDate>${toRssDate(article.publishedDate)}</pubDate>
            <description>${escapeXml(article.description)}</description>
        </item>`).join("\n");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
    <channel>
        <title>牛石雷的个人博客</title>
        <link>${siteUrl}/</link>
        <description>记录 HTML、CSS、JavaScript、Git 和网站开发学习过程。</description>
        <language>zh-CN</language>
        <lastBuildDate>${toRssDate(latestDate)}</lastBuildDate>
${items}
    </channel>
</rss>
`;
    fs.writeFileSync(path.join(root, "feed.xml"), xml, "utf8");
}

function validateArticle(article) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)) {
        throw new Error("slug 只能包含小写英文字母、数字和连字符");
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(article.publishedDate) || !/^\d{4}-\d{2}-\d{2}$/.test(article.updatedDate)) {
        throw new Error("日期必须使用 YYYY-MM-DD 格式");
    }
    if (!Number.isInteger(Number(article.readingTime)) || Number(article.readingTime) < 1) {
        throw new Error("阅读时间必须是大于 0 的整数");
    }
}

function build() {
    const articles = readArticles();
    articles.forEach(validateArticle);
    syncArticlePages(articles);
    syncIndex(articles);
    syncArchive(articles);
    syncSitemap(articles);
    syncFeed(articles);
    console.log(`同步完成：${articles.length} 篇文章。`);
}

async function askWithDefault(rl, question, defaultValue = "") {
    const suffix = defaultValue === "" ? "" : `（当前：${defaultValue}）`;
    const answer = (await rl.question(`${question}${suffix}：`)).trim();
    return answer || String(defaultValue);
}

async function addArticle(options = {}) {
    const articles = readArticles();
    const rl = readline.createInterface({ input, output });
    try {
        const today = new Date().toISOString().slice(0, 10);
        const title = options.title || await askWithDefault(rl, "文章标题");
        const slug = options.slug || await askWithDefault(rl, "英文文件名（例如 learning-fetch）");
        if (articles.some((article) => article.slug === slug)) {
            throw new Error(`文章 ${slug} 已存在`);
        }
        const description = options.description || await askWithDefault(rl, "文章摘要");
        const category = (options.category || await askWithDefault(rl, "分类英文名", "javascript")).toLowerCase();
        const categoryLabel = options.categoryLabel || await askWithDefault(rl, "分类显示名称", "JavaScript");
        const tags = (options.tags || await askWithDefault(rl, "标签（使用逗号分隔）", categoryLabel))
            .split(/[,，]/).map((item) => item.trim()).filter(Boolean);
        const publishedDate = options.date || await askWithDefault(rl, "发布日期 YYYY-MM-DD", today);
        const readingTime = Number(options.readingTime || await askWithDefault(rl, "预计阅读分钟数", "3"));
        const featuredAnswer = (options.featured || await askWithDefault(rl, "是否设为精选 y/n", "n")).toLowerCase();
        const article = {
            slug,
            title,
            description,
            category,
            categoryLabel,
            tags,
            publishedDate,
            updatedDate: publishedDate,
            readingTime,
            featured: featuredAnswer === "y"
        };
        validateArticle(article);
        articles.unshift(article);
        writeArticles(articles);
        build();
        console.log(`\n文章已创建：articles/${slug}.html`);
        console.log("请打开该文件，修改 ARTICLE_BODY_START 与 ARTICLE_BODY_END 之间的正文。");
    } finally {
        rl.close();
    }
}

async function editArticle(slug, options = {}) {
    const articles = readArticles();
    const article = articles.find((item) => item.slug === slug);
    if (!article) {
        throw new Error(`找不到文章：${slug}`);
    }
    const rl = readline.createInterface({ input, output });
    try {
        article.title = options.title || await askWithDefault(rl, "文章标题", article.title);
        article.description = options.description || await askWithDefault(rl, "文章摘要", article.description);
        article.category = (options.category || await askWithDefault(rl, "分类英文名", article.category)).toLowerCase();
        article.categoryLabel = options.categoryLabel || await askWithDefault(rl, "分类显示名称", article.categoryLabel);
        article.tags = (options.tags || await askWithDefault(rl, "标签（使用逗号分隔）", article.tags.join(",")))
            .split(/[,，]/).map((item) => item.trim()).filter(Boolean);
        article.publishedDate = options.date || await askWithDefault(rl, "发布日期 YYYY-MM-DD", article.publishedDate);
        article.updatedDate = options.updatedDate || await askWithDefault(rl, "最后更新日期 YYYY-MM-DD", new Date().toISOString().slice(0, 10));
        article.readingTime = Number(options.readingTime || await askWithDefault(rl, "预计阅读分钟数", article.readingTime));
        article.featured = (options.featured || await askWithDefault(rl, "是否设为精选 y/n", article.featured ? "y" : "n")).toLowerCase() === "y";
        validateArticle(article);
        writeArticles(articles);
        build();
        console.log(`\n文章信息已更新：articles/${slug}.html`);
        console.log("正文仍保留在原文章文件中，可以直接修改正文区域。");
    } finally {
        rl.close();
    }
}

function listArticles() {
    const articles = readArticles();
    console.table(articles.map((article) => ({
        slug: article.slug,
        title: article.title,
        category: article.categoryLabel,
        date: article.publishedDate,
        featured: article.featured ? "是" : "否"
    })));
}

function parseOptions(argumentsList) {
    const options = {};
    for (let index = 0; index < argumentsList.length; index += 1) {
        const item = argumentsList[index];
        if (!item.startsWith("--")) continue;
        const key = item.slice(2).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        options[key] = argumentsList[index + 1] || "";
        index += 1;
    }
    return options;
}

const commandArguments = process.argv.slice(2);
const [command = "help", argument] = commandArguments;

try {
    if (command === "add") {
        await addArticle(parseOptions(commandArguments.slice(1)));
    } else if (command === "edit") {
        if (!argument) throw new Error("请提供文章 slug，例如：edit first-post");
        await editArticle(argument, parseOptions(commandArguments.slice(2)));
    } else if (command === "list") {
        listArticles();
    } else if (command === "build") {
        build();
    } else {
        console.log(`文章管理助手

node scripts/article-manager.mjs list
node scripts/article-manager.mjs add
node scripts/article-manager.mjs add --title "标题" --slug "file-name" --description "摘要" --category "javascript" --category-label "JavaScript" --tags "标签1,标签2" --date "2026-08-03" --reading-time "3" --featured "n"
node scripts/article-manager.mjs edit <slug>
node scripts/article-manager.mjs build`);
    }
} catch (error) {
    console.error("操作失败：" + error.message);
    process.exitCode = 1;
}
