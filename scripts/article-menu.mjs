import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const manager = path.join(root, "scripts", "article-manager.mjs");
const checker = path.join(root, "scripts", "check-site.mjs");
const rl = readline.createInterface({ input, output });

function run(command, args) {
    const result = spawnSync(command, args, {
        cwd: root,
        stdio: "inherit",
        shell: false
    });
    return result.status === 0;
}

function runManager(args) {
    return run(process.execPath, [manager, ...args]);
}

async function pause() {
    await rl.question("\n按 Enter 返回菜单……");
}

async function ask(question, defaultValue = "") {
    const suffix = defaultValue === "" ? "" : `（当前：${defaultValue}）`;
    const answer = (await rl.question(`${question}${suffix}：`)).trim();
    return answer || String(defaultValue);
}

function normalizeSlug(value) {
    return value
        .toLowerCase()
        .trim()
        .replace(/['’]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .replace(/-{2,}/g, "-");
}

async function askForSlug() {
    while (true) {
        const original = await ask("英文文件名，例如 chicken-and-egg");
        const normalized = normalizeSlug(original);
        if (!normalized) {
            console.log("文件名至少需要包含一个英文字母或数字，请重新输入。");
            continue;
        }
        if (normalized !== original) {
            console.log(`已自动转换为：${normalized}`);
        }
        return normalized;
    }
}

async function addArticle() {
    const today = new Date().toISOString().slice(0, 10);
    const title = await ask("文章标题");
    const slug = await askForSlug();
    const description = await ask("文章摘要");
    const category = await ask("分类英文名", "javascript");
    const categoryLabel = await ask("分类显示名称", "JavaScript");
    const tags = await ask("标签，使用英文逗号分隔", categoryLabel);
    const date = await ask("发布日期 YYYY-MM-DD", today);
    const readingTime = await ask("预计阅读分钟数", "3");
    const featured = await ask("是否设为精选 y/n", "n");
    runManager([
        "add", "--title", title, "--slug", slug,
        "--description", description, "--category", category,
        "--category-label", categoryLabel, "--tags", tags,
        "--date", date, "--reading-time", readingTime,
        "--featured", featured
    ]);
}

async function editArticle() {
    runManager(["list"]);
    const slug = await ask("要修改的文章 slug");
    const articles = JSON.parse(fs.readFileSync(path.join(root, "data", "articles.json"), "utf8"));
    const article = articles.find((item) => item.slug === slug);
    if (!article) {
        console.log(`找不到文章：${slug}`);
        return;
    }
    const title = await ask("文章标题", article.title);
    const description = await ask("文章摘要", article.description);
    const category = await ask("分类英文名", article.category);
    const categoryLabel = await ask("分类显示名称", article.categoryLabel);
    const tags = await ask("标签，使用英文逗号分隔", article.tags.join(","));
    const date = await ask("发布日期 YYYY-MM-DD", article.publishedDate);
    const updatedDate = await ask("最后更新日期 YYYY-MM-DD", new Date().toISOString().slice(0, 10));
    const readingTime = await ask("预计阅读分钟数", article.readingTime);
    const featured = await ask("是否设为精选 y/n", article.featured ? "y" : "n");
    runManager([
        "edit", slug, "--title", title,
        "--description", description, "--category", category,
        "--category-label", categoryLabel, "--tags", tags,
        "--date", date, "--updated-date", updatedDate,
        "--reading-time", readingTime, "--featured", featured
    ]);
}

async function openArticle() {
    runManager(["list"]);
    const slug = (await rl.question("\n请输入要打开的文章 slug：")).trim();
    const file = path.join(root, "articles", `${slug}.html`);
    const hasCode = spawnSync("where", ["code"], { stdio: "ignore", shell: true }).status === 0;
    const editor = hasCode
        ? spawn("code", [file], { cwd: root, detached: true, stdio: "ignore", shell: true })
        : spawn("notepad", [file], { detached: true, stdio: "ignore" });
    editor.unref();
    console.log("已尝试使用 VS Code 打开文章；请修改正文标记之间的内容。");
}

function validateSite() {
    if (!runManager(["build"])) return false;
    if (!run(process.execPath, [checker])) return false;
    if (!run(process.execPath, ["--check", path.join(root, "js", "script.js")])) return false;
    console.log("\n网站重建与检查通过。");
    return true;
}

async function publishSite() {
    if (!validateSite()) {
        console.log("\n检查失败，已停止发布。");
        return;
    }

    const message = (await rl.question("\n请输入本次修改说明：")).trim() || "更新博客文章";
    if (!run("git", ["add", "."])) return;
    if (!run("git", ["commit", "-m", message])) {
        console.log("没有可提交的修改，或者提交失败。");
        return;
    }
    if (!run("git", ["push"])) return;
    console.log("\n发布成功。GitHub Pages 通常会在几十秒后更新。");
}

async function main() {
    while (true) {
        console.clear();
        console.log(`========================================
       个人博客文章管理助手
========================================
1. 查看全部文章
2. 新增文章
3. 修改文章信息
4. 打开文章正文
5. 重建并检查网站
6. 发布修改到 GitHub Pages
0. 退出
`);
        const choice = (await rl.question("请输入序号：")).trim();

        if (choice === "0") break;
        if (choice === "1") runManager(["list"]);
        else if (choice === "2") await addArticle();
        else if (choice === "3") await editArticle();
        else if (choice === "4") await openArticle();
        else if (choice === "5") validateSite();
        else if (choice === "6") await publishSite();
        else console.log("请输入 0 到 6 之间的序号。");

        await pause();
    }
}

try {
    await main();
} finally {
    rl.close();
}
