const themeButton = document.querySelector("#theme-button");
const savedTheme = localStorage.getItem("theme");

// 首页封面视差：保留原生滚动，只让背景随滚动缓慢放大和下移。
// 使用 requestAnimationFrame 合并高频滚动事件，避免画面抖动。
const homeHero = document.querySelector(".home-page > header");

if (homeHero && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let heroAnimationFrame = 0;

    function updateHeroParallax() {
        const progress = Math.min(1, Math.max(0, window.scrollY / homeHero.offsetHeight));
        homeHero.style.setProperty("--hero-scale", (1 + progress * 0.16).toFixed(4));
        homeHero.style.setProperty("--hero-shift", (progress * 42).toFixed(2) + "px");
        homeHero.style.setProperty("--hero-content-shift", (progress * 72).toFixed(2) + "px");
        homeHero.style.setProperty("--hero-content-opacity", Math.max(0, 1 - progress * 1.8).toFixed(3));
        heroAnimationFrame = 0;
    }

    window.addEventListener("scroll", function () {
        if (!heroAnimationFrame) {
            heroAnimationFrame = window.requestAnimationFrame(updateHeroParallax);
        }
    }, { passive: true });

    updateHeroParallax();
}

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeButton.textContent = "切换浅色模式";
}

themeButton.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        localStorage.setItem("theme", "dark");
        themeButton.textContent = "切换浅色模式";
    } else {
        localStorage.setItem("theme", "light");
        themeButton.textContent = "切换深色模式";
    }
});

const filterButtons = document.querySelectorAll("[data-filter]");
const articles = document.querySelectorAll("#articles article");
const archiveItems = document.querySelectorAll(".archive-list > li");
const filterableItems = articles.length > 0 ? articles : archiveItems;
const searchInput = document.querySelector("#search-input");
const noResults = document.querySelector("#no-results");
const resultCount = document.querySelector("#result-count");
const clearFiltersButton = document.querySelector("#clear-filters");
let selectedCategory = "all";

function updateArticleList() {
    const keyword = searchInput ? searchInput.value.trim().toLowerCase() : "";
    let visibleCount = 0;

    filterableItems.forEach(function (item) {
        const itemCategory = item.dataset.category;
        const searchableText = (item.textContent + " " + (item.dataset.tags || "")).toLowerCase();
        const matchesCategory =
            selectedCategory === "all" || selectedCategory === itemCategory;
        const matchesKeyword = searchableText.includes(keyword);

        const shouldShow = matchesCategory && matchesKeyword;
        item.style.display = shouldShow ? "" : "none";

        if (shouldShow) {
            visibleCount += 1;
        }
    });

    if (noResults) {
        noResults.hidden = visibleCount !== 0;
    }

    if (resultCount) {
        resultCount.textContent = "找到 " + visibleCount + " 篇文章";
    }
}

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        selectedCategory = button.dataset.filter;

        filterButtons.forEach(function (item) {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");
        updateArticleList();
    });
});

if (searchInput) {
    searchInput.addEventListener("input", updateArticleList);
}

if (clearFiltersButton) {
    clearFiltersButton.addEventListener("click", function () {
        selectedCategory = "all";
        searchInput.value = "";

        filterButtons.forEach(function (button) {
            const isAllButton = button.dataset.filter === "all";
            button.classList.toggle("active", isAllButton);
            button.setAttribute("aria-pressed", isAllButton ? "true" : "false");
        });

        updateArticleList();
        searchInput.focus();
    });
}

document.querySelectorAll(".current-year").forEach(function (yearElement) {
    yearElement.textContent = new Date().getFullYear();
});

const siteFooter = document.querySelector("footer");

if (siteFooter) {
    const isArticlePage = window.location.pathname.includes("/articles/");
    const rootPath = isArticlePage ? "../" : "";
    const footerLinks = document.createElement("nav");
    footerLinks.className = "footer-links";
    footerLinks.setAttribute("aria-label", "网站相关链接");
    footerLinks.innerHTML = `
        <a href="${rootPath}feed.xml">RSS 订阅</a>
        <a href="https://github.com/startaaa/personal_website" target="_blank" rel="noopener noreferrer">GitHub 仓库</a>
    `;
    siteFooter.appendChild(footerLinks);
}

const backToTopButton = document.createElement("button");
backToTopButton.id = "back-to-top";
backToTopButton.type = "button";
backToTopButton.textContent = "↑";
backToTopButton.setAttribute("aria-label", "返回页面顶部");
document.body.appendChild(backToTopButton);

window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
        backToTopButton.classList.add("show");
    } else {
        backToTopButton.classList.remove("show");
    }
});

