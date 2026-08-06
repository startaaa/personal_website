import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const ignoredDirectories = new Set([".git", ".tools"]);

function findHtmlFiles(directory) {
    return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        if (entry.isDirectory() && ignoredDirectories.has(entry.name)) {
            return [];
        }

        const fullPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            return findHtmlFiles(fullPath);
        }

        return entry.name.endsWith(".html") ? [fullPath] : [];
    });
}

const errors = [];
const htmlFiles = findHtmlFiles(root);
const articleDataFile = path.join(root, "data", "articles.json");

for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    const relativeFile = path.relative(root, file);
    const requiredPatterns = [
        [/<title>.+<\/title>/s, "缺少 title"],
        [/<meta name="description"/, "缺少 description"],
        [/<meta name="viewport"/, "缺少 viewport"],
        [/<h1(?:\s|>)/, "缺少 h1"]
    ];

    for (const [pattern, message] of requiredPatterns) {
        if (!pattern.test(html)) {
            errors.push(`${relativeFile}: ${message}`);
        }
    }

    const localResourcePattern = /(?:href|src)="([^"]+)"/g;
    for (const match of html.matchAll(localResourcePattern)) {
        const target = match[1];
        if (/^(#|https?:|mailto:|tel:)/.test(target)) {
            continue;
        }

        // 查询参数和锚点不会改变本地文件路径，例如 style.css?v=2。
        const cleanTarget = target.split(/[?#]/)[0];
        const resolvedTarget = path.resolve(path.dirname(file), cleanTarget);
        if (!fs.existsSync(resolvedTarget)) {
            errors.push(`${relativeFile}: 找不到 ${target}`);
        }
    }
}

if (fs.existsSync(articleDataFile)) {
    const articles = JSON.parse(fs.readFileSync(articleDataFile, "utf8"));
    const slugs = new Set();

    for (const article of articles) {
        if (slugs.has(article.slug)) {
            errors.push(`data/articles.json: slug 重复 ${article.slug}`);
        }
        slugs.add(article.slug);

        const articleFile = path.join(root, "articles", `${article.slug}.html`);
        if (!fs.existsSync(articleFile)) {
            errors.push(`data/articles.json: 缺少 articles/${article.slug}.html`);
            continue;
        }

        const articleHtml = fs.readFileSync(articleFile, "utf8");
        if (!articleHtml.includes("<!-- ARTICLE_BODY_START -->") || !articleHtml.includes("<!-- ARTICLE_BODY_END -->")) {
            errors.push(`articles/${article.slug}.html: 缺少正文编辑边界`);
        }
    }
}

if (errors.length > 0) {
    console.error(errors.join("\n"));
    process.exit(1);
}

console.log(`站点检查通过：${htmlFiles.length} 个 HTML 页面，本地资源无断链。`);
