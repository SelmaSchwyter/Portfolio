// Die Sprachwahl gilt beim Wechsel zwischen Seiten, aber ein Browser-Refresh setzt sie zurück.
const sprachSchluessel = "portfolio-sprache";
const seitenSprache = document.documentElement.lang;
const navigation = performance.getEntriesByType("navigation")[0];

if (navigation?.type === "reload") {
    sessionStorage.setItem(sprachSchluessel, "de");

    // Englische Projektseiten führen nach einem Refresh zur passenden deutschen Seite.
    if (seitenSprache === "en") {
        const deutschPfad = location.pathname.replace(/-en\.html$/, ".html");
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
const rueckkehrSchluessel = "portfolio-rueckkehr-zur-startseite";
if (!document.body.classList.contains("startseite")) {
    document.querySelectorAll('a[href$="index.html"]').forEach((link) => {
        link.addEventListener("click", () => sessionStorage.setItem(rueckkehrSchluessel, "ja"));
    });
}

// Die Startseite hat nur eine Fassung; ihre Kacheln öffnen die gewählte Sprachversion.
if (document.body.classList.contains("startseite") && sessionStorage.getItem(sprachSchluessel) === "en") {
    document.querySelectorAll(".tur_box a.tur").forEach((link) => {
        link.href = link.href.replace(/\.html$/, "-en.html");
    });
}

// Die horizontale Position bleibt beim Wechsel zwischen Projektseiten erhalten.
history.scrollRestoration = "manual";
const scrollBereich = document.querySelector(".tur_box, .bilder");
const scrollSchluessel = `portfolio-scroll:${location.pathname}`;
const gespeichertePosition = sessionStorage.getItem(scrollSchluessel);

// Der Hinweis verschwindet, sobald jemand die Startseite selbst scrollt.
if (document.body.classList.contains("startseite")) {
    const scrollHinweisAusblenden = () => {
        document.body.classList.add("startseite--scroll");
    };

    const kommtVonProjektseite = sessionStorage.getItem(rueckkehrSchluessel) === "ja";
    sessionStorage.removeItem(rueckkehrSchluessel);

    if (navigation?.type === "back_forward" || kommtVonProjektseite) {
        scrollHinweisAusblenden();
    } else {
        window.addEventListener("wheel", scrollHinweisAusblenden, { once: true, passive: true });
        window.addEventListener("touchmove", scrollHinweisAusblenden, { once: true, passive: true });
        window.addEventListener("keydown", (ereignis) => {
            if (["ArrowLeft", "ArrowRight", "PageDown", "PageUp", " ", "Home", "End"].includes(ereignis.key)) {
                scrollHinweisAusblenden();
            }
        }, { once: true });
    }

    // Einige Browser zeigen eine im Zwischenspeicher gespeicherte Startseite wieder an.
    window.addEventListener("pageshow", (ereignis) => {
        if (ereignis.persisted) scrollHinweisAusblenden();
    });
}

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
    // In Galerien kann ein nachgeladenes Medium die Breite verändern.
    // Die Startkacheln haben feste Masse und dürfen beim Hover nicht zurückspringen.
    if (scrollBereich.classList.contains("bilder")) {
        scrollBereich.querySelectorAll("video").forEach((video) => {
            video.addEventListener("loadedmetadata", stelleScrollWiederHer);
        });
    }
}

// Startvideos zeigen zuerst das erste Bild und reagieren auf Hover oder Tastaturfokus.
const startvideos = document.querySelectorAll(".tur video[data-haltepunkt]");
const bilderProSekunde = 25;
const vorgeladeneMedien = [];
let touchBedienung = false;
let touchVideoIndex = -1;
const touchVideoAktionen = [];

startvideos.forEach((video) => {
    const link = video.closest("a");
    const teile = video.dataset.haltepunkt.split(".");
    const haltepunkt = Number(teile[0]) + Number(teile[1] || 0) / bilderProSekunde;
    let rueckwaertsLauf = 0;
    let auswahlGetroffen = false;
    let hoverAktiv = false;
    let wechselGestartet = false;
    let vorladenGestartet = false;
    let vorladeTimer = 0;

    const projektseiteOeffnen = () => {
        if (!wechselGestartet) return;
        window.location.href = link.href;
    };

    const wechselEinblenden = () => {
        if (wechselGestartet) return;
        wechselGestartet = true;
        document.body.classList.add("startseite--wechsel");
        // Der Timer ist ein Sicherheitsnetz, falls der Browser transitionend auslässt.
        window.setTimeout(projektseiteOeffnen, 500);
    };

    const projektinhaltVorladen = async () => {
        if (vorladenGestartet) return;
        vorladenGestartet = true;

        try {
            const antwort = await fetch(link.href);
            if (!antwort.ok) {
                vorladenGestartet = false;
                return;
            }

            const html = await antwort.text();
            const zielseite = new DOMParser().parseFromString(html, "text/html");
            const erstesMedium = zielseite.querySelector(".bilder img, .bilder video source");
            if (!erstesMedium) return;

            const quelle = erstesMedium.getAttribute("src");
            if (!quelle) return;
            const medienAdresse = new URL(quelle, link.href).href;

            if (erstesMedium.tagName === "IMG") {
                const bild = new Image();
                bild.src = medienAdresse;
                vorgeladeneMedien.push(bild);
            } else {
                const videoVorlader = document.createElement("video");
                videoVorlader.preload = "metadata";
                videoVorlader.src = medienAdresse;
                videoVorlader.load();
                vorgeladeneMedien.push(videoVorlader);
            }
        } catch (fehler) {
            vorladenGestartet = false;
            // Falls das Vorladen nicht klappt, öffnet der Klick die Projektseite trotzdem.
            console.info("Projektinhalt wird erst nach dem Seitenwechsel geladen.", fehler);
        }
    };

    document.body.addEventListener("transitionend", (ereignis) => {
        if (ereignis.target === document.body && ereignis.propertyName === "opacity") {
            projektseiteOeffnen();
        }
    });

    video.pause();
    video.loop = false;
    video.autoplay = false;
    video.controls = false;

    const videoEinblenden = () => {
        if (link.classList.contains("tur--geladen")) return;

        if (typeof video.requestVideoFrameCallback === "function") {
            // Erst einblenden, wenn der Browser einen Videoframe wirklich gezeichnet hat.
            video.requestVideoFrameCallback(() => {
                link.classList.add("tur--geladen");
            });
        } else {
            // Ältere Browser erhalten zwei Bildschritte Zeit zum Zeichnen des Frames.
            requestAnimationFrame(() => requestAnimationFrame(() => {
                link.classList.add("tur--geladen");
            }));
        }
    };

    video.addEventListener("playing", videoEinblenden);

    video.addEventListener("loadedmetadata", () => {
        if (!hoverAktiv && !auswahlGetroffen) {
            video.pause();
            video.currentTime = 0;
        }
    });

    const rueckwaertsAbspielen = () => {
        hoverAktiv = false;
        if (auswahlGetroffen) return;
        cancelAnimationFrame(rueckwaertsLauf);
        video.pause();
        let letzterZeitpunkt = performance.now();
        let letzteAktualisierung = letzterZeitpunkt;
        let rueckwaertsZeit = video.currentTime;
        const seekAbstand = 1000 / bilderProSekunde;

        const schrittZurueck = (jetzt) => {
            const vergangen = (jetzt - letzterZeitpunkt) / 1000;
            letzterZeitpunkt = jetzt;
            rueckwaertsZeit = Math.max(0, rueckwaertsZeit - vergangen);

            // Nicht öfter als ein Quellbild pro Schritt suchen, damit der Decoder nachkommt.
            if (jetzt - letzteAktualisierung >= seekAbstand || rueckwaertsZeit === 0) {
                video.currentTime = rueckwaertsZeit;
                letzteAktualisierung = jetzt;
            }

            if (rueckwaertsZeit > 0 && !auswahlGetroffen) {
                rueckwaertsLauf = requestAnimationFrame(schrittZurueck);
            } else {
                video.currentTime = 0;
            }
        };

        rueckwaertsLauf = requestAnimationFrame(schrittZurueck);
    };

    const bisZurKlinkeAbspielen = () => {
        if (auswahlGetroffen) return;
        hoverAktiv = true;
        cancelAnimationFrame(rueckwaertsLauf);
        video.playbackRate = 1;

        const anhalten = () => {
            if (!auswahlGetroffen && video.currentTime >= haltepunkt) {
                // Ohne Zurücksetzen pausieren, damit das Bild nicht zurückspringt.
                video.pause();
                video.removeEventListener("timeupdate", anhalten);
            }
        };

        video.addEventListener("timeupdate", anhalten);
        video.play().catch((fehler) => {
            console.warn(`Startvideo konnte nicht abgespielt werden: ${video.currentSrc}`, fehler);
        });
    };

    const bisZumEndeAbspielen = () => {
        if (auswahlGetroffen) return;
        auswahlGetroffen = true;
        cancelAnimationFrame(rueckwaertsLauf);
        video.playbackRate = 2.5;
        video.play().catch((fehler) => {
            console.warn(`Startvideo konnte nicht abgespielt werden: ${video.currentSrc}`, fehler);
            wechselEinblenden();
        });
    };

    touchVideoAktionen.push({
        starten: bisZurKlinkeAbspielen,
        stoppen: rueckwaertsAbspielen
    });

    video.addEventListener("ended", () => {
        if (!auswahlGetroffen) return;
        wechselEinblenden();
    });

    link.addEventListener("mouseenter", () => {
        if (touchBedienung) return;
        bisZurKlinkeAbspielen();
        // Eine kurze Pause verhindert unnötiges Laden beim schnellen Überfahren.
        vorladeTimer = window.setTimeout(projektinhaltVorladen, 250);
    });
    link.addEventListener("mouseleave", () => {
        if (touchBedienung) return;
        window.clearTimeout(vorladeTimer);
        rueckwaertsAbspielen();
    });
    link.addEventListener("focus", () => {
        if (!touchBedienung) bisZurKlinkeAbspielen();
    });
    link.addEventListener("blur", () => {
        if (!touchBedienung) rueckwaertsAbspielen();
    });
    link.addEventListener("click", (ereignis) => {
        ereignis.preventDefault();
        window.clearTimeout(vorladeTimer);
        projektinhaltVorladen();

        if (video.ended) {
            auswahlGetroffen = true;
            wechselEinblenden();
            return;
        }
        bisZumEndeAbspielen();
    });
});

// Beim Wischen wird die verfügbare Scrollstrecke gleichmässig auf die Startvideos verteilt.
const startseitenLeiste = document.querySelector(".tur_box");

if (startseitenLeiste && startvideos.length) {
    const videoBeimWischenWaehlen = () => {
        const maxScroll = startseitenLeiste.scrollWidth - startseitenLeiste.clientWidth;
        const scrollStreckeProVideo = maxScroll / startvideos.length;
        const neuerIndex = maxScroll > 0
            ? Math.min(
                startvideos.length - 1,
                Math.floor(startseitenLeiste.scrollLeft / scrollStreckeProVideo)
            )
            : 0;

        if (neuerIndex === touchVideoIndex) return;
        if (touchVideoIndex >= 0) {
            touchVideoAktionen[touchVideoIndex].stoppen();
        } else {
            // Beim ersten Wischen kann zuvor ein Video durch Maus oder Fokus laufen.
            touchVideoAktionen.forEach((aktionen, index) => {
                if (index !== neuerIndex) aktionen.stoppen();
            });
        }
        touchVideoIndex = neuerIndex;
        touchVideoAktionen[touchVideoIndex].starten();
    };

    startseitenLeiste.addEventListener("touchstart", () => {
        touchBedienung = true;
        videoBeimWischenWaehlen();
    }, { passive: true });
    startseitenLeiste.addEventListener("scroll", () => {
        if (touchBedienung) videoBeimWischenWaehlen();
    }, { passive: true });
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
        // Auf schmalen Galerieseiten soll das Mausrad die Seite senkrecht bewegen.
        if (box.classList.contains("bilder") && getComputedStyle(box).flexDirection === "column") return;

        e.preventDefault();
        box.scrollLeft += (e.deltaX + e.deltaY) * SPEED;
    }, { passive: false });
});
