const menu = document.querySelector(".navbar-toggler");
document.documentElement.classList.add("js");
menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
});
const links = [...document.querySelectorAll(".nav-link")];
for (const link of links) {
    link.addEventListener("click", () => menu.setAttribute("aria-expanded", "false"));
}
const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
        if (entry.isIntersecting) {
            for (const link of links) link.classList.toggle("active", link.hash === "#" + entry.target.id);
        }
    }
}, {rootMargin: "-12% 0px -65% 0px"});
for (const link of links) observer.observe(document.querySelector(link.hash));

const track = document.querySelector(".gallery-track");
const photos = [...track.children];
const controls = document.querySelector(".gallery-controls");
const counter = controls.querySelector("output");
const currentSlide = () => Math.round(track.scrollLeft / track.clientWidth);
function goToSlide(index) {
    const slide = (index + photos.length) % photos.length;
    track.scrollTo({left: slide * track.clientWidth, behavior: "instant"});
}
controls.hidden = false;
for (const button of controls.querySelectorAll("button")) {
    button.addEventListener("click", () => goToSlide(currentSlide() + Number(button.dataset.step)));
}
track.addEventListener("scroll", () => {
    counter.textContent = (currentSlide() + 1) + " / " + photos.length;
}, {passive: true});
track.addEventListener("keydown", event => {
    const position = currentSlide();
    const keys = {ArrowLeft: position - 1, ArrowRight: position + 1, Home: 0, End: photos.length - 1};
    if (Object.hasOwn(keys, event.key)) {
        event.preventDefault();
        goToSlide(keys[event.key]);
    }
});

const labels = [...document.querySelectorAll("[data-i18n]")];
const spanishText = new Map(labels.map(label => [label, label.textContent]));
const spanishDescriptions = photos.map(photo => photo.alt);
const englishDescriptions = [
    "Gathering seaweed on the beach", "Seaweed spread out on the drying grounds", "Truck carrying sacks of seaweed",
    "Close-up of chopped seaweed", "Loading seaweed by the sea", "Loaded trucks at sunset",
    "Gathering seaweed on the shoreline"
];
const languageButtons = [...document.querySelectorAll("[data-language]")];
for (const button of languageButtons) {
    button.addEventListener("click", () => {
        const lang = button.dataset.language;
        document.documentElement.lang = lang;
        for (const label of labels) {
            label.textContent = lang === "es" ? spanishText.get(label) : englishText[label.dataset.i18n];
        }
        photos.forEach((photo, index) => {
            photo.alt = (lang === "es" ? spanishDescriptions : englishDescriptions)[index];
        });
        for (const choice of languageButtons) {
            choice.setAttribute("aria-pressed", String(choice === button));
        }
    });
}
