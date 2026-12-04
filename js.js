// Die Sprachwahl gilt beim Wechsel zwischen Seiten, aber ein Browser-Refresh setzt sie zurück.
const sprachSchluessel = "portfolio-sprache";
const seitenSprache = document.documentElement.lang;
const navigation = performance.getEntriesByType("navigation")[0];
const rueckkehrSchluessel = "portfolio-rueckkehr-zur-startseite";

if (navigation?.type === "reload") {
    sessionStorage.setItem(sprachSchluessel, "de");

    // Englische Projektseiten führen nach einem Refresh zur passenden deutschen Seite.
    if (seitenSprache === "en") {
        const deutschEndung = location.pathname.includes("/bild/") ? ".html" : "-de.html";
        const deutschPfad = location.pathname.replace(/-en\.html$/, deutschEndung);
        location.replace(deutschPfad + location.search + location.hash);
    }
} else if (!sessionStorage.getItem(sprachSchluessel)) {
    // Beim direkten Einstieg gilt die Sprache der geöffneten Seite.
    sessionStorage.setItem(sprachSchluessel, seitenSprache);
}

document.querySelectorAll('a[href$="-en.html"], a[href$="-de.html"]').forEach((link) => {
    link.addEventListener("click", () => {
        sessionStorage.setItem(sprachSchluessel, link.href.endsWith("-en.html") ? "en" : "de");
    });
});

// Der Klick auf das Logo einer Projektseite führt direkt zurück zur Startseite.
document.querySelectorAll('a[href$="index.html"]').forEach((link) => {
    link.addEventListener("click", () => sessionStorage.setItem(rueckkehrSchluessel, "ja"));
});

// Die horizontale Position bleibt beim Wechsel zwischen Projektseiten erhalten.
history.scrollRestoration = "manual";
const scrollBereich = document.querySelector(".tur_box, .bilder");
const scrollSchluessel = `portfolio-scroll:${location.pathname}`;
const gespeichertePosition = sessionStorage.getItem(scrollSchluessel);

if (scrollBereich) {
    const speichernScrollPosition = () => {
        sessionStorage.setItem(scrollSchluessel, scrollBereich.scrollLeft);
    };

    scrollBereich.addEventListener("scroll", speichernScrollPosition, { passive: true });
    window.addEventListener("pagehide", speichernScrollPosition);

    const stelleScrollWiederHer = () => {
        if (gespeichertePosition !== null) {
            scrollBereich.scrollLeft = Number(gespeichertePosition);
        }
    };

    window.addEventListener("load", stelleScrollWiederHer);
    scrollBereich.querySelectorAll("video").forEach((video) => {
        video.addEventListener("loadedmetadata", stelleScrollWiederHer);
    });
}

function fitText() {
    const text = document.querySelector(".text");
    if (!text) return;

    const hoehe = text.clientHeight;
    const breite = text.clientWidth;
    if (!hoehe || !breite) return;

    let low = 1;
    // Die Behältermasse bilden eine passende Obergrenze statt eines festen 500-Pixel-Limits.
    let high = Math.max(hoehe, breite);
    while (high - low > 0.1) {
        const mid = (low + high) / 2;
        text.style.fontSize = mid + "px";
        // Prüft den verfügbaren Platz im Textfeld statt die ganze Seite.
        if (text.scrollHeight <= text.clientHeight && text.scrollWidth <= text.clientWidth) {
            low = mid;
        } else {
            high = mid;
        }
    }
    text.style.fontSize = low + "px";
}

window.addEventListener("load", fitText);
window.addEventListener("resize", fitText);
