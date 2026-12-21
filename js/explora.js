const menu = document.querySelector(".menu");
const navigation = document.querySelector(".nav-links");

function toggleMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    navigation.classList.toggle("open", open);
}

menu.addEventListener("click", () => toggleMenu(!navigation.classList.contains("open")));
document.addEventListener("click", event => {
    if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
        toggleMenu(false);
        menu.focus();
    }
});

const cover = document.querySelector(".cover");
const slides = [...cover.querySelectorAll(".slide")];
const scenes = [...cover.querySelectorAll(".scenes img")];
const thumbnails = [...cover.querySelectorAll(".thumbnails button")];
const position = document.getElementById("position");
let slideIndex = 0;

function selectSlide(index) {
    slideIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
        const selected = i === slideIndex;
        slide.hidden = !selected;
        scenes[i].classList.toggle("current", selected);
        thumbnails[i].setAttribute("aria-pressed", String(selected));
    });
    position.textContent = String(slideIndex + 1).padStart(2, "0");
    cover.style.setProperty("--progress", slideIndex * 100 + "%");
}
thumbnails.forEach((button, index) => button.addEventListener("click", () => selectSlide(index)));

// Keep vertical gestures available for scrolling the page.
function enableNavigation(region, move) {
    for (const button of region.querySelectorAll("[data-step]")) {
        button.addEventListener("click", () => move(Number(button.dataset.step)));
    }
    region.addEventListener("keydown", event => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            move(event.key === "ArrowRight" ? 1 : -1);
        }
    });
    let start;
    region.addEventListener("touchstart", event => {
        start = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive: true});
    region.addEventListener("touchend", event => {
        if (!start) return;
        const dx = event.changedTouches[0].clientX - start.clientX;
        const dy = event.changedTouches[0].clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
    }, {passive: true});
}
enableNavigation(cover, step => selectSlide(slideIndex + step));

const articles = [...document.querySelectorAll(".catalog article")];
const filters = [...document.querySelectorAll(".filters button")];
const dialog = document.querySelector("dialog");
const specimen = dialog.querySelector(".specimen");
const speciesName = document.getElementById("species-name");
const groupNames = {
    brown: {es: "Alga parda", en: "Brown seaweed"},
    red: {es: "Alga roja", en: "Red seaweed"}
};
let selectedArticle;

for (const filter of filters) {
    filter.addEventListener("click", () => {
        const category = filter.dataset.filter;
        for (const button of filters) button.setAttribute("aria-pressed", String(button === filter));
        for (const article of articles) {
            article.hidden = category !== "all" && article.dataset.kind !== category;
        }
    });
}

function showArticle(article) {
    selectedArticle = article;
    const visible = articles.filter(item => !item.hidden);
    const lang = document.documentElement.lang;
    const name = article.querySelector(".card-title").textContent;
    speciesName.textContent = name;
    specimen.src = article.querySelector("img").src;
    specimen.alt = name;
    document.getElementById("species-kind").textContent = groupNames[article.dataset.kind][lang];
    document.getElementById("species-latin").textContent = article.querySelector("i").textContent;
    document.getElementById("species-copy").textContent = article.querySelector("p").textContent;
    dialog.querySelector("output").textContent = (visible.indexOf(article) + 1) + " / " + visible.length;
    if (!dialog.open) dialog.showModal();
}

for (const article of articles) {
    article.querySelector("button").addEventListener("click", () => showArticle(article));
}
enableNavigation(dialog, step => {
    const visible = articles.filter(item => !item.hidden);
    const index = (visible.indexOf(selectedArticle) + step + visible.length) % visible.length;
    showArticle(visible[index]);
});
dialog.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

const steps = [...document.querySelectorAll(".process details")];
const processPhotos = [...document.querySelectorAll(".process-photo img")];
steps.forEach((step, index) => {
    step.addEventListener("toggle", () => {
        if (!step.open) return;
        steps.forEach((item, i) => {
            if (i !== index) item.open = false;
            processPhotos[i].hidden = i !== index;
        });
    });
});

const languageButtons = [...document.querySelectorAll(".languages button")];
const translations = [...document.querySelectorAll("[data-en]")].map(element => ({
    element, es: element.textContent, en: element.dataset.en
}));
const descriptions = processPhotos.map(image => ({image, es: image.alt, en: image.dataset.alt}));
const title = {es: document.title, en: "Algas del Norte · Pacific seaweed catalog"};
const description = document.querySelector('meta[name="description"]');
const summaries = {
    es: description.content,
    en: "Explore eight seaweeds and see how we process them in La Serena, Chile."
};
for (const button of languageButtons) {
    button.addEventListener("click", () => {
        const lang = button.lang;
        document.documentElement.lang = lang;
        document.title = title[lang];
        description.content = summaries[lang];
        for (const label of translations) label.element.textContent = label[lang];
        for (const photo of descriptions) photo.image.alt = photo[lang];
        for (const choice of languageButtons) choice.setAttribute("aria-pressed", String(button === choice));
    });
}
