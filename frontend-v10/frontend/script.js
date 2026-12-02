/*=========================================
AETHERION SCRIPT.JS
Shared by every page: index, services, projects, about, contact.
Each block checks that its elements exist on the current page.
=========================================*/

/*==============================
LOADER
==============================*/

window.addEventListener("load", () => {
    const loader = document.getElementById("loader");
    if (!loader) return;
    loader.style.opacity = "0";
    loader.style.visibility = "hidden";
});


/*==============================
CURRENT YEAR
==============================*/

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();


/*==============================
MOBILE MENU
==============================*/

const menuBtn = document.getElementById("menuBtn");
const navbar = document.getElementById("navbar");

if (menuBtn && navbar) {

    menuBtn.addEventListener("click", () => {
        navbar.classList.toggle("active");
        const open = navbar.classList.contains("active");
        menuBtn.textContent = open ? "✕" : "☰";
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    navbar.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navbar.classList.remove("active");
            menuBtn.textContent = "☰";
        });
    });
}


/*==============================
HEADER SCROLL EFFECT + BACK TO TOP + PARALLAX
==============================*/

const header = document.getElementById("header");
const topBtn = document.getElementById("topBtn");
const hero = document.querySelector(".hero");

window.addEventListener("scroll", () => {

    const y = window.scrollY;

    if (header) header.classList.toggle("scrolled", y > 60);

    if (topBtn) topBtn.style.display = y > 600 ? "block" : "none";

    if (hero) hero.style.backgroundPositionY = y * .4 + "px";

}, { passive: true });

if (topBtn) {
    topBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}


/*==============================
HERO SPOTLIGHT (home page)
==============================*/

const spotlight = document.getElementById("spotlight");

if (spotlight && hero) {
    hero.addEventListener("mousemove", e => {
        const rect = hero.getBoundingClientRect();
        spotlight.style.left = (e.clientX - rect.left) + "px";
        spotlight.style.top = (e.clientY - rect.top) + "px";
    });
}


/*==============================
SECTION REVEAL
==============================*/

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add("show");
    });
}, { threshold: .15 });

document.querySelectorAll(".section").forEach(section => revealObserver.observe(section));


/*==============================
COUNTER ANIMATION (about page)
==============================*/

const speed = 50;

function animateCounter(counter) {
    const target = Number(counter.dataset.target);
    let count = 0;
    const update = () => {
        count += Math.ceil(target / speed);
        if (count >= target) {
            counter.textContent = target;
            return;
        }
        counter.textContent = count;
        requestAnimationFrame(update);
    };
    update();
}

const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: .5 });

document.querySelectorAll(".counter").forEach(counter => counterObserver.observe(counter));


/*==============================
SMOOTH BUTTON HOVER
==============================*/

document.querySelectorAll(".primary,.secondary").forEach(btn => {

    btn.addEventListener("mousemove", e => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        btn.style.background =
            `radial-gradient(circle at ${x}px ${y}px, rgba(250,250,250,.25), transparent 45%),
             linear-gradient(135deg,#1E466B,#67BAF4)`;
    });

    btn.addEventListener("mouseleave", () => {
        btn.style.background = "";
    });
});


/*==============================
BACKEND API
==============================*/

// Leave empty when the site is served by the Flask backend (same origin).
// If you host the frontend elsewhere, set window.AETHERION_API = "https://api.yourdomain.com"
// in a <script> before this file, and add that site to CORS_ORIGINS on the server.
const API_BASE = (window.AETHERION_API || "").replace(/\/$/, "");


/*==============================
CONTACT FORM (contact page)
==============================*/

const form = document.getElementById("contactForm");