backToTopButton.addEventListener("click", function () {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

const postContent = document.querySelector(".post-content");

if (postContent) {
    const sectionHeadings = Array.from(postContent.children).filter(function (element) {
        return element.tagName === "H2";
    });

    if (sectionHeadings.length > 0) {
        const tableOfContents = document.createElement("nav");
        tableOfContents.className = "table-of-contents";
        tableOfContents.setAttribute("aria-label", "文章目录");
        tableOfContents.innerHTML = "<strong>文章目录</strong>";
        const tocList = document.createElement("ol");

        sectionHeadings.forEach(function (heading, index) {
            if (!heading.id) {
                heading.id = "section-" + (index + 1);
            }

            const item = document.createElement("li");
            const link = document.createElement("a");
            link.href = "#" + heading.id;
            link.textContent = heading.textContent;
            item.appendChild(link);
            tocList.appendChild(item);
        });

        tableOfContents.appendChild(tocList);
        const articleMeta = postContent.querySelector(".article-meta");
        articleMeta.insertAdjacentElement("afterend", tableOfContents);

        // 阅读时同步高亮右侧目录，让长文章更容易判断当前位置。
        if ("IntersectionObserver" in window) {
            const tocLinks = Array.from(tocList.querySelectorAll("a"));
            const headingObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) {
                        return;
                    }

                    tocLinks.forEach(function (link) {
                        const isCurrent = link.getAttribute("href") === "#" + entry.target.id;
                        link.classList.toggle("active", isCurrent);
                        if (isCurrent) {
                            link.setAttribute("aria-current", "location");
                        } else {
                            link.removeAttribute("aria-current");
                        }
                    });
                });
            }, {
                rootMargin: "-15% 0px -70% 0px"
            });

            sectionHeadings.forEach(function (heading) {
                headingObserver.observe(heading);
            });
        }
    }

    const articleActions = document.createElement("div");
    articleActions.className = "article-actions";
    articleActions.innerHTML = `
        <button type="button" data-action="copy-link">复制文章链接</button>
        <button type="button" data-action="share">分享文章</button>
        <span class="action-message" role="status" aria-live="polite"></span>
    `;
    const actionTarget = postContent.querySelector(".table-of-contents") ||
        postContent.querySelector(".article-meta");
    actionTarget.insertAdjacentElement("afterend", articleActions);

    const actionMessage = articleActions.querySelector(".action-message");

    function showActionMessage(message) {
        actionMessage.textContent = message;
        window.setTimeout(function () {
            actionMessage.textContent = "";
        }, 2000);
    }

    async function copyCurrentLink() {
        try {
            await navigator.clipboard.writeText(window.location.href);
            showActionMessage("链接已复制");
        } catch (error) {
            showActionMessage("复制失败，请复制地址栏链接");
        }
    }

    articleActions.querySelector('[data-action="copy-link"]').addEventListener("click", copyCurrentLink);
    articleActions.querySelector('[data-action="share"]').addEventListener("click", async function () {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: document.title,
                    url: window.location.href
                });
            } catch (error) {
                if (error.name !== "AbortError") {
                    await copyCurrentLink();
                }
            }
        } else {
            await copyCurrentLink();
        }
    });

    const readingProgress = document.createElement("div");
    readingProgress.id = "reading-progress";
    readingProgress.setAttribute("aria-hidden", "true");
    document.body.appendChild(readingProgress);

    function updateReadingProgress() {
        const articleTop = postContent.offsetTop;
        const articleHeight = postContent.offsetHeight;
        const viewportHeight = window.innerHeight;
        const distance = articleHeight - viewportHeight;
        const progress = distance > 0
            ? Math.min(100, Math.max(0, ((window.scrollY - articleTop) / distance) * 100))
            : 100;
        readingProgress.style.width = progress + "%";
    }

    window.addEventListener("scroll", updateReadingProgress);
    window.addEventListener("resize", updateReadingProgress);
    updateReadingProgress();

    postContent.querySelectorAll("pre").forEach(function (codeBlock) {
        const copyCodeButton = document.createElement("button");
        copyCodeButton.type = "button";
        copyCodeButton.className = "copy-code-button";
        copyCodeButton.textContent = "复制代码";
        copyCodeButton.addEventListener("click", async function () {
            try {
                const code = codeBlock.querySelector("code");
                await navigator.clipboard.writeText(code ? code.innerText : codeBlock.innerText);
                copyCodeButton.textContent = "已复制";
                window.setTimeout(function () {
                    copyCodeButton.textContent = "复制代码";
                }, 2000);
            } catch (error) {
                copyCodeButton.textContent = "复制失败";
            }
        });
        codeBlock.appendChild(copyCodeButton);
    });

    const feedback = document.createElement("section");
    feedback.className = "article-feedback";
    feedback.setAttribute("aria-labelledby", "feedback-title");
    feedback.innerHTML = `
        <h2 id="feedback-title">这篇文章对你有帮助吗？</h2>
        <div>
            <button type="button" data-feedback="yes">有帮助</button>
            <button type="button" data-feedback="no">需要改进</button>
        </div>
        <p role="status" aria-live="polite"></p>
    `;
    const postNavigation = postContent.querySelector(".post-navigation");
    postContent.insertBefore(feedback, postNavigation);

    const feedbackKey = "article-feedback:" + window.location.pathname;
    const feedbackStatus = feedback.querySelector("p");
    const savedFeedback = localStorage.getItem(feedbackKey);

    if (savedFeedback) {
        feedbackStatus.textContent = "感谢你之前的反馈。";
    }

    feedback.querySelectorAll("[data-feedback]").forEach(function (button) {
        button.addEventListener("click", function () {
            localStorage.setItem(feedbackKey, button.dataset.feedback);
            feedbackStatus.textContent = "感谢反馈，我会继续改进内容。";
        });
    });
}
