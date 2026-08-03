const themeButton = document.querySelector("#theme-button");
const savedTheme = localStorage.getItem("theme");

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
const searchInput = document.querySelector("#search-input");
const noResults = document.querySelector("#no-results");
let selectedCategory = "all";

function updateArticleList() {
    const keyword = searchInput ? searchInput.value.trim().toLowerCase() : "";
    let visibleCount = 0;

    articles.forEach(function (article) {
        const articleCategory = article.dataset.category;
        const searchableText = article.textContent.toLowerCase();
        const matchesCategory =
            selectedCategory === "all" || selectedCategory === articleCategory;
        const matchesKeyword = searchableText.includes(keyword);

        const shouldShow = matchesCategory && matchesKeyword;
        article.style.display = shouldShow ? "block" : "none";

        if (shouldShow) {
            visibleCount += 1;
        }
    });

    if (noResults) {
        noResults.hidden = visibleCount !== 0;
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

document.querySelectorAll(".current-year").forEach(function (yearElement) {
    yearElement.textContent = new Date().getFullYear();
});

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
