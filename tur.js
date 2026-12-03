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

// Projektvideos starten stumm und wiederholen sich. Safari braucht dafür Inline-Wiedergabe.
const projektvideos = document.querySelectorAll(".bilder video");

projektvideos.forEach((video) => {
    video.defaultMuted = true;
    video.muted = true;
    video.loop = true;
    video.autoplay = true;
    video.controls = false;
    video.playsInline = true;

    const abspielen = () => {
        if (document.hidden || !video.paused) return;

        const wiedergabe = video.play();
        if (wiedergabe) {
            wiedergabe.catch((fehler) => {
                console.warn(`Video konnte nicht automatisch starten: ${video.currentSrc}`, fehler);
            });
        }
    };

    video.addEventListener("loadeddata", abspielen);
    video.addEventListener("canplay", abspielen);
    abspielen();
});

// Wenn Safari den Tab im Hintergrund pausiert, versuchen wir den Start bei Rückkehr erneut.
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) projektvideos.forEach((video) => video.play().catch((fehler) => {
        console.warn(`Video konnte nicht automatisch starten: ${video.currentSrc}`, fehler);
    }));
});

const SPEED = 2;
// Höhere Werte beschleunigen das horizontale Scrollen mit dem Mausrad.

document.querySelectorAll(".tur_box, .bilder").forEach((box) => {
    box.addEventListener("wheel", (e) => {
        e.preventDefault();
        box.scrollLeft += (e.deltaX + e.deltaY) * SPEED;
    }, { passive: false });
});
