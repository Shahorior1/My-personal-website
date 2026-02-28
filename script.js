/* ==============================
   Time Blends — Dynamic Clock
   ============================== */

(function () {
    "use strict";

    // ---- DOM References ----
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    const bgLayer = $("#bgLayer");
    const particleContainer = $("#particles");

    const hourHand = $("#hourHand");
    const minuteHand = $("#minuteHand");
    const secondHand = $("#secondHand");

    const hoursEl = $("#hours");
    const minutesEl = $("#minutes");
    const secondsEl = $("#seconds");
    const ampmEl = $("#ampm");
    const dateDisplay = $("#dateDisplay");
    const greetingEl = $("#greeting");

    const dayProgress = $("#dayProgress");
    const weekProgress = $("#weekProgress");
    const yearProgress = $("#yearProgress");
    const dayProgressVal = $("#dayProgressVal");
    const weekProgressVal = $("#weekProgressVal");
    const yearProgressVal = $("#yearProgressVal");

    // ---- Init Clock Face ----
    function buildClockFace() {
        const tickGroup = $("#tickMarks");
        const numGroup = $("#clockNumbers");

        for (let i = 0; i < 60; i++) {
            const angle = i * 6;
            const isMajor = i % 5 === 0;
            const r1 = isMajor ? 122 : 128;
            const r2 = 135;

            const rad = (angle - 90) * (Math.PI / 180);
            const x1 = 150 + r1 * Math.cos(rad);
            const y1 = 150 + r1 * Math.sin(rad);
            const x2 = 150 + r2 * Math.cos(rad);
            const y2 = 150 + r2 * Math.sin(rad);

            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", x1);
            line.setAttribute("y1", y1);
            line.setAttribute("x2", x2);
            line.setAttribute("y2", y2);
            line.setAttribute("class", `tick-mark ${isMajor ? "major" : "minor"}`);
            tickGroup.appendChild(line);

            if (isMajor) {
                const numR = 110;
                const num = i / 5 || 12;
                const nx = 150 + numR * Math.cos(rad);
                const ny = 150 + numR * Math.sin(rad);

                const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
                text.setAttribute("x", nx);
                text.setAttribute("y", ny);
                text.setAttribute("class", "clock-number");
                text.textContent = num;
                numGroup.appendChild(text);
            }
        }
    }

    // ---- Rotate Hand ----
    function rotateHand(el, degrees) {
        el.setAttribute("transform", `rotate(${degrees}, 150, 150)`);
    }

    // ---- Update Clock ----
    function updateClock() {
        const now = new Date();
        const h = now.getHours();
        const m = now.getMinutes();
        const s = now.getSeconds();
        const ms = now.getMilliseconds();

        const smoothS = s + ms / 1000;
        const smoothM = m + smoothS / 60;
        const smoothH = (h % 12) + smoothM / 60;

        rotateHand(secondHand, smoothS * 6);
        rotateHand(minuteHand, smoothM * 6);
        rotateHand(hourHand, smoothH * 30);

        const h12 = h % 12 || 12;
        hoursEl.textContent = String(h12).padStart(2, "0");
        minutesEl.textContent = String(m).padStart(2, "0");
        secondsEl.textContent = String(s).padStart(2, "0");
        ampmEl.textContent = h >= 12 ? "PM" : "AM";

        const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
        dateDisplay.textContent = now.toLocaleDateString("en-US", options);

        updateGreeting(h);
        updateProgress(now);
        updateBackground(h, m);
    }

    // ---- Greeting ----
    function updateGreeting(hour) {
        let text;
        if (hour < 5) text = "Midnight vibes";
        else if (hour < 12) text = "Good morning";
        else if (hour < 17) text = "Good afternoon";
        else if (hour < 21) text = "Good evening";
        else text = "Good night";
        greetingEl.textContent = text;
    }

    // ---- Progress Bars ----
    function updateProgress(now) {
        const totalDayMins = now.getHours() * 60 + now.getMinutes();
        const dayPct = ((totalDayMins / 1440) * 100).toFixed(1);
        dayProgress.style.width = dayPct + "%";
        dayProgressVal.textContent = dayPct + "%";

        const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay();
        const weekPct = ((((dayOfWeek - 1) * 1440 + totalDayMins) / (7 * 1440)) * 100).toFixed(1);
        weekProgress.style.width = weekPct + "%";
        weekProgressVal.textContent = weekPct + "%";

        const startOfYear = new Date(now.getFullYear(), 0, 1);
        const endOfYear = new Date(now.getFullYear() + 1, 0, 1);
        const yearPct = (((now - startOfYear) / (endOfYear - startOfYear)) * 100).toFixed(2);
        yearProgress.style.width = yearPct + "%";
        yearProgressVal.textContent = yearPct + "%";
    }

    // ---- Dynamic Background ----
    function updateBackground(h, m) {
        const t = h + m / 60;
        let gradient;

        if (t < 5) {
            gradient = "linear-gradient(135deg, #0a0e1a 0%, #1a1035 50%, #0d1b2a 100%)";
        } else if (t < 7) {
            const p = (t - 5) / 2;
            gradient = `linear-gradient(135deg,
                hsl(${220 + p * 30}, ${30 + p * 20}%, ${8 + p * 15}%) 0%,
                hsl(${280 + p * 40}, ${25 + p * 30}%, ${12 + p * 20}%) 50%,
                hsl(${200 + p * 20}, ${35 + p * 15}%, ${10 + p * 18}%) 100%)`;
        } else if (t < 12) {
            gradient = "linear-gradient(135deg, #1e3a5f 0%, #3b1f6e 40%, #1a4a6e 100%)";
        } else if (t < 15) {
            gradient = "linear-gradient(135deg, #1a365d 0%, #553c9a 40%, #2a4a7f 100%)";
        } else if (t < 18) {
            gradient = "linear-gradient(135deg, #2d1b4e 0%, #7c2d12 50%, #1e3a5f 100%)";
        } else if (t < 20) {
            const p = (t - 18) / 2;
            gradient = `linear-gradient(135deg,
                hsl(${270 - p * 30}, ${40 - p * 10}%, ${20 - p * 8}%) 0%,
                hsl(${20 - p * 15}, ${60 - p * 20}%, ${25 - p * 12}%) 50%,
                hsl(${220 + p * 10}, ${35 - p * 10}%, ${18 - p * 8}%) 100%)`;
        } else {
            gradient = "linear-gradient(135deg, #0a0e1a 0%, #1a1035 50%, #0d1b2a 100%)";
        }

        bgLayer.style.background = gradient;
    }

    // ---- Particles ----
    function createParticles() {
        for (let i = 0; i < 30; i++) {
            const p = document.createElement("div");
            p.className = "particle";
            p.style.left = Math.random() * 100 + "%";
            p.style.animationDuration = 8 + Math.random() * 12 + "s";
            p.style.animationDelay = Math.random() * 10 + "s";
            p.style.width = p.style.height = 1 + Math.random() * 3 + "px";
            particleContainer.appendChild(p);
        }
    }

    // ---- Navigation ----
    function setupNav() {
        $$(".nav-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                $$(".nav-btn").forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                $$(".section").forEach((s) => s.classList.remove("active"));
                $(`#section${capitalize(btn.dataset.section)}`).classList.add("active");
            });
        });
    }

    function capitalize(s) {
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    // ---- Theme Toggle ----
    function setupTheme() {
        const saved = localStorage.getItem("tb-theme");
        if (saved) document.documentElement.setAttribute("data-theme", saved);

        $("#themeToggle").addEventListener("click", () => {
            const current = document.documentElement.getAttribute("data-theme");
            const next = current === "light" ? "dark" : "light";
            document.documentElement.setAttribute("data-theme", next);
            localStorage.setItem("tb-theme", next);
        });
    }

    // ==============================
    //  World Clocks
    // ==============================
    const CITIES = [
        { name: "New York", tz: "America/New_York" },
        { name: "London", tz: "Europe/London" },
        { name: "Paris", tz: "Europe/Paris" },
        { name: "Berlin", tz: "Europe/Berlin" },
        { name: "Moscow", tz: "Europe/Moscow" },
        { name: "Dubai", tz: "Asia/Dubai" },
        { name: "Mumbai", tz: "Asia/Kolkata" },
        { name: "Bangkok", tz: "Asia/Bangkok" },
        { name: "Shanghai", tz: "Asia/Shanghai" },
        { name: "Tokyo", tz: "Asia/Tokyo" },
        { name: "Sydney", tz: "Australia/Sydney" },
        { name: "Auckland", tz: "Pacific/Auckland" },
        { name: "Los Angeles", tz: "America/Los_Angeles" },
        { name: "Chicago", tz: "America/Chicago" },
        { name: "Denver", tz: "America/Denver" },
        { name: "Toronto", tz: "America/Toronto" },
        { name: "São Paulo", tz: "America/Sao_Paulo" },
        { name: "Cairo", tz: "Africa/Cairo" },
        { name: "Nairobi", tz: "Africa/Nairobi" },
        { name: "Singapore", tz: "Asia/Singapore" },
        { name: "Hong Kong", tz: "Asia/Hong_Kong" },
        { name: "Seoul", tz: "Asia/Seoul" },
        { name: "Jakarta", tz: "Asia/Jakarta" },
        { name: "Istanbul", tz: "Europe/Istanbul" },
        { name: "Johannesburg", tz: "Africa/Johannesburg" },
        { name: "Mexico City", tz: "America/Mexico_City" },
        { name: "Buenos Aires", tz: "America/Argentina/Buenos_Aires" },
        { name: "Honolulu", tz: "Pacific/Honolulu" },
        { name: "Anchorage", tz: "America/Anchorage" },
        { name: "Lisbon", tz: "Europe/Lisbon" },
    ];

    const DEFAULT_CITIES = ["America/New_York", "Europe/London", "Asia/Tokyo", "Australia/Sydney"];

    let activeCities = JSON.parse(localStorage.getItem("tb-cities")) || [...DEFAULT_CITIES];

    function renderWorldClocks() {
        const grid = $("#worldGrid");
        grid.innerHTML = "";
        activeCities.forEach((tz) => {
            const city = CITIES.find((c) => c.tz === tz);
            if (!city) return;

            const card = document.createElement("div");
            card.className = "world-card";
            card.dataset.tz = tz;
            card.innerHTML = `
                <button class="remove-btn" data-tz="${tz}">&times;</button>
                <div class="city-name">${city.name}</div>
                <div class="city-time" data-tz="${tz}"></div>
                <div class="city-date" data-tz="${tz}"></div>
                <div class="city-offset" data-tz="${tz}"></div>
            `;
            grid.appendChild(card);
        });

        grid.querySelectorAll(".remove-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                activeCities = activeCities.filter((c) => c !== btn.dataset.tz);
                localStorage.setItem("tb-cities", JSON.stringify(activeCities));
                renderWorldClocks();
            });
        });
    }

    function updateWorldClocks() {
        const now = new Date();
        activeCities.forEach((tz) => {
            const timeEl = $(`.city-time[data-tz="${tz}"]`);
            const dateEl = $(`.city-date[data-tz="${tz}"]`);
            const offsetEl = $(`.city-offset[data-tz="${tz}"]`);
            if (!timeEl) return;

            timeEl.textContent = now.toLocaleTimeString("en-US", {
                timeZone: tz,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
            });

            dateEl.textContent = now.toLocaleDateString("en-US", {
                timeZone: tz,
                weekday: "short",
                month: "short",
                day: "numeric",
            });

            const localOffset = now.getTimezoneOffset();
            const formatter = new Intl.DateTimeFormat("en-US", {
                timeZone: tz,
                timeZoneName: "shortOffset",
            });
            const parts = formatter.formatToParts(now);
            const tzPart = parts.find((p) => p.type === "timeZoneName");
            offsetEl.textContent = tzPart ? tzPart.value : "";
        });
    }

    function setupCityPicker() {
        const picker = $("#cityPicker");
        const searchInput = $("#citySearch");
        const list = $("#cityList");

        $("#addClockBtn").addEventListener("click", () => {
            picker.classList.toggle("hidden");
            if (!picker.classList.contains("hidden")) {
                searchInput.value = "";
                searchInput.focus();
                renderCityList("");
            }
        });

        searchInput.addEventListener("input", () => {
            renderCityList(searchInput.value.toLowerCase());
        });

        function renderCityList(query) {
            list.innerHTML = "";
            const available = CITIES.filter(
                (c) => !activeCities.includes(c.tz) && (query === "" || c.name.toLowerCase().includes(query))
            );
            available.forEach((city) => {
                const opt = document.createElement("div");
                opt.className = "city-option";
                opt.innerHTML = `${city.name} <span class="tz-label">${city.tz.split("/").pop().replace(/_/g, " ")}</span>`;
                opt.addEventListener("click", () => {
                    activeCities.push(city.tz);
                    localStorage.setItem("tb-cities", JSON.stringify(activeCities));
                    renderWorldClocks();
                    updateWorldClocks();
                    picker.classList.add("hidden");
                });
                list.appendChild(opt);
            });

            if (available.length === 0) {
                list.innerHTML = '<div class="city-option" style="pointer-events:none;opacity:0.5">No cities found</div>';
            }
        }
    }

    // ==============================
    //  Stopwatch
    // ==============================
    let swRunning = false;
    let swStart = 0;
    let swElapsed = 0;
    let swAnimFrame = null;
    let laps = [];

    function formatSW(ms) {
        const totalSec = Math.floor(ms / 1000);
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        const millis = ms % 1000;
        return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}<small>.${String(millis).padStart(3, "0")}</small>`;
    }

    function updateSW() {
        if (!swRunning) return;
        swElapsed = Date.now() - swStart;
        $("#swDisplay").innerHTML = formatSW(swElapsed);
        swAnimFrame = requestAnimationFrame(updateSW);
    }

    function setupStopwatch() {
        const startBtn = $("#swStart");
        const lapBtn = $("#swLap");
        const resetBtn = $("#swReset");

        startBtn.addEventListener("click", () => {
            if (!swRunning) {
                swStart = Date.now() - swElapsed;
                swRunning = true;
                startBtn.textContent = "Stop";
                startBtn.classList.add("running");
                lapBtn.disabled = false;
                resetBtn.disabled = false;
                updateSW();
            } else {
                swRunning = false;
                cancelAnimationFrame(swAnimFrame);
                startBtn.textContent = "Resume";
                startBtn.classList.remove("running");
            }
        });

        lapBtn.addEventListener("click", () => {
            if (!swRunning) return;
            const prevLap = laps.length > 0 ? laps[laps.length - 1].total : 0;
            laps.push({ total: swElapsed, diff: swElapsed - prevLap });
            renderLaps();
        });

        resetBtn.addEventListener("click", () => {
            swRunning = false;
            cancelAnimationFrame(swAnimFrame);
            swElapsed = 0;
            laps = [];
            $("#swDisplay").innerHTML = formatSW(0);
            startBtn.textContent = "Start";
            startBtn.classList.remove("running");
            lapBtn.disabled = true;
            resetBtn.disabled = true;
            $("#lapList").innerHTML = "";
        });
    }

    function renderLaps() {
        const list = $("#lapList");
        list.innerHTML = "";

        if (laps.length < 2) {
            laps.forEach((lap, i) => {
                list.insertAdjacentHTML(
                    "afterbegin",
                    `<div class="lap-item">
                        <span class="lap-num">Lap ${i + 1}</span>
                        <span class="lap-diff">${formatPlain(lap.diff)}</span>
                        <span class="lap-time">${formatPlain(lap.total)}</span>
                    </div>`
                );
            });
            return;
        }

        const diffs = laps.map((l) => l.diff);
        const best = Math.min(...diffs);
        const worst = Math.max(...diffs);

        laps.forEach((lap, i) => {
            let cls = "";
            if (lap.diff === best) cls = "best";
            else if (lap.diff === worst) cls = "worst";
            list.insertAdjacentHTML(
                "afterbegin",
                `<div class="lap-item ${cls}">
                    <span class="lap-num">Lap ${i + 1}</span>
                    <span class="lap-diff">${formatPlain(lap.diff)}</span>
                    <span class="lap-time">${formatPlain(lap.total)}</span>
                </div>`
            );
        });
    }

    function formatPlain(ms) {
        const totalSec = Math.floor(ms / 1000);
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        const millis = ms % 1000;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
    }

    // ==============================
    //  Timer
    // ==============================
    let timerRunning = false;
    let timerTotal = 0;
    let timerRemaining = 0;
    let timerInterval = null;
    const TIMER_CIRCUMFERENCE = 2 * Math.PI * 120;

    function setupTimer() {
        const startBtn = $("#timerStart");
        const resetBtn = $("#timerReset");
        const ring = $("#timerRing");
        const display = $("#timerDisplay");
        const inputsContainer = $("#timerInputs");

        ring.setAttribute("stroke-dasharray", TIMER_CIRCUMFERENCE);
        ring.setAttribute("stroke-dashoffset", "0");

        $$(".preset-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const totalSec = parseInt(btn.dataset.time);
                const h = Math.floor(totalSec / 3600);
                const m = Math.floor((totalSec % 3600) / 60);
                const s = totalSec % 60;
                $("#timerHours").value = h;
                $("#timerMinutes").value = m;
                $("#timerSeconds").value = s;
            });
        });

        startBtn.addEventListener("click", () => {
            if (!timerRunning) {
                if (timerRemaining <= 0) {
                    const h = parseInt($("#timerHours").value) || 0;
                    const m = parseInt($("#timerMinutes").value) || 0;
                    const s = parseInt($("#timerSeconds").value) || 0;
                    timerTotal = (h * 3600 + m * 60 + s) * 1000;
                    timerRemaining = timerTotal;
                    if (timerTotal <= 0) return;
                }

                timerRunning = true;
                startBtn.textContent = "Pause";
                startBtn.classList.add("running");
                resetBtn.disabled = false;
                inputsContainer.classList.add("hidden");
                $(".timer-ring-container").classList.remove("timer-finished");

                const startTime = Date.now();
                const startRemaining = timerRemaining;

                clearInterval(timerInterval);
                timerInterval = setInterval(() => {
                    timerRemaining = startRemaining - (Date.now() - startTime);
                    if (timerRemaining <= 0) {
                        timerRemaining = 0;
                        timerRunning = false;
                        clearInterval(timerInterval);
                        startBtn.textContent = "Start";
                        startBtn.classList.remove("running");
                        $(".timer-ring-container").classList.add("timer-finished");
                        inputsContainer.classList.remove("hidden");
                        playTimerAlert();
                    }
                    updateTimerDisplay(display, ring);
                }, 50);
            } else {
                timerRunning = false;
                clearInterval(timerInterval);
                startBtn.textContent = "Resume";
                startBtn.classList.remove("running");
            }
        });

        resetBtn.addEventListener("click", () => {
            timerRunning = false;
            clearInterval(timerInterval);
            timerRemaining = 0;
            timerTotal = 0;
            startBtn.textContent = "Start";
            startBtn.classList.remove("running");
            resetBtn.disabled = true;
            inputsContainer.classList.remove("hidden");
            $(".timer-ring-container").classList.remove("timer-finished");
            ring.setAttribute("stroke-dashoffset", "0");
            display.textContent = "00:00";
        });
    }

    function updateTimerDisplay(display, ring) {
        const totalSec = Math.ceil(timerRemaining / 1000);
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        display.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;

        const progress = timerTotal > 0 ? 1 - timerRemaining / timerTotal : 0;
        ring.setAttribute("stroke-dashoffset", TIMER_CIRCUMFERENCE * progress);
    }

    function playTimerAlert() {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const notes = [523.25, 659.25, 783.99, 1046.50];
            notes.forEach((freq, i) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.frequency.value = freq;
                osc.type = "sine";
                gain.gain.setValueAtTime(0.15, audioCtx.currentTime + i * 0.2);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.2 + 0.4);
                osc.start(audioCtx.currentTime + i * 0.2);
                osc.stop(audioCtx.currentTime + i * 0.2 + 0.4);
            });
        } catch (e) {
            // Web Audio API not available
        }
    }

    // ==============================
    //  Init
    // ==============================
    function init() {
        buildClockFace();
        createParticles();
        setupNav();
        setupTheme();
        renderWorldClocks();
        setupCityPicker();
        setupStopwatch();
        setupTimer();

        updateClock();
        updateWorldClocks();

        setInterval(updateClock, 50);
        setInterval(updateWorldClocks, 1000);
    }

    document.addEventListener("DOMContentLoaded", init);
})();
