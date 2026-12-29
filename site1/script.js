function sha256hex(str) {
    const bytes = [...new TextEncoder().encode(str)];
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    const K = [], Hh = [];
    for (let c = 2, n = 0; n < 64; c++) {
        let prime = true;
        for (let d = 2; d * d <= c; d++) if (c % d === 0) { prime = false; break; }
        if (prime) { if (n < 8) Hh[n] = (Math.pow(c, 1 / 2) % 1) * 4294967296 | 0; K[n++] = (Math.pow(c, 1 / 3) % 1) * 4294967296 | 0; }
    }
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    const hi = Math.floor(bitLen / 4294967296), lo = bitLen >>> 0;
    for (const v of [hi, lo]) bytes.push(v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255);
    for (let i = 0; i < bytes.length; i += 64) {
        const w = [];
        for (let j = 0; j < 16; j++) w[j] = (bytes[i + j * 4] << 24) | (bytes[i + j * 4 + 1] << 16) | (bytes[i + j * 4 + 2] << 8) | bytes[i + j * 4 + 3];
        for (let j = 16; j < 64; j++) {
            const s0 = rotr(w[j - 15], 7) ^ rotr(w[j - 15], 18) ^ (w[j - 15] >>> 3);
            const s1 = rotr(w[j - 2], 17) ^ rotr(w[j - 2], 19) ^ (w[j - 2] >>> 10);
            w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
        }
        let [a, b, c, d, e, f, g, h] = Hh;
        for (let j = 0; j < 64; j++) {
            const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[j] + w[j]) | 0;
            const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
            h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
        }
        Hh[0] = (Hh[0] + a) | 0; Hh[1] = (Hh[1] + b) | 0; Hh[2] = (Hh[2] + c) | 0; Hh[3] = (Hh[3] + d) | 0;
        Hh[4] = (Hh[4] + e) | 0; Hh[5] = (Hh[5] + f) | 0; Hh[6] = (Hh[6] + g) | 0; Hh[7] = (Hh[7] + h) | 0;
    }
    return Hh.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
const H = (salt, v) => sha256hex('gift|' + salt + '|' + v);
function xorStream(bytes, key) {
    const out = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i += 32) {
        const h = sha256hex(key + '|' + (i / 32));
        for (let j = 0; j < 32 && i + j < bytes.length; j++) out[i + j] = bytes[i + j] ^ parseInt(h.substr(j * 2, 2), 16);
    }
    return out;
}
function sealText(text, key) { return [...xorStream(new TextEncoder().encode(text), key)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
function openText(hex, key) {
    try { return new TextDecoder().decode(xorStream(new Uint8Array(hex.match(/../g).map((x) => parseInt(x, 16))), key)); } catch (e) { return ''; }
}

const PASS_HASH = "80942ac702d6c3a5748c37891e5c686c70fb84c2c34b47884d7079ddc16cc47d";
const DATE_HASH = "789b3e8c95d9f114e74e6ad10ee6c4dca8a5945bfd88cfba1308b6f29feb3db5";
const START_BLOB = "e484221fa5a0ed5199c4"; // дата начала отношений

const $ = (id) => document.getElementById(id);
const passwordInput = $("passwordInput"), openButton = $("openButton"), startContent = $("startContent"), passwordMessage = $("passwordMessage");
const newContent = $("newContent"), dateInput = $("dateInput"), checkDateButton = $("checkDateButton"), dateMessage = $("dateMessage");
const telegramContent = $("telegramContent"), together = $("together");

let passTries = 0, dateTries = 0;
const store = {
    get() { try { return localStorage.getItem("ch1"); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem("ch1", v); } catch (e) {} },
    clear() { try { localStorage.removeItem("ch1"); } catch (e) {} }
};

const MONTHS = [/^янв/, /^фев/, /^мар/, /^апр/, /^ма[йя]/, /^июн/, /^июл/, /^авг/, /^сен/, /^окт/, /^ноя/, /^дек/];
function parseDate(raw) {
    const m = raw.toLowerCase().replace(/ё/g, "е").trim().match(/^(\d{1,2})[\s.,\/\-]*(\d{1,2}(?!\d)|[а-я]+)/);
    if (!m) return null;
    const day = parseInt(m[1], 10);
    const month = /^\d/.test(m[2]) ? parseInt(m[2], 10) : MONTHS.findIndex((r) => r.test(m[2])) + 1;
    if (day < 1 || day > 31 || month < 1 || month > 12) return null;
    return String(day).padStart(2, "0") + "." + String(month).padStart(2, "0");
}
function isCorrectDate(raw) {
    const d = parseDate(raw);
    return !!d && H("date", d) === DATE_HASH;
}

let startDate = null;
const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
function renderTogether() {
    let start = startDate;
    try { start = start || localStorage.getItem("ch1start"); } catch (e) {}
    const m = start && start.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return;
    const now = new Date();
    const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(+m[1], +m[2] - 1, +m[3])) / 864e5);
    together.textContent = days > 0 ? "Кстати, мы вместе уже " + days + " " + plural(days, "день", "дня", "дней") + " ♡" : "Кстати, сегодня наш первый день вместе ♡";
    together.hidden = false;
}

function showScreen2() {
    startContent.style.display = "none";
    newContent.classList.add("fade-in");
}

function showScreen3() {
    startContent.style.display = "none";
    newContent.classList.remove("fade-in", "fade-out");
    newContent.style.display = "none";
    telegramContent.classList.add("show-telegram");
    renderTogether();
}

function checkPassword() {
    const entered = passwordInput.value.trim();
    if (H("pw", entered) === PASS_HASH) {
        store.set("date");
        startDate = openText(START_BLOB, entered);
        try { localStorage.setItem("ch1start", startDate); } catch (e) {}
        passwordInput.blur();
        passwordMessage.textContent = "";
        startContent.classList.add("fade-out");
        setTimeout(() => {
            showScreen2();
            if (!matchMedia("(pointer: coarse)").matches) dateInput.focus({ preventScroll: true });
        }, 1500);
    } else {
        passTries++;
        passwordMessage.textContent = passTries >= 2
            ? "Подсказка: это наш особенный день, четыре цифры 💗"
            : "Не то 🙈 Попробуй ещё раз";
        shakeElement(passwordInput);
        passwordInput.value = "";
    }
}

function checkDate() {
    if (isCorrectDate(dateInput.value)) {
        store.set("done");
        dateInput.blur();
        dateMessage.textContent = "Правильно...";
        dateMessage.className = "date-message correct";
        setTimeout(() => {
            newContent.classList.add("fade-out");
            setTimeout(showScreen3, 1000);
        }, 900);
    } else {
        dateTries++;
        dateMessage.textContent = dateTries >= 3
            ? "Подсказка: это было осенью 🍂"
            : "Кажется, это не тот день... Попробуй вспомнить";
        dateMessage.className = "date-message wrong";
        shakeElement(dateInput);
        dateInput.value = "";
    }
}

openButton.addEventListener("click", checkPassword);
checkDateButton.addEventListener("click", checkDate);

passwordInput.addEventListener("input", () => { passwordInput.value = passwordInput.value.replace(/\D/g, ""); });
document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    if (document.activeElement === passwordInput) openButton.click();
    else if (document.activeElement === dateInput) checkDateButton.click();
});

function shakeElement(element) {
    element.classList.remove("shake");
    void element.offsetWidth;
    element.classList.add("shake");
    element.focus({ preventScroll: true });
}

//(?reset — начать заново)
if (new URLSearchParams(location.search).has("reset")) store.clear();
const saved = store.get();
if (saved === "date") showScreen2();
else if (saved === "done") showScreen3();