if (form) {

    // Opened from "Explore More" (contact.html#contactForm): show the form and put the cursor in it
    if (location.hash === "#contactForm") {
        const section = form.closest(".section");
        if (section) section.classList.add("show");
        setTimeout(() => {
            form.scrollIntoView({ behavior: "smooth", block: "start" });
            form.elements.name.focus({ preventScroll: true });
        }, 300);
    }

    const formStatus = document.getElementById("formStatus");
    const submitBtn = form.querySelector('button[type="submit"]');
    const btnText = submitBtn.querySelector(".btn-text") || submitBtn;
    const charCount = document.getElementById("charCount");
    const message = form.elements.message;

    const updateCount = () => {
        if (!charCount) return;
        const n = message.value.length, max = message.maxLength;
        charCount.textContent = `${n} / ${max}`;
        charCount.classList.toggle("near", n >= max * .9 && n < max);
        charCount.classList.toggle("full", n >= max);
    };
    message.addEventListener("input", updateCount);

    const card = form.closest(".contact-card");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ripple where the button is pressed
    submitBtn.addEventListener("pointerdown", e => {
        if (calm) return;
        const r = submitBtn.getBoundingClientRect();
        const size = Math.max(r.width, r.height);
        const dot = document.createElement("span");
        dot.className = "ripple";
        dot.style.width = dot.style.height = size + "px";
        dot.style.left = (e.clientX - r.left - size / 2) + "px";
        dot.style.top = (e.clientY - r.top - size / 2) + "px";
        submitBtn.append(dot);
        dot.addEventListener("animationend", () => dot.remove());
    });

    // green glow on the card + sparks from the button after a successful send
    function celebrate() {
        if (!card || calm) return;
        card.classList.remove("success");
        void card.offsetWidth;
        card.classList.add("success");
        const b = submitBtn.getBoundingClientRect(), c = card.getBoundingClientRect();
        const cx = b.left - c.left + b.width / 2, cy = b.top - c.top + b.height / 2;
        const colors = ["#67BAF4", "#22c55e", "#FAFAFA", "#1E466B"];
        for (let i = 0; i < 18; i++) {
            const sp = document.createElement("span");
            const angle = (Math.PI * 2 * i) / 18;
            const dist = 60 + Math.random() * 60;
            sp.className = "spark";
            sp.style.left = cx + "px";
            sp.style.top = cy + "px";
            sp.style.background = colors[i % colors.length];
            sp.style.setProperty("--dx", Math.cos(angle) * dist * 1.8 + "px");
            sp.style.setProperty("--dy", Math.sin(angle) * dist + "px");
            card.append(sp);
            sp.addEventListener("animationend", () => sp.remove());
        }
    }

    // clear the red border as soon as the user fixes a field
    form.addEventListener("input", e => e.target.classList?.remove("invalid"));

    const setStatus = (text, type = "") => {
        formStatus.textContent = text;
        formStatus.className = "form-status " + type;
    };

    const markInvalid = (fields = {}) => {
        form.querySelectorAll(".invalid").forEach(el => el.classList.remove("invalid"));
        Object.keys(fields).forEach(name => {
            const input = form.elements[name];
            if (!input) return;
            input.classList.add("invalid");
            const box = input.closest(".field");
            if (box) {
                box.classList.remove("shake");
                void box.offsetWidth;          // restart the animation
                box.classList.add("shake");
                box.addEventListener("animationend", () => box.classList.remove("shake"), { once: true });
            }
        });
    };

    form.addEventListener("submit", async e => {

        e.preventDefault();

        const data = {
            name: form.elements.name.value.trim(),
            email: form.elements.email.value.trim(),
            message: form.elements.message.value.trim(),
            website: form.elements.website.value   // honeypot
        };

        // Quick checks in the browser (the server checks again)
        const errors = {};
        if (data.name.length < 3) errors.name = "Please enter your full name.";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = "Please enter a valid email.";
        else if (data.message.length < 20) errors.message = "Please describe your project in more detail.";

        if (Object.keys(errors).length) {
            markInvalid(errors);
            setStatus(Object.values(errors)[0], "error");
            return;
        }

        markInvalid();
        submitBtn.disabled = true;
        btnText.textContent = "Sending...";
        submitBtn.classList.add("loading");
        setStatus("");

        try {
            const res = await fetch(API_BASE + "/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            const body = await res.json().catch(() => ({}));

            if (!res.ok || body.ok === false) {
                markInvalid(body.fields);
                const firstField = body.fields && Object.values(body.fields)[0];
                throw new Error(firstField || body.error || "Something went wrong. Please try again.");
            }

            submitBtn.classList.remove("loading");
            btnText.textContent = "Message Sent";
            celebrate();
                        setStatus(body.message || "Thanks! We'll be in touch soon.", "success");
            form.reset();
            updateCount();
            submitBtn.classList.add("sent");

            setTimeout(() => {
                submitBtn.disabled = false;
                btnText.textContent = "Send Message";
                submitBtn.style.background = "";
                submitBtn.classList.remove("sent");
            }, 3000);
        }
        catch (err) {
            const offline = err instanceof TypeError;   // network failure
            setStatus(
                offline ? "Couldn't reach the server. Please check your connection or email us directly." : err.message,
                "error"
            );
            submitBtn.classList.remove("loading");
            submitBtn.disabled = false;
            btnText.textContent = "Send Message";
        }
    });
}


/*==============================
IMAGE HOVER TILT (projects page)
==============================*/

function bindTilt(card) {

    card.addEventListener("mousemove", e => {
        const rect = card.getBoundingClientRect();
        const rotateY = ((e.clientX - rect.left) / rect.width - .5) * 14;
        const rotateX = ((e.clientY - rect.top) / rect.height - .5) * -14;
        card.style.transform =
            `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
    });

    card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(1000px) rotateX(0) rotateY(0) scale(1)";
    });
}

document.querySelectorAll(".project").forEach(card => {
    bindTilt(card);
    const img = card.querySelector("img");
    if (!img) return;
    // the image may have failed before this script ran
    if (img.complete && img.naturalWidth === 0) card.classList.add("no-image");
    img.addEventListener("error", () => card.classList.add("no-image"));
});


/*==============================
DYNAMIC CONTENT FROM THE BACKEND
(projects + stats only; the HTML already contains fallback
content, so the page still works if the API is unreachable)
==============================*/

function make(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;   // textContent = safe, no HTML injection
    return el;
}

function renderProjects(grid, projects) {

    if (!projects.length) return;

    grid.replaceChildren(...projects.map(p => {

        const card = make("div", "project");

        const img = document.createElement("img");
        img.alt = p.title;
        img.loading = "lazy";
        if (p.image_url) { img.src = p.image_url; } else { card.classList.add("no-image"); }
        img.addEventListener("error", () => card.classList.add("no-image"));

        const info = make("div", "project-info");
        if (p.category) info.append(make("span", "", p.category));
        info.append(make("h3", "", p.title));

        card.append(img, info);

        if (p.link) {
            const a = make("a", "project-link");
            a.href = p.link;
            a.target = "_blank";
            a.rel = "noopener";
            a.setAttribute("aria-label", p.title);
            card.append(a);
        }

        bindTilt(card);
        return card;
    }));
}

function applyStats(stats) {
    document.querySelectorAll("[data-stat]").forEach(el => {
        const v = stats[el.dataset.stat];
        if (!Number.isFinite(v)) return;
        el.dataset.target = v;
        if (el.textContent.trim() !== "0") el.textContent = v;   // counter already ran
    });
}

const projectGrid = document.getElementById("projectGrid");
const hasStats = document.querySelector("[data-stat]");

if (projectGrid || hasStats) {

    fetch(API_BASE + "/api/content")
        .then(r => r.ok ? r.json() : Promise.reject(r.status))
        .then(data => {
            if (projectGrid) renderProjects(projectGrid, data.projects || []);
            if (hasStats) applyStats(data.stats || {});
        })
        .catch(() => {
            /* API not available (e.g. page opened as a file) — keep the built-in content */
        });
}


/*==============================
CONSOLE MESSAGE
==============================*/

console.log("%cAetherion Tech Company", "font-size:24px;color:#67BAF4;font-weight:bold;");
console.log("%cDesigned & Developed with ❤️", "color:#FAFAFA99;font-size:14px;");


/*==============================
SERVICE CARDS: GLOW FOLLOWS THE MOUSE (services page)
==============================*/

document.querySelectorAll(".service-card").forEach(card => {
    card.addEventListener("mousemove", e => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
        card.style.setProperty("--my", (e.clientY - rect.top) + "px");
    });
});


/*==============================
HERO CAROUSEL (home page)
auto-slides, pauses on hover / when the tab is hidden,
dots + arrows + keyboard + swipe
==============================*/

const carousel = document.getElementById("heroCarousel");

if (carousel) {

    const SLIDE_TIME = 5000;
    const slides = [...carousel.querySelectorAll(".slide")];
    const dotsBox = carousel.querySelector(".carousel-dots");
    const bar = carousel.querySelector(".carousel-progress span");
    let current = 0;
    let timer = null;
    let paused = false;

    carousel.style.setProperty("--slide-time", SLIDE_TIME / 1000 + "s");

    const dots = slides.map((_, i) => {
        const d = document.createElement("button");
        d.type = "button";
        d.setAttribute("role", "tab");
        d.setAttribute("aria-label", `Go to slide ${i + 1}`);
        d.addEventListener("click", () => { goTo(i); restart(); });
        dotsBox.append(d);
        return d;
    });

    function restartBar() {
        bar.classList.remove("run");
        void bar.offsetWidth;           // reflow so the animation starts over
        bar.classList.add("run");
    }

    function goTo(index) {
        const next = (index + slides.length) % slides.length;
        if (next === current && slides[current].classList.contains("is-active")) {
            restartBar();
            return;
        }
        const prev = slides[current];
        prev.classList.remove("is-active");
        prev.classList.add("is-leaving");
        setTimeout(() => prev.classList.remove("is-leaving"), 1000);

        slides[next].classList.add("is-active");
        current = next;
        dots.forEach((d, i) => d.setAttribute("aria-selected", i === current ? "true" : "false"));
        restartBar();
    }

    function restart() {
        clearInterval(timer);
        if (paused || slides.length < 2) return;
        timer = setInterval(() => goTo(current + 1), SLIDE_TIME);
    }

    function setPaused(state) {
        paused = state;
        carousel.classList.toggle("paused", state);
        if (state) clearInterval(timer); else { restartBar(); restart(); }
    }

    carousel.querySelector(".prev").addEventListener("click", () => { goTo(current - 1); restart(); });
    carousel.querySelector(".next").addEventListener("click", () => { goTo(current + 1); restart(); });

    carousel.addEventListener("mouseenter", () => setPaused(true));
    carousel.addEventListener("mouseleave", () => setPaused(false));
    document.addEventListener("visibilitychange", () => setPaused(document.hidden));

    carousel.tabIndex = 0;
    carousel.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") { goTo(current - 1); restart(); }
        if (e.key === "ArrowRight") { goTo(current + 1); restart(); }
    });

    let touchX = null;
    carousel.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener("touchend", e => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 40) { goTo(current + (dx < 0 ? 1 : -1)); restart(); }
        touchX = null;
    });

    dots[0].setAttribute("aria-selected", "true");
    dots.slice(1).forEach(d => d.setAttribute("aria-selected", "false"));
    restartBar();
    restart();
}


/*==============================
RESPONSIVE HELPERS
==============================*/

// keep --header-h equal to the real header height (it changes on phones)
function syncHeaderHeight() {
    if (header) document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
}
syncHeaderHeight();
window.addEventListener("resize", syncHeaderHeight);
window.addEventListener("orientationchange", syncHeaderHeight);
window.addEventListener("load", syncHeaderHeight);

// close the phone menu when tapping outside it, or when the screen gets wide again
if (menuBtn && navbar) {
    document.addEventListener("click", e => {
        if (navbar.classList.contains("active") && !navbar.contains(e.target) && !menuBtn.contains(e.target)) {
            navbar.classList.remove("active");
            menuBtn.textContent = "☰";
        }
    });
    window.addEventListener("resize", () => {
        if (window.innerWidth > 900 && navbar.classList.contains("active")) {
            navbar.classList.remove("active");
            menuBtn.textContent = "☰";
        }
    });
}


/*==============================
PROJECT COUNTERS (projects page)
Software / Graphic Design / AI — numbers come from /api/content
"project_counts", i.e. the published projects the admin added in each category.
==============================*/

const countBox = document.getElementById("projectCounts");

if (countBox) {

    const shown = {};   // number currently on screen for each kind

    function countTo(el, target) {
        const from = shown[el.dataset.count] || 0;
        shown[el.dataset.count] = target;
        if (from === target) { el.textContent = target; return; }

        el.classList.remove("bump");
        const start = performance.now();
        const duration = Math.min(1800, 600 + Math.abs(target - from) * 60);

        const step = now => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);            // ease-out
            el.textContent = Math.round(from + (target - from) * eased);
            if (t < 1) requestAnimationFrame(step);
            else { void el.offsetWidth; el.classList.add("bump"); }
        };
        requestAnimationFrame(step);
    }

    function loadCounts() {
        fetch(API_BASE + "/api/content", { cache: "no-store" })
            .then(r => r.ok ? r.json() : Promise.reject(r.status))
            .then(data => {
                const counts = data.project_counts || {};
                countBox.querySelectorAll("[data-count]").forEach(el => {
                    const v = Number(counts[el.dataset.count]);
                    countTo(el, Number.isFinite(v) && v >= 0 ? v : 0);
                });
            })
            .catch(() => { /* API not reachable: boxes stay at 0 */ });
    }

    // start counting when the boxes come into view
    const io = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) { loadCounts(); io.disconnect(); }
    }, { threshold: .3 });
    io.observe(countBox);

    // pick up new projects the admin publishes while the page is open
    setInterval(() => { if (!document.hidden) loadCounts(); }, 60000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) loadCounts(); });
}
