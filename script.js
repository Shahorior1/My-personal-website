/* ============================================
   Time Blends — Dynamic Clock
   ============================================ */

(function () {
    'use strict';

    // ── DOM References ──────────────────────
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    const bgGradient = $('#bgGradient');
    const analogClock = $('#analogClock');
    const handHour = $('#handHour');
    const handMinute = $('#handMinute');
    const handSecond = $('#handSecond');
    const digitalTime = $('#digitalTime');
    const digitalDate = $('#digitalDate');
    const amPmBadge = $('#amPm');
    const timezoneBadge = $('#timezone');
    const weekNumBadge = $('#weekNum');
    const timePeriod = $('#timePeriod');
    const dayProgress = $('#dayProgress');
    const dayProgressValue = $('#dayProgressValue');
    const particlesContainer = $('#particles');

    // ── State ───────────────────────────────
    let currentSection = 'clock';
    let worldClocks = [];
    let swRunning = false;
    let swStartTime = 0;
    let swElapsed = 0;
    let swInterval = null;
    let swLaps = [];
    let tmRunning = false;
    let tmPaused = false;
    let tmTotalSeconds = 0;
    let tmRemaining = 0;
    let tmInterval = null;
    let tmStartTime = 0;
    let tmPausedRemaining = 0;

    const DEFAULT_WORLD_CLOCKS = [
        { city: 'New York', timezone: 'America/New_York' },
        { city: 'London', timezone: 'Europe/London' },
        { city: 'Tokyo', timezone: 'Asia/Tokyo' },
        { city: 'Sydney', timezone: 'Australia/Sydney' },
        { city: 'Dubai', timezone: 'Asia/Dubai' },
        { city: 'Los Angeles', timezone: 'America/Los_Angeles' },
    ];

    const TIMEZONE_LIST = [
        { city: 'New York', timezone: 'America/New_York' },
        { city: 'Los Angeles', timezone: 'America/Los_Angeles' },
        { city: 'Chicago', timezone: 'America/Chicago' },
        { city: 'Denver', timezone: 'America/Denver' },
        { city: 'Anchorage', timezone: 'America/Anchorage' },
        { city: 'Honolulu', timezone: 'Pacific/Honolulu' },
        { city: 'Toronto', timezone: 'America/Toronto' },
        { city: 'Vancouver', timezone: 'America/Vancouver' },
        { city: 'Mexico City', timezone: 'America/Mexico_City' },
        { city: 'São Paulo', timezone: 'America/Sao_Paulo' },
        { city: 'Buenos Aires', timezone: 'America/Argentina/Buenos_Aires' },
        { city: 'London', timezone: 'Europe/London' },
        { city: 'Paris', timezone: 'Europe/Paris' },
        { city: 'Berlin', timezone: 'Europe/Berlin' },
        { city: 'Rome', timezone: 'Europe/Rome' },
        { city: 'Madrid', timezone: 'Europe/Madrid' },
        { city: 'Amsterdam', timezone: 'Europe/Amsterdam' },
        { city: 'Stockholm', timezone: 'Europe/Stockholm' },
        { city: 'Moscow', timezone: 'Europe/Moscow' },
        { city: 'Istanbul', timezone: 'Europe/Istanbul' },
        { city: 'Dubai', timezone: 'Asia/Dubai' },
        { city: 'Mumbai', timezone: 'Asia/Kolkata' },
        { city: 'Delhi', timezone: 'Asia/Kolkata' },
        { city: 'Kolkata', timezone: 'Asia/Kolkata' },
        { city: 'Bangkok', timezone: 'Asia/Bangkok' },
        { city: 'Singapore', timezone: 'Asia/Singapore' },
        { city: 'Hong Kong', timezone: 'Asia/Hong_Kong' },
        { city: 'Shanghai', timezone: 'Asia/Shanghai' },
        { city: 'Beijing', timezone: 'Asia/Shanghai' },
        { city: 'Tokyo', timezone: 'Asia/Tokyo' },
        { city: 'Seoul', timezone: 'Asia/Seoul' },
        { city: 'Taipei', timezone: 'Asia/Taipei' },
        { city: 'Jakarta', timezone: 'Asia/Jakarta' },
        { city: 'Sydney', timezone: 'Australia/Sydney' },
        { city: 'Melbourne', timezone: 'Australia/Melbourne' },
        { city: 'Auckland', timezone: 'Pacific/Auckland' },
        { city: 'Fiji', timezone: 'Pacific/Fiji' },
        { city: 'Cairo', timezone: 'Africa/Cairo' },
        { city: 'Lagos', timezone: 'Africa/Lagos' },
        { city: 'Nairobi', timezone: 'Africa/Nairobi' },
        { city: 'Johannesburg', timezone: 'Africa/Johannesburg' },
        { city: 'Casablanca', timezone: 'Africa/Casablanca' },
    ];

    // ── Time-of-Day Gradients ───────────────
    const TIME_GRADIENTS = [
        { start: 0,  bg: 'radial-gradient(ellipse at 30% 50%, #0a0a2e 0%, #0d0d1a 50%, #000005 100%)' },
        { start: 5,  bg: 'radial-gradient(ellipse at 30% 80%, #1a0a2e 0%, #2d1b4e 30%, #0f0720 100%)' },
        { start: 6,  bg: 'radial-gradient(ellipse at 50% 90%, #ff7e5f 0%, #feb47b 30%, #2d1b4e 100%)' },
        { start: 7,  bg: 'radial-gradient(ellipse at 60% 70%, #f5af19 0%, #f12711 40%, #360033 100%)' },
        { start: 8,  bg: 'radial-gradient(ellipse at 60% 50%, #56CCF2 0%, #2F80ED 50%, #1a0a3e 100%)' },
        { start: 10, bg: 'radial-gradient(ellipse at 50% 40%, #74b9ff 0%, #0984e3 50%, #2d3436 100%)' },
        { start: 12, bg: 'radial-gradient(ellipse at 50% 30%, #81ecec 0%, #00cec9 40%, #0984e3 100%)' },
        { start: 14, bg: 'radial-gradient(ellipse at 50% 40%, #55efc4 0%, #00b894 40%, #2d3436 100%)' },
        { start: 16, bg: 'radial-gradient(ellipse at 40% 60%, #fdcb6e 0%, #e17055 40%, #2d3436 100%)' },
        { start: 18, bg: 'radial-gradient(ellipse at 40% 70%, #e17055 0%, #d63031 30%, #2d1b4e 100%)' },
        { start: 19, bg: 'radial-gradient(ellipse at 30% 80%, #6c5ce7 0%, #2d1b4e 50%, #0a0a1a 100%)' },
        { start: 20, bg: 'radial-gradient(ellipse at 30% 60%, #2d1b6e 0%, #0a0a2e 50%, #000005 100%)' },
        { start: 22, bg: 'radial-gradient(ellipse at 30% 50%, #0a0a2e 0%, #0d0d1a 50%, #000005 100%)' },
    ];

    const TIME_PERIODS = [
        { start: 5,  end: 7,  text: 'Early Morning' },
        { start: 7,  end: 12, text: 'Good Morning' },
        { start: 12, end: 13, text: 'Noon' },
        { start: 13, end: 17, text: 'Good Afternoon' },
        { start: 17, end: 20, text: 'Good Evening' },
        { start: 20, end: 24, text: 'Good Night' },
        { start: 0,  end: 5,  text: 'Late Night' },
    ];

    // ── Init ────────────────────────────────
    function init() {
        buildClockFace();
        createParticles();
        loadWorldClocks();
        buildTimezoneList();
        setupNavigation();
        setupThemeToggle();
        setupStopwatch();
        setupTimer();
        setupTimezoneModal();
        tick();
        setInterval(tick, 1000);
        updateWorldClocks();
        setInterval(updateWorldClocks, 1000);
    }

    // ── Analog Clock Face ───────────────────
    function buildClockFace() {
        const markers = $('#clockMarkers');
        const numbers = $('#clockNumbers');

        for (let i = 0; i < 60; i++) {
            const angle = (i * 6) * Math.PI / 180;
            const isHour = i % 5 === 0;
            const r1 = isHour ? 125 : 130;
            const r2 = 137;
            const x1 = 150 + r1 * Math.sin(angle);
            const y1 = 150 - r1 * Math.cos(angle);
            const x2 = 150 + r2 * Math.sin(angle);
            const y2 = 150 - r2 * Math.cos(angle);

            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x1);
            line.setAttribute('y1', y1);
            line.setAttribute('x2', x2);
            line.setAttribute('y2', y2);
            line.setAttribute('stroke', 'var(--clock-marker)');
            line.setAttribute('stroke-width', isHour ? '2.5' : '1');
            line.setAttribute('stroke-linecap', 'round');
            markers.appendChild(line);
        }

        for (let h = 1; h <= 12; h++) {
            const angle = (h * 30) * Math.PI / 180;
            const r = 110;
            const x = 150 + r * Math.sin(angle);
            const y = 150 - r * Math.cos(angle);

            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', x);
            text.setAttribute('y', y);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('dominant-baseline', 'central');
            text.setAttribute('fill', 'var(--clock-number)');
            text.setAttribute('font-size', '16');
            text.setAttribute('font-family', 'Inter, sans-serif');
            text.setAttribute('font-weight', '500');
            text.textContent = h;
            numbers.appendChild(text);
        }
    }

    // ── Particles ───────────────────────────
    function createParticles() {
        for (let i = 0; i < 30; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            const size = Math.random() * 3 + 1;
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            p.style.left = Math.random() * 100 + '%';
            p.style.animationDuration = (Math.random() * 15 + 10) + 's';
            p.style.animationDelay = (Math.random() * 10) + 's';
            particlesContainer.appendChild(p);
        }
    }

    // ── Main Clock Tick ─────────────────────
    function tick() {
        const now = new Date();
        const h = now.getHours();
        const m = now.getMinutes();
        const s = now.getSeconds();
        const ms = now.getMilliseconds();

        const hourAngle = ((h % 12) + m / 60 + s / 3600) * 30;
        const minAngle = (m + s / 60) * 6;
        const secAngle = (s + ms / 1000) * 6;

        handHour.setAttribute('transform', `rotate(${hourAngle}, 150, 150)`);
        handMinute.setAttribute('transform', `rotate(${minAngle}, 150, 150)`);
        handSecond.setAttribute('transform', `rotate(${secAngle}, 150, 150)`);

        const h12 = h % 12 || 12;
        const timeStr = `${pad(h12)}:${pad(m)}:${pad(s)}`;
        digitalTime.textContent = timeStr;

        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        digitalDate.textContent = now.toLocaleDateString('en-US', options);
        amPmBadge.textContent = h >= 12 ? 'PM' : 'AM';

        const tzAbbr = Intl.DateTimeFormat('en-US', { timeZoneName: 'short' })
            .formatToParts(now)
            .find(p => p.type === 'timeZoneName');
        timezoneBadge.textContent = tzAbbr ? tzAbbr.value : '';

        const startOfYear = new Date(now.getFullYear(), 0, 1);
        const dayOfYear = Math.floor((now - startOfYear) / 86400000) + 1;
        const weekNumber = Math.ceil(dayOfYear / 7);
        weekNumBadge.textContent = `W${weekNumber}`;

        const totalSecondsInDay = h * 3600 + m * 60 + s;
        const pct = ((totalSecondsInDay / 86400) * 100).toFixed(1);
        dayProgress.style.width = pct + '%';
        dayProgressValue.textContent = pct + '%';

        updateBackground(h, m);
        updateTimePeriod(h);
    }

    function pad(n) {
        return n.toString().padStart(2, '0');
    }

    // ── Dynamic Background ──────────────────
    function updateBackground(h, m) {
        const hourFloat = h + m / 60;
        let bg = TIME_GRADIENTS[0].bg;

        for (let i = TIME_GRADIENTS.length - 1; i >= 0; i--) {
            if (hourFloat >= TIME_GRADIENTS[i].start) {
                bg = TIME_GRADIENTS[i].bg;
                break;
            }
        }

        bgGradient.style.background = bg;
    }

    function updateTimePeriod(h) {
        for (const p of TIME_PERIODS) {
            if (p.start <= p.end) {
                if (h >= p.start && h < p.end) {
                    timePeriod.textContent = p.text;
                    return;
                }
            } else {
                if (h >= p.start || h < p.end) {
                    timePeriod.textContent = p.text;
                    return;
                }
            }
        }
    }

    // ── Navigation ──────────────────────────
    function setupNavigation() {
        $$('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                switchSection(section);
            });
        });
    }

    function switchSection(name) {
        currentSection = name;
        $$('.nav-link').forEach(l => l.classList.remove('active'));
        $(`.nav-link[data-section="${name}"]`).classList.add('active');
        $$('.section').forEach(s => s.classList.remove('active'));
        $(`#${name}`).classList.add('active');
    }

    // ── Theme Toggle ────────────────────────
    function setupThemeToggle() {
        const toggle = $('#themeToggle');
        const saved = localStorage.getItem('tb-theme');
        if (saved === 'light') document.body.classList.add('theme-light');

        toggle.addEventListener('click', () => {
            document.body.classList.toggle('theme-light');
            const isLight = document.body.classList.contains('theme-light');
            localStorage.setItem('tb-theme', isLight ? 'light' : 'dark');
        });
    }

    // ── World Clocks ────────────────────────
    function loadWorldClocks() {
        const saved = localStorage.getItem('tb-world-clocks');
        worldClocks = saved ? JSON.parse(saved) : [...DEFAULT_WORLD_CLOCKS];
        renderWorldClocks();
    }

    function saveWorldClocks() {
        localStorage.setItem('tb-world-clocks', JSON.stringify(worldClocks));
    }

    function renderWorldClocks() {
        const grid = $('#worldGrid');
        grid.innerHTML = '';

        worldClocks.forEach((wc, idx) => {
            const card = document.createElement('div');
            card.className = 'world-card';
            card.innerHTML = `
                <button class="world-card-remove" data-idx="${idx}" aria-label="Remove">&times;</button>
                <div class="world-card-city">${wc.city}</div>
                <div class="world-card-zone">${wc.timezone}</div>
                <div class="world-card-time" data-tz="${wc.timezone}">--:--:--</div>
                <div class="world-card-date" data-tz-date="${wc.timezone}"></div>
                <div class="world-card-diff" data-tz-diff="${wc.timezone}"></div>
            `;
            grid.appendChild(card);
        });

        $$('.world-card-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.dataset.idx);
                worldClocks.splice(idx, 1);
                saveWorldClocks();
                renderWorldClocks();
                updateWorldClocks();
            });
        });
    }

    function updateWorldClocks() {
        const now = new Date();
        const localOffset = now.getTimezoneOffset();

        $$('.world-card-time[data-tz]').forEach(el => {
            const tz = el.dataset.tz;
            try {
                const timeStr = now.toLocaleTimeString('en-US', {
                    timeZone: tz,
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true,
                });
                el.textContent = timeStr;
            } catch {
                el.textContent = 'Invalid TZ';
            }
        });

        $$('.world-card-date[data-tz-date]').forEach(el => {
            const tz = el.dataset.tzDate;
            try {
                const dateStr = now.toLocaleDateString('en-US', {
                    timeZone: tz,
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                });
                el.textContent = dateStr;
            } catch {
                el.textContent = '';
            }
        });

        $$('.world-card-diff[data-tz-diff]').forEach(el => {
            const tz = el.dataset.tzDiff;
            try {
                const remote = new Date(now.toLocaleString('en-US', { timeZone: tz }));
                const local = new Date(now.toLocaleString('en-US'));
                const diffMs = remote - local;
                const diffH = Math.round(diffMs / 3600000);
                const sign = diffH >= 0 ? '+' : '';
                el.textContent = `${sign}${diffH}h from local`;
            } catch {
                el.textContent = '';
            }
        });
    }

    // ── Timezone Modal ──────────────────────
    function setupTimezoneModal() {
        const modal = $('#timezoneModal');
        const search = $('#timezoneSearch');

        $('#addTimezone').addEventListener('click', () => {
            modal.classList.add('open');
            search.value = '';
            filterTimezones('');
            setTimeout(() => search.focus(), 100);
        });

        $('#closeModal').addEventListener('click', () => {
            modal.classList.remove('open');
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.remove('open');
        });

        search.addEventListener('input', () => {
            filterTimezones(search.value);
        });
    }

    function buildTimezoneList() {
        filterTimezones('');
    }

    function filterTimezones(query) {
        const list = $('#timezoneList');
        list.innerHTML = '';
        const q = query.toLowerCase();

        const filtered = TIMEZONE_LIST.filter(tz =>
            tz.city.toLowerCase().includes(q) || tz.timezone.toLowerCase().includes(q)
        );

        filtered.forEach(tz => {
            const opt = document.createElement('div');
            opt.className = 'timezone-option';
            opt.innerHTML = `<span class="tz-city">${tz.city}</span><span class="tz-zone">${tz.timezone}</span>`;
            opt.addEventListener('click', () => {
                worldClocks.push({ city: tz.city, timezone: tz.timezone });
                saveWorldClocks();
                renderWorldClocks();
                updateWorldClocks();
                $('#timezoneModal').classList.remove('open');
            });
            list.appendChild(opt);
        });
    }

    // ── Stopwatch ───────────────────────────
    function setupStopwatch() {
        const startBtn = $('#swStart');
        const lapBtn = $('#swLap');
        const resetBtn = $('#swReset');

        startBtn.addEventListener('click', () => {
            if (!swRunning) {
                swRunning = true;
                swStartTime = performance.now() - swElapsed;
                swInterval = setInterval(updateStopwatch, 10);
                startBtn.textContent = 'Stop';
                startBtn.classList.remove('btn-primary');
                startBtn.classList.add('btn-danger');
                lapBtn.disabled = false;
                resetBtn.disabled = false;
            } else {
                swRunning = false;
                swElapsed = performance.now() - swStartTime;
                clearInterval(swInterval);
                startBtn.textContent = 'Resume';
                startBtn.classList.remove('btn-danger');
                startBtn.classList.add('btn-primary');
            }
        });

        lapBtn.addEventListener('click', () => {
            if (!swRunning) return;
            const totalMs = performance.now() - swStartTime;
            const prevTotal = swLaps.length > 0 ? swLaps[swLaps.length - 1].total : 0;
            swLaps.push({ lap: totalMs - prevTotal, total: totalMs });
            renderLaps();
        });

        resetBtn.addEventListener('click', () => {
            swRunning = false;
            swElapsed = 0;
            swStartTime = 0;
            clearInterval(swInterval);
            swLaps = [];
            $('#stopwatchDisplay').innerHTML = '00:00:00<span class="ms">.000</span>';
            startBtn.textContent = 'Start';
            startBtn.classList.remove('btn-danger');
            startBtn.classList.add('btn-primary');
            lapBtn.disabled = true;
            resetBtn.disabled = true;
            $('#lapsHeader').style.display = 'none';
            $('#lapsList').innerHTML = '';
        });
    }

    function updateStopwatch() {
        const elapsed = performance.now() - swStartTime;
        $('#stopwatchDisplay').innerHTML = formatMs(elapsed);
    }

    function formatMs(ms) {
        const totalS = Math.floor(ms / 1000);
        const h = Math.floor(totalS / 3600);
        const m = Math.floor((totalS % 3600) / 60);
        const s = totalS % 60;
        const millis = Math.floor(ms % 1000);
        return `${pad(h)}:${pad(m)}:${pad(s)}<span class="ms">.${millis.toString().padStart(3, '0')}</span>`;
    }

    function formatMsPlain(ms) {
        const totalS = Math.floor(ms / 1000);
        const h = Math.floor(totalS / 3600);
        const m = Math.floor((totalS % 3600) / 60);
        const s = totalS % 60;
        const millis = Math.floor(ms % 1000);
        return `${pad(h)}:${pad(m)}:${pad(s)}.${millis.toString().padStart(3, '0')}`;
    }

    function renderLaps() {
        const header = $('#lapsHeader');
        const list = $('#lapsList');
        header.style.display = 'grid';
        list.innerHTML = '';

        if (swLaps.length < 2) {
            swLaps.forEach((lap, i) => {
                list.insertAdjacentHTML('afterbegin', `
                    <div class="lap-item">
                        <span class="lap-num">${i + 1}</span>
                        <span class="lap-time">${formatMsPlain(lap.lap)}</span>
                        <span>${formatMsPlain(lap.total)}</span>
                    </div>
                `);
            });
            return;
        }

        const lapTimes = swLaps.map(l => l.lap);
        const best = Math.min(...lapTimes);
        const worst = Math.max(...lapTimes);

        swLaps.forEach((lap, i) => {
            let cls = '';
            if (lap.lap === best) cls = 'best';
            else if (lap.lap === worst) cls = 'worst';

            list.insertAdjacentHTML('afterbegin', `
                <div class="lap-item ${cls}">
                    <span class="lap-num">${i + 1}</span>
                    <span class="lap-time">${formatMsPlain(lap.lap)}</span>
                    <span>${formatMsPlain(lap.total)}</span>
                </div>
            `);
        });
    }

    // ── Timer ───────────────────────────────
    function setupTimer() {
        const startBtn = $('#tmStart');
        const resetBtn = $('#tmReset');
        const ring = $('#timerRingFill');
        const circumference = 2 * Math.PI * 120;
        ring.style.strokeDasharray = circumference;
        ring.style.strokeDashoffset = '0';

        $$('.btn-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const totalSec = parseInt(btn.dataset.time);
                const h = Math.floor(totalSec / 3600);
                const m = Math.floor((totalSec % 3600) / 60);
                const s = totalSec % 60;
                $('#timerHours').value = h;
                $('#timerMinutes').value = m;
                $('#timerSeconds').value = s;
            });
        });

        startBtn.addEventListener('click', () => {
            if (!tmRunning && !tmPaused) {
                const h = parseInt($('#timerHours').value) || 0;
                const m = parseInt($('#timerMinutes').value) || 0;
                const s = parseInt($('#timerSeconds').value) || 0;
                tmTotalSeconds = h * 3600 + m * 60 + s;
                if (tmTotalSeconds <= 0) return;

                tmRemaining = tmTotalSeconds;
                tmStartTime = performance.now();
                tmRunning = true;
                tmPaused = false;
                startBtn.textContent = 'Pause';
                resetBtn.disabled = false;
                $('#timerInputs').style.opacity = '0.3';
                $('#timerInputs').style.pointerEvents = 'none';
                tmInterval = setInterval(updateTimer, 50);
            } else if (tmRunning && !tmPaused) {
                tmPaused = true;
                tmRunning = false;
                tmPausedRemaining = tmRemaining - (performance.now() - tmStartTime) / 1000;
                clearInterval(tmInterval);
                startBtn.textContent = 'Resume';
            } else if (tmPaused) {
                tmRemaining = tmPausedRemaining;
                tmStartTime = performance.now();
                tmRunning = true;
                tmPaused = false;
                startBtn.textContent = 'Pause';
                tmInterval = setInterval(updateTimer, 50);
            }
        });

        resetBtn.addEventListener('click', () => {
            tmRunning = false;
            tmPaused = false;
            clearInterval(tmInterval);
            startBtn.textContent = 'Start';
            resetBtn.disabled = true;
            ring.style.strokeDashoffset = '0';
            $('#timerDisplay').textContent = '00:00:00';
            $('#timerDisplay').classList.remove('timer-done');
            $('#timerInputs').style.opacity = '1';
            $('#timerInputs').style.pointerEvents = 'auto';
        });
    }

    function updateTimer() {
        const elapsed = (performance.now() - tmStartTime) / 1000;
        const remaining = Math.max(0, tmRemaining - elapsed);
        const circumference = 2 * Math.PI * 120;
        const fraction = remaining / tmTotalSeconds;
        const offset = circumference * (1 - fraction);

        $('#timerRingFill').style.strokeDashoffset = offset;

        const totalS = Math.ceil(remaining);
        const h = Math.floor(totalS / 3600);
        const m = Math.floor((totalS % 3600) / 60);
        const s = totalS % 60;
        $('#timerDisplay').textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;

        if (remaining <= 0) {
            clearInterval(tmInterval);
            tmRunning = false;
            tmPaused = false;
            $('#timerDisplay').textContent = '00:00:00';
            $('#timerDisplay').classList.add('timer-done');
            $('#tmStart').textContent = 'Start';
            $('#timerRingFill').style.strokeDashoffset = circumference;
            $('#timerInputs').style.opacity = '1';
            $('#timerInputs').style.pointerEvents = 'auto';
            timerAlarm();
        }
    }

    function timerAlarm() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const playBeep = (freq, time) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.frequency.value = freq;
                osc.type = 'sine';
                gain.gain.setValueAtTime(0.3, ctx.currentTime + time);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + time + 0.3);
                osc.start(ctx.currentTime + time);
                osc.stop(ctx.currentTime + time + 0.3);
            };
            playBeep(880, 0);
            playBeep(880, 0.35);
            playBeep(1100, 0.7);
        } catch {
            // Web Audio not available
        }
    }

    // ── Boot ────────────────────────────────
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
