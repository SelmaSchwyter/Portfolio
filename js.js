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
    let low = 1;
    let high = 500;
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
