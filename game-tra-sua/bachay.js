let salePrice = localStorage.getItem("ts_salePrice") !== null ? Number(localStorage.getItem("ts_salePrice")) : 30000;
let dayMinutes = localStorage.getItem("ts_dayMinutes") !== null ? Number(localStorage.getItem("ts_dayMinutes")) : 20;
let dayDurationSeconds = dayMinutes * 60;
const MAX_WAIT_SECONDS = 50;
const MAX_SLOTS = 3;
const MAX_ONE_STAR = 5; // Đủ 5 đánh giá 1 sao sẽ bị đuổi việc & làm lại từ đầu

const TEAS = ["Truyền thống", "Matcha", "Khoai môn"];
const TOPPINGS = ["Trân châu", "Thạch dừa", "Pudding"];

function generate1000VietnameseNames() {
    const ho = [
        "Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Huỳnh", "Phan", "Vũ", "Võ", "Đặng",
        "Bùi", "Đỗ", "Hồ", "Ngô", "Dương", "Lý", "Đinh", "Đoàn", "Trương", "Mai"
    ];
    const dem = [
        "Văn", "Thị", "Minh", "Ngọc", "Hoàng", "Gia", "Thanh", "Quốc", "Khánh", "Bảo",
        "Tuấn", "Anh", "Phương", "Thảo", "Đức", "Hải", "Nhật", "Kim", "Thiên", "Xuân"
    ];
    const ten = [
        "Anh", "Bảo", "Châu", "Dũng", "Duy", "Giang", "Hà", "Hải", "Hân", "Hiếu",
        "Huy", "Hương", "Khang", "Khánh", "Kiệt", "Lâm", "Lan", "Linh", "Long", "Mai",
        "Minh", "My", "Nam", "Ngân", "Nghi", "Ngọc", "Nhi", "Nhung", "Phát", "Phong",
        "Phú", "Phúc", "Phương", "Quân", "Quang", "Quốc", "Quỳnh", "Sơn", "Tài", "Tâm",
        "Thảo", "Thịnh", "Thư", "Tiến", "Trang", "Trâm", "Trí", "Trúc", "Tú", "Tuấn",
        "Tùng", "Uyên", "Vân", "Việt", "Vinh", "Vy", "Yến"
    ];

    const nameSet = new Set();
    while (nameSet.size < 1000) {
        const h = ho[Math.floor(Math.random() * ho.length)];
        const d = dem[Math.floor(Math.random() * dem.length)];
        const t = ten[Math.floor(Math.random() * ten.length)];
        if (d !== t) nameSet.add(`${h} ${d} ${t}`);
    }
    return Array.from(nameSet);
}

const CUSTOMER_NAMES = generate1000VietnameseNames();

const COSTS = {
    "Truyền thống": 7000,
    "Matcha": 9000,
    "Khoai môn": 8000,
    "Trân châu": 4000,
    "Thạch dừa": 3000,
    "Pudding": 5000,
    "Ly": 1000
};

let playerName = localStorage.getItem("ts_playerName") || "";
let currentDay = Number(localStorage.getItem("ts_day") || 0);
let cash = localStorage.getItem("ts_cash") !== null ? Number(localStorage.getItem("ts_cash")) : 100000;
let stock = JSON.parse(localStorage.getItem("ts_stock")) || {
    "Truyền thống": 0, "Matcha": 0, "Khoai môn": 0,
    "Trân châu": 0, "Thạch dừa": 0, "Pudding": 0,
    "Ly": 0
};
if (stock["Ly"] === undefined) stock["Ly"] = 0;

let reviews = JSON.parse(localStorage.getItem("ts_reviews")) || [];
let realPlayers = JSON.parse(localStorage.getItem("ts_realPlayers")) || [];
let soundEnabled = localStorage.getItem("ts_sound") !== "false";
let bgmEnabled = localStorage.getItem("ts_bgm") !== "false";
let currentLang = localStorage.getItem("ts_lang") || "vi";

let shopOpen = false;
let dayTimeLeft = dayDurationSeconds;
let dayRevenue = 0;
let dayCOGS = 0;
let daySoldLog = {};
let gameLoop = null;
let trafficLoop = null;

let queue = [];
let playerCup = { tea: "", topping: "" };

let waitingForChange = false;
let currentPaid = 0;
let needChange = 0;
let selectedChange = 0;
let drawerOpen = false;

const profiles = [
    { skin: "#f1c27d", hair: "#1f1916", shirt: "#1e3a8a", pants: "#334155", gender: "male", glasses: true },
    { skin: "#ffdbac", hair: "#3b2314", shirt: "#be123c", pants: "#1e293b", gender: "female", glasses: false },
    { skin: "#e0ac69", hair: "#18181b", shirt: "#0f766e", pants: "#3f3f46", gender: "male", glasses: false },
    { skin: "#f5cba7", hair: "#4a2c18", shirt: "#7e22ce", pants: "#1e293b", gender: "female", glasses: true },
    { skin: "#f1c27d", hair: "#27272a", shirt: "#c2410c", pants: "#1f2937", gender: "male", glasses: false }
];

const trafficItems = [
    { icon: "🚌", lane: "top", size: "38px", speed: 9 },
    { icon: "🚚", lane: "bottom", size: "38px", speed: 10 },
    { icon: "🚗", lane: "top", size: "34px", speed: 7 },
    { icon: "🚕", lane: "bottom", size: "34px", speed: 6.5 },
    { icon: "🛵", lane: "top", size: "28px", speed: 5.5 },
    { icon: "🛵", lane: "bottom", size: "28px", speed: 5 },
    { icon: "🚲", lane: "sidewalk", size: "26px", speed: 11 },
    { icon: "🚶", lane: "sidewalk", size: "26px", speed: 14 },
    { icon: "🚶‍♀️", lane: "sidewalk", size: "26px", speed: 15 }
];

function checkFiredCondition() {
    const oneStarCount = reviews.filter(r => r.stars === 1).length;
    if (oneStarCount >= MAX_ONE_STAR) {
        shopOpen = false;
        clearInterval(gameLoop);
        clearInterval(trafficLoop);
        closeLiveChat();
        closePhone();
        document.getElementById("market-modal").classList.add("hidden");

        playTone(150, 0.5, "sawtooth");
        alert(`💥 BẠN ĐÃ BỊ ĐUỔI VIỆC!\n\nQuán đã nhận đủ ${oneStarCount}/${MAX_ONE_STAR} đánh giá 1 sao do phục vụ chậm hoặc thái độ cọc cằn với khách hàng.\n\nToàn bộ dữ liệu sẽ bị xóa để bạn làm lại từ đầu!`);

        resetAllData();
        document.getElementById("page-game").classList.add("hidden");
        document.getElementById("page-home").classList.remove("hidden");
        return true;
    } else if (oneStarCount >= MAX_ONE_STAR - 2 && oneStarCount > 0) {
        showToast(`⚠️ Cảnh báo: Bạn đã có ${oneStarCount}/${MAX_ONE_STAR} đánh giá 1 sao! Đủ ${MAX_ONE_STAR} sẽ bị đuổi việc!`);
    }
    return false;
}

function isRudeMessage(ownerMsg) {
    const m = ownerMsg.toLowerCase().trim();
    const rudeKeywords = [
        "kệ", "kệ bạn", "mặc kệ", "không quan tâm", "biến", "cút", "đi chỗ khác",
        "đừng mua", "nghỉ bán", "không bán nữa", "lắm lời", "nhiều chuyện", "phiền",
        "rảnh", "tào lao", "xàm", "ngu", "điên", "chửi", "câm", "im", "bực",
        "muốn gì", "sao cũng được", "ừ rồi sao", "rồi sao", "kêu ca", "chảnh",
        "thích thì mua", "không thích thì thôi", "ai mượn", "đồ dở hơi", "mắc gì",
        "cọc", "gắt", "bớt nói", "cút đi", "lượn", "đéo", "dm", "đm", "vl", "cc"
    ];
    const shortRude = ["ừ", "ờ", "uh", "k", "ko", "không", "rồi", "hết", "thôi", "bình thường"];
    if (shortRude.includes(m)) return true;

    return rudeKeywords.some(kw => m.includes(kw));
}

function generateSmartCustomerReply(ownerMsg, stars = 5) {
    const m = ownerMsg.toLowerCase();

    if (isRudeMessage(ownerMsg)) {
        const angryReplies = [
            "Ơ hay! Chủ quán thái độ gì kỳ cục vậy?! Khách hàng góp ý mà trả lời cọc cằn thế à? Tẩy chay quán luôn! 😡",
            "Trời ơi, làm ăn kiểu này ai thèm quay lại nữa! Đã chờ rồi còn ăn nói vô duyên, chấm 1 SAO! 🤬",
            "Nói chuyện mất dạy vừa thôi nhé! Tôi bỏ tiền ra mua chứ có đi xin đâu! Không bao giờ ghé lại! 💢",
            "Thái độ phục vụ quá tệ! Mình sẽ bóc phốt quán này lên mạng cho mọi người né ra! 😠",
            "Cọc cằn kiểu đó thì dẹp tiệm sớm đi nha! Vừa bán dở vừa hỗn láo! 👎"
        ];
        return {
            text: angryReplies[Math.floor(Math.random() * angryReplies.length)],
            angry: true
        };
    }

    if (m.includes("ngon") || m.includes("vừa miệng") || m.includes("hợp khẩu vị")) {
        return {
            text: stars >= 4
                ? "Ngon lắm luôn á chủ quán ơi, vị trà thơm béo vừa miệng cực!"
                : "Vị thì cũng ổn, nếu làm nhanh hơn xíu là 5 sao liền!",
            angry: false
        };
    }
    if (m.includes("giá") || m.includes("đắt") || m.includes("mắc") || m.includes("rẻ") || m.includes("bao nhiêu")) {
        return {
            text: salePrice <= 35000
                ? `Giá ${formatMoney(salePrice)} mình thấy quá ổn áp luôn, hợp túi tiền!`
                : `Giá ${formatMoney(salePrice)} hơi nhỉnh xíu nhưng chất lượng tốt nên vẫn ủng hộ nha!`,
            angry: false
        };
    }
    if (m.includes("xin lỗi") || m.includes("sorry") || m.includes("lỗi") || m.includes("thông cảm") || m.includes("chờ lâu")) {
        return {
            text: "Không sao đâu nè, mình thông cảm mà! Quán đông là vui rồi 😊",
            angry: false
        };
    }
    if (m.includes("quay lại") || m.includes("ghé lại") || m.includes("lần sau") || m.includes("ủng hộ")) {
        return {
            text: "Chắc chắn luôn nha! Mình sẽ rủ thêm bạn bè ghé quán nữa ❤️",
            angry: false
        };
    }
    if (m.includes("giờ") || m.includes("mở cửa") || m.includes("đóng cửa") || m.includes("mấy giờ")) {
        return {
            text: "Cảm ơn quán nhé, khi nào quán mở ca mới mình lại ghé mua liền!",
            angry: false
        };
    }
    if (m.includes("topping") || m.includes("trân châu") || m.includes("thạch") || m.includes("pudding")) {
        return {
            text: "Topping quán làm tươi ngon lắm, dai giòn vừa miệng nha!",
            angry: false
        };
    }
    if (m.includes("ngọt") || m.includes("đá") || m.includes("đường") || m.includes("nhạt")) {
        return {
            text: "Mức đường đá vậy là vừa vặn với mình rồi, cảm ơn quán đã hỏi han nhé!",
            angry: false
        };
    }
    if (m.includes("cảm ơn") || m.includes("cam on") || m.includes("thank") || m.includes("tks")) {
        return {
            text: "Không có chi nè! Chúc Tiệm Trà Sữa Meow buôn may bán đắt nha! 🎉",
            angry: false
        };
    }
    if (m.includes("sao") || m.includes("đánh giá") || m.includes("review")) {
        return {
            text: stars >= 4
                ? "Mình chấm 5 sao luôn vì quán dễ thương và làm nước ngon quá trời!"
                : "Lần sau làm nhanh hơn mình sẽ sửa lại 5 sao liền nha!",
            angry: false
        };
    }
    if (m.includes("?")) {
        return {
            text: "Mình thấy ổn lắm nha quán ơi, cứ giữ phong độ này là khách đông nườm nượp luôn! 😄",
            angry: false
        };
    }
    return {
        text: stars >= 4
            ? "Cảm ơn chủ quán dễ thương đã nhắn tin nhé! Nhất định mình sẽ quay lại ⭐"
            : "Cảm ơn quán đã lắng nghe góp ý nha, chúc quán ngày càng đông khách!",
        angry: false
    };
}

function spawnTraffic() {
    const layer = document.getElementById("traffic-layer");
    if (!layer) return;
    const item = trafficItems[Math.floor(Math.random() * trafficItems.length)];
    const el = document.createElement("div");
    el.textContent = item.icon;
    el.className = "vehicle";
    el.style.fontSize = item.size;

    const goRight = item.lane === "bottom" || (item.lane === "sidewalk" && Math.random() > 0.5);
    if (item.lane === "top") el.style.bottom = "82px";
    else if (item.lane === "bottom") el.style.bottom = "48px";
    else el.style.bottom = "102px";

    el.classList.add(goRight ? "lane-right" : "lane-left");
    el.style.animationDuration = item.speed + "s";
    layer.appendChild(el);
    setTimeout(() => el.remove(), item.speed * 1000 + 200);
}

function startTraffic() {
    clearInterval(trafficLoop);
    spawnTraffic();
    trafficLoop = setInterval(spawnTraffic, 1800);
}

function playTone(freq, duration = 0.12, type = "sine") {
    if (!soundEnabled) return;
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.stop(ctx.currentTime + duration);
    } catch (e) {}
}

function startBGM() {
    if (!bgmEnabled) return;
    const audio = document.getElementById("bg-music");
    if (!audio) return;
    audio.volume = 0.4;
    audio.play().catch(() => {});
}

function stopBGM() {
    const audio = document.getElementById("bg-music");
    if (!audio) return;
    audio.pause();
}

function updateBGMToggleUI() {
    const btn = document.getElementById("bgm-toggle");
    if (!btn) return;
    btn.textContent = bgmEnabled ? "🎵 Đang Bật" : "🔇 Đang Tắt";
    btn.style.background = bgmEnabled ? "#bbf7d0" : "#fecaca";
    btn.style.color = bgmEnabled ? "#166534" : "#991b1b";
}

function toggleBGM() {
    bgmEnabled = !bgmEnabled;
    if (bgmEnabled) startBGM();
    else stopBGM();
    updateBGMToggleUI();
    saveState();
}

function updateRealPlayerLeaderboard() {
    if (!playerName) return;
    const existing = realPlayers.find(p => p.name.toLowerCase() === playerName.toLowerCase());
    if (existing) {
        existing.money = cash;
        existing.day = currentDay;
    } else {
        realPlayers.push({ name: playerName, money: cash, day: currentDay });
    }
    realPlayers.sort((a, b) => b.money - a.money);
}

function saveState() {
    if (playerName) {
        localStorage.setItem("ts_playerName", playerName);
        updateRealPlayerLeaderboard();
    }
    localStorage.setItem("ts_day", currentDay);
    localStorage.setItem("ts_cash", cash);
    localStorage.setItem("ts_stock", JSON.stringify(stock));
    localStorage.setItem("ts_reviews", JSON.stringify(reviews));
    localStorage.setItem("ts_realPlayers", JSON.stringify(realPlayers));
    localStorage.setItem("ts_sound", soundEnabled);
    localStorage.setItem("ts_bgm", bgmEnabled);
    localStorage.setItem("ts_lang", currentLang);
    localStorage.setItem("ts_salePrice", salePrice);
    localStorage.setItem("ts_dayMinutes", dayMinutes);
}

function formatMoney(num) {
    return num.toLocaleString("vi-VN") + "đ";
}

function formatTimeMMSS(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = Math.floor(sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
}

function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2600);
}

function renderLeaderboard() {
    const list = document.getElementById("leaderboard-list");
    list.innerHTML = "";
    if (realPlayers.length === 0) {
        list.innerHTML = `<p style="text-align:center; color:#8c3f57; font-size:13px; padding:18px 8px;">Chưa có người chơi nào đăng nhập.</p>`;
        return;
    }
    const sorted = [...realPlayers].sort((a, b) => b.money - a.money);
    sorted.forEach((p, idx) => {
        const rank = idx + 1;
        const isMe = playerName && p.name.toLowerCase() === playerName.toLowerCase();
        const div = document.createElement("div");
        div.className = "rank-item"
            + (rank === 1 ? " top1" : rank === 2 ? " top2" : rank === 3 ? " top3" : "")
            + (isMe ? " me" : "");
        const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`;
        div.innerHTML = `<span>${medal} ${p.name}${isMe ? " (Bạn)" : ""}</span><span>${formatMoney(p.money)}</span>`;
        list.appendChild(div);
    });
}

function updateHomeStats() {
    document.getElementById("home-player-name").textContent = playerName || "Chưa đăng nhập";
    document.getElementById("home-best-money").textContent = formatMoney(cash);
    document.getElementById("home-day").textContent = `Ngày ${currentDay}`;
    document.getElementById("player-name-input").value = playerName;
    renderLeaderboard();
}

function goToGamePage() {
    const inputName = document.getElementById("player-name-input").value.trim();
    if (!inputName) {
        playTone(220, 0.15, "sawtooth");
        showToast("⚠️ Vui lòng nhập tên chủ quán để đăng nhập!");
        return;
    }
    playerName = inputName;
    saveState();
    playTone(520, 0.15);
    if (bgmEnabled) startBGM();
    document.getElementById("page-home").classList.add("hidden");
    document.getElementById("page-game").classList.remove("hidden");
    startTraffic();
    updateUI();
    openMarketModal(false);
}

function askBackToHome() {
    document.getElementById("confirm-leave-modal").classList.remove("hidden");
}
function cancelLeaveHome() {
    document.getElementById("confirm-leave-modal").classList.add("hidden");
}
function confirmLeaveHome() {
    document.getElementById("confirm-leave-modal").classList.add("hidden");
    shopOpen = false;
    clearInterval(gameLoop);
    clearInterval(trafficLoop);
    closeLiveChat();
    document.getElementById("page-game").classList.add("hidden");
    document.getElementById("page-home").classList.remove("hidden");
    updateHomeStats();
}

function openSettings() { document.getElementById("settings-modal").classList.remove("hidden"); }
function closeSettings() { document.getElementById("settings-modal").classList.add("hidden"); }

function toggleSound() {
    soundEnabled = !soundEnabled;
    document.getElementById("sound-toggle").textContent = soundEnabled ? "🔊 Đang Bật" : "🔇 Đang Tắt";
    saveState();
}

function changeLanguage(lang) {
    currentLang = lang;
    const dict = {
        vi: {
            settings: "Cài đặt", title: "Tiệm Trà Sữa Meow",
            subtitle: "Nhập tên để đăng nhập & ghi danh lên BXH người chơi thật!",
            start_btn: "BẮT ĐẦU", settings_title: "⚙️ Cài Đặt Game", close_btn: "Đóng"
        },
        en: {
            settings: "Settings", title: "Meow Boba Shop",
            subtitle: "Enter your name to log in & join the real player leaderboard!",
            start_btn: "START", settings_title: "⚙️ Game Settings", close_btn: "Close"
        }
    };
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (dict[lang][key]) el.textContent = dict[lang][key];
    });
    saveState();
}

function resetAllData() {
    localStorage.clear();
    playerName = "";
    currentDay = 0;
    cash = 100000;
    salePrice = 30000;
    dayMinutes = 20;
    dayDurationSeconds = 20 * 60;
    reviews = [];
    realPlayers = [];
    queue = [];
    stock = { "Truyền thống": 0, "Matcha": 0, "Khoai môn": 0, "Trân châu": 0, "Thạch dừa": 0, "Pudding": 0, "Ly": 0 };
    updateHomeStats();
    closeSettings();
    showToast("Đã xóa dữ liệu & reset về Ngày 0 với 100.000đ!");
}

function createRealisticPersonSVG(p, mood = "happy") {
    const mouth = mood === "happy"
        ? `<path d="M 52 44 Q 59 50 66 44" stroke="#7c2d12" stroke-width="2" fill="none" stroke-linecap="round"/>`
        : `<path d="M 52 48 Q 59 42 66 48" stroke="#7c2d12" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    const hairBack = p.gender === "female" ? `<path d="M 38 28 Q 34 55 40 72 L 78 72 Q 84 55 80 28 Z" fill="${p.hair}"/>` : "";
    const hairFront = p.gender === "female"
        ? `<path d="M 39 30 Q 48 10 79 28 Q 76 14 59 12 Q 40 14 39 30 Z" fill="${p.hair}"/>`
        : `<path d="M 39 29 Q 45 10 78 24 Q 77 12 59 11 Q 41 12 39 29 Z" fill="${p.hair}"/>`;
    const glasses = p.glasses
        ? `<g stroke="#1e293b" stroke-width="1.6" fill="rgba(255,255,255,0.2)">
             <rect x="46" y="30" width="11" height="7" rx="2"/><rect x="61" y="30" width="11" height="7" rx="2"/>
             <line x1="57" y1="33" x2="61" y2="33"/>
           </g>` : "";
    return `
    <svg class="person-svg" viewBox="0 0 118 175">
        <rect x="38" y="122" width="18" height="53" rx="6" fill="${p.pants}"/>
        <rect x="62" y="122" width="18" height="53" rx="6" fill="${p.pants}"/>
        ${hairBack}
        <path d="M 30 68 L 22 118" stroke="${p.shirt}" stroke-width="14" stroke-linecap="round"/>
        <circle cx="22" cy="121" r="6.5" fill="${p.skin}"/>
        <path d="M 88 68 L 96 118" stroke="${p.shirt}" stroke-width="14" stroke-linecap="round"/>
        <circle cx="96" cy="121" r="6.5" fill="${p.skin}"/>
        <path d="M 28 70 Q 32 58 50 58 L 68 58 Q 86 58 90 70 L 84 128 L 34 128 Z" fill="${p.shirt}"/>
        <path d="M 65 58 Q 86 58 90 70 L 84 128 L 68 128 Z" fill="#000" opacity="0.1"/>
        <path d="M 48 58 Q 59 68 70 58" fill="${p.skin}"/>
        <rect x="52" y="48" width="14" height="14" rx="4" fill="${p.skin}"/>
        <circle cx="38" cy="36" r="4.5" fill="${p.skin}"/><circle cx="80" cy="36" r="4.5" fill="${p.skin}"/>
        <ellipse cx="59" cy="34" rx="20" ry="22" fill="${p.skin}"/>
        ${hairFront}
        <line x1="48" y1="28" x2="55" y2="27" stroke="${p.hair}" stroke-width="2" stroke-linecap="round"/>
        <line x1="63" y1="27" x2="70" y2="28" stroke="${p.hair}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="51.5" cy="33.5" r="2.2" fill="#18181b"/><circle cx="66.5" cy="33.5" r="2.2" fill="#18181b"/>
        ${glasses}
        <path d="M 59 34 L 57.5 40 L 60.5 40" stroke="#9a6b4c" stroke-width="1.3" fill="none"/>
        ${mouth}
    </svg>`;
}

function createCustomer() {
    const availableTeas = TEAS.filter(t => stock[t] > 0);
    const availableToppings = TOPPINGS.filter(tp => stock[tp] > 0);
    if (availableTeas.length === 0 || stock["Ly"] <= 0) return null;

    const chosenTea = availableTeas[Math.floor(Math.random() * availableTeas.length)];

    let chosenTopping = "Không topping";
    if (availableToppings.length > 0 && Math.random() >= 0.3) {
        chosenTopping = availableToppings[Math.floor(Math.random() * availableToppings.length)];
    }

    let maxQty = Math.min(3, stock[chosenTea], stock["Ly"]);
    if (chosenTopping !== "Không topping") {
        maxQty = Math.min(maxQty, stock[chosenTopping]);
    }
    const qty = maxQty >= 2 && Math.random() < 0.45
        ? Math.floor(Math.random() * maxQty) + 1
        : 1;

    const totalBill = salePrice * qty;
    const payOptions = [
        totalBill,
        Math.ceil(totalBill / 50000) * 50000,
        Math.ceil(totalBill / 100000) * 100000
    ];
    const paid = payOptions[Math.floor(Math.random() * payOptions.length)];

    const usedShirts = queue.filter(Boolean).map(c => c.profile.shirt);
    const availableProfiles = profiles.filter(p => !usedShirts.includes(p.shirt));
    const pool = availableProfiles.length > 0 ? availableProfiles : profiles;
    const chosenProfile = pool[Math.floor(Math.random() * pool.length)];

    const directions = ["walk-left", "walk-right", "walk-front"];
    const walkDir = directions[Math.floor(Math.random() * directions.length)];

    return {
        name: CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)],
        tea: chosenTea,
        topping: chosenTopping,
        qty: qty,
        delivered: 0,
        paid: paid,
        waitLeft: MAX_WAIT_SECONDS,
        profile: chosenProfile,
        isWalkingIn: true,
        walkDir: walkDir
    };
}

function renderQueue() {
    const container = document.getElementById("customers-queue");
    container.innerHTML = "";
    for (let idx = 0; idx < MAX_SLOTS; idx++) {
        const slot = document.createElement("div");
        slot.className = "customer-slot";
        const c = queue[idx];
        if (c) {
            const card = document.createElement("div");
            card.className = "customer-card"
                + (idx === 0 ? " active" : "")
                + (c.isWalkingIn ? " " + c.walkDir : "");
            if (c.isWalkingIn) {
                setTimeout(() => { c.isWalkingIn = false; }, 2300);
            }
            const pct = (c.waitLeft / MAX_WAIT_SECONDS) * 100;
            const barColor = pct < 30 ? "#dc2626" : pct < 60 ? "#f59e0b" : "#16a34a";
            const mood = pct < 30 ? "angry" : "happy";
            const baseOrder = c.topping === "Không topping"
                ? `${c.tea} (Không topping)`
                : `${c.tea} + ${c.topping}`;
            const orderText = c.qty > 1
                ? `${baseOrder} <b>x${c.qty}</b> (Đã giao: ${c.delivered}/${c.qty})`
                : baseOrder;
            card.innerHTML = `
                <div class="speech-bubble">
                    <b>${c.name}</b> ${idx === 0 ? "• Đang mua" : "• Đang đợi"}<br>
                    ${orderText}
                    ${idx === 0 ? `<small>Đưa: ${formatMoney(c.paid)}</small>` : ""}
                    <div class="patience-text">Chờ còn: ${Math.max(0, Math.ceil(c.waitLeft))}s</div>
                    <div class="patience-bg">
                        <div class="patience-fill" style="width:${pct}%; background:${barColor}"></div>
                    </div>
                </div>
                ${createRealisticPersonSVG(c.profile, mood)}
            `;
            slot.appendChild(card);
        }
        container.appendChild(slot);
    }
}

function updateUI() {
    document.getElementById("day-display").textContent = `Ngày ${currentDay}`;
    document.getElementById("day-timer").textContent = formatTimeMMSS(dayTimeLeft);
    document.getElementById("cash").textContent = cash.toLocaleString("vi-VN");
    const profit = dayRevenue - dayCOGS;
    const profitEl = document.getElementById("profit");
    profitEl.textContent = (profit >= 0 ? "+" : "") + profit.toLocaleString("vi-VN");
    profitEl.style.color = profit >= 0 ? "#bbf7d0" : "#ffd6e0";
    for (let k in stock) {
        const el = document.getElementById(`stock-${k}`);
        if (el) el.textContent = stock[k];
    }
    document.getElementById("market-cash").textContent = cash.toLocaleString("vi-VN");
}

function toggleShopState() {
    if (shopOpen) {
        shopOpen = false;
        clearInterval(gameLoop);
        closeLiveChat();
        openMarketModal(true);
    } else {
        openMarketModal(false);
    }
}

function openMarketModal(showSummary) {
    const sumEl = document.getElementById("day-summary-area");
    if (showSummary) {
        const profit = dayRevenue - dayCOGS;
        let itemsText = Object.entries(daySoldLog).map(([k, v]) => `${k}: <b>${v}</b> ly`).join(" • ") || "Chưa bán được ly nào";
        sumEl.innerHTML = `
            <b>📊 TỔNG KẾT NGÀY ${currentDay}:</b><br>
            Đã bán: ${itemsText}<br>
            💵 Doanh thu: <b>${formatMoney(dayRevenue)}</b> | 📦 Giá vốn: <b>${formatMoney(dayCOGS)}</b><br>
            📈 Lãi ròng: <b style="color:${profit >= 0 ? '#0f766e' : '#c9184a'}">${formatMoney(profit)}</b>
        `;
    } else {
        sumEl.innerHTML = `<b>📅 Ngày ${currentDay} (Chưa mở bán):</b> Hãy mua ít nhất <b>1 Cốt trà</b> và <b>1 Ly</b> để mở quán (topping có thể mua sau)!`;
    }

    const minInput = document.getElementById("day-minutes-input");
    const priceInput = document.getElementById("sale-price-input");
    const openBtn = document.getElementById("open-shop-btn");
    if (minInput) minInput.value = dayMinutes;
    if (priceInput) priceInput.value = salePrice;
    if (openBtn) openBtn.textContent = `🚀 Mở quán bán hàng (${dayMinutes} phút)`;

    if (minInput) {
        minInput.oninput = () => {
            const val = Math.max(1, Number(minInput.value) || 20);
            if (openBtn) openBtn.textContent = `🚀 Mở quán bán hàng (${val} phút)`;
        };
    }

    const grid = document.getElementById("market-grid");
    grid.innerHTML = "";
    for (let item in COSTS) {
        const div = document.createElement("div");
        div.className = "market-item";
        div.innerHTML = `
            <b>${item === "Ly" ? "🥤 Ly" : item}</b><br>Kho: <b id="m-stock-${item}">${stock[item]}</b><br>
            Giá: ${formatMoney(COSTS[item])}/${item === "Ly" ? "cái" : "phần"}<br>
            <button onclick="buyItem('${item}')">Mua +1</button>
        `;
        grid.appendChild(div);
    }
    document.getElementById("market-modal").classList.remove("hidden");
    updateUI();
}

function buyItem(item) {
    if (cash < COSTS[item]) { showToast("❌ Không đủ tiền mặt để mua!"); return; }
    cash -= COSTS[item];
    stock[item] += 1;
    playTone(660, 0.08);
    document.getElementById(`m-stock-${item}`).textContent = stock[item];
    updateUI();
    saveState();
}

function openShopForNewDay() {
    const hasTea = TEAS.some(t => stock[t] > 0);
    if (!hasTea) {
        playTone(220, 0.2, "sawtooth");
        showToast("⚠️ Cần mua ít nhất 1 Cốt trà mới mở quán được nhé!");
        return;
    }
    if (stock["Ly"] <= 0) {
        playTone(220, 0.2, "sawtooth");
        showToast("⚠️ Cần mua ít nhất 1 Ly để đựng trà sữa mới mở quán được nhé!");
        return;
    }

    const minVal = Number(document.getElementById("day-minutes-input")?.value);
    const priceVal = Number(document.getElementById("sale-price-input")?.value);
    if (minVal >= 1) dayMinutes = Math.min(120, Math.floor(minVal));
    if (priceVal >= 1000) salePrice = Math.floor(priceVal);
    dayDurationSeconds = dayMinutes * 60;

    currentDay++;
    dayTimeLeft = dayDurationSeconds;
    dayRevenue = 0;
    dayCOGS = 0;
    daySoldLog = {};
    shopOpen = true;
    waitingForChange = false;
    closeLiveChat();
    document.getElementById("market-modal").classList.add("hidden");

    const firstCust = createCustomer();
    queue = (Math.random() > 0.25 && firstCust) ? [firstCust] : [];
    resetCup();
    renderQueue();
    updateUI();
    saveState();
    showToast(`🚀 Khai trương Ngày ${currentDay}! Thời gian bán: ${dayMinutes} phút.`);

    clearInterval(gameLoop);
    gameLoop = setInterval(() => {
        if (!shopOpen) return;

        dayTimeLeft--;
        if (dayTimeLeft <= 0) {
            shopOpen = false;
            clearInterval(gameLoop);
            closeLiveChat();
            showToast(`⏰ Hết ${dayMinutes} phút bán hàng! Đóng cửa tổng kết.`);
            openMarketModal(true);
            return;
        }

        for (let i = queue.length - 1; i >= 0; i--) {
            queue[i].waitLeft -= 1;
            if (queue[i].waitLeft <= 0) {
                const leaving = queue[i];
                showToast(`😡 ${leaving.name} chờ quá 50s đã rời quán!`);
                playTone(220, 0.25, "sawtooth");
                if (i === 0) {
                    openLiveChat(leaving, "timeout");
                    waitingForChange = false;
                    if (drawerOpen) toggleDrawer();
                } else {
                    addReview(leaving.name, 1, `Đứng đợi ngoài hàng quá 50s mệt quá nên bỏ đi.`);
                }
                queue.splice(i, 1);
            }
        }

        const elapsed = dayDurationSeconds - dayTimeLeft;
        let spawnChance = 0.04;
        if (elapsed > 180) spawnChance = 0.09;
        if (elapsed > 480) spawnChance = 0.14;

        if (queue.length < MAX_SLOTS && Math.random() < spawnChance) {
            const newCust = createCustomer();
            if (newCust) queue.push(newCust);
        }

        renderQueue();
        updateUI();
    }, 1000);
}

function selectTea(name, color) {
    if (!shopOpen) return;
    if (stock["Ly"] <= 0) { showToast("⚠️ Hết Ly rồi! Đóng cửa mua thêm Ly nhé!"); return; }
    if (stock[name] <= 0) { showToast(`⚠️ Hết ${name}! Đóng cửa để nhập hàng nhé!`); return; }
    playerCup.tea = name;
    playTone(440, 0.08);
    document.getElementById("tea-layer").style.height = "80%";
    document.getElementById("tea-layer").style.backgroundColor = color;
    updateCupStatus();
}

function selectTopping(name, emoji) {
    if (!shopOpen) return;
    if (stock["Ly"] <= 0) { showToast("⚠️ Hết Ly rồi! Đóng cửa mua thêm Ly nhé!"); return; }
    if (stock[name] <= 0) { showToast(`⚠️ Hết ${name}! Đóng cửa để nhập hàng nhé!`); return; }
    playerCup.topping = name;
    playTone(540, 0.08);
    document.getElementById("topping-layer").textContent = emoji + emoji + emoji;
    updateCupStatus();
}

function updateCupStatus() {
    document.getElementById("cup-status").textContent = `${playerCup.tea || "..."} + ${playerCup.topping || "Không topping"}`;
}

function resetCup() {
    playerCup = { tea: "", topping: "" };
    document.getElementById("tea-layer").style.height = "0%";
    document.getElementById("topping-layer").textContent = "";
    document.getElementById("cup-status").textContent = "Ly trống";
}

function serveCup() {
    if (!shopOpen || queue.length === 0) return;
    if (waitingForChange) { showToast("💰 Kéo ngăn kéo thối tiền cho khách trước!"); return; }
    const c = queue[0];
    const orderTopping = c.topping || "Không topping";
    const cupTopping = playerCup.topping || "Không topping";

    if (stock["Ly"] <= 0) {
        showToast("⚠️ Đã hết sạch Ly rồi!");
        return;
    }
    if (!playerCup.tea) {
        showToast("⚠️ Bạn chưa chọn cốt trà kìa!");
        return;
    }
    if (playerCup.tea !== c.tea || cupTopping !== orderTopping) {
        playTone(200, 0.2, "sawtooth");
        showToast("❌ Pha sai đơn rồi! Đổ bỏ làm lại nhé!");
        return;
    }

    stock[playerCup.tea]--;
    stock["Ly"]--;
    let cost = COSTS[playerCup.tea] + COSTS["Ly"];
    if (cupTopping !== "Không topping") {
        stock[cupTopping]--;
        cost += COSTS[cupTopping];
    }
    dayCOGS += cost;

    const comboKey = cupTopping === "Không topping"
        ? `${playerCup.tea} (Không topping)`
        : `${playerCup.tea} + ${cupTopping}`;
    daySoldLog[comboKey] = (daySoldLog[comboKey] || 0) + 1;
    c.delivered++;
    resetCup();

    if (c.delivered < c.qty) {
        playTone(640, 0.1);
        showToast(`✅ Đã giao ${c.delivered}/${c.qty} ly! Pha tiếp ly nữa nhé!`);
        renderQueue();
        updateUI();
        return;
    }

    const totalBill = salePrice * c.qty;
    currentPaid = c.paid;
    needChange = c.paid - totalBill;
    selectedChange = 0;

    if (needChange === 0) {
        completeSale();
        showToast(`✅ Khách đưa đủ ${formatMoney(totalBill)}!`);
    } else {
        waitingForChange = true;
        document.getElementById("paid-amount").textContent = formatMoney(currentPaid);
        document.getElementById("need-change").textContent = formatMoney(needChange);
        document.getElementById("selected-change").textContent = "0đ";
        showToast(`💵 Khách đưa ${formatMoney(currentPaid)} (đơn ${formatMoney(totalBill)})! Thối ${formatMoney(needChange)} nhé!`);
        if (!drawerOpen) toggleDrawer();
    }
    updateUI();
}

function toggleDrawer() {
    drawerOpen = !drawerOpen;
    document.getElementById("drawer-inside").classList.toggle("open", drawerOpen);
    document.getElementById("drawer-label").textContent = drawerOpen
        ? "⬆️ ĐẨY NGĂN KÉO TIỀN VÀO ⬆️"
        : "⬇️ KÉO NGĂN KÉO TIỀN RA (Thối tiền) ⬇️";
}

function addChange(amount) {
    if (!waitingForChange) return;
    selectedChange += amount;
    playTone(720, 0.05);
    document.getElementById("selected-change").textContent = formatMoney(selectedChange);
}

function clearChange() {
    selectedChange = 0;
    document.getElementById("selected-change").textContent = "0đ";
}

function giveChangeToCustomer() {
    if (!waitingForChange) return;
    if (selectedChange === needChange) {
        completeSale();
        showToast("🎉 Thối đúng tiền!");
        if (drawerOpen) toggleDrawer();
    } else {
        playTone(220, 0.15, "sawtooth");
        showToast(`⚠️ Sai rồi! Cần thối đúng ${formatMoney(needChange)}!`);
    }
}

function completeSale() {
    playTone(880, 0.15);
    const served = queue[0];
    const totalBill = served ? salePrice * served.qty : salePrice;
    cash += totalBill;
    dayRevenue += totalBill;
    waitingForChange = false;
    document.getElementById("paid-amount").textContent = "0đ";
    document.getElementById("need-change").textContent = "0đ";
    document.getElementById("selected-change").textContent = "0đ";
    if (served) {
        openLiveChat(served, served.waitLeft >= 25 ? "served_fast" : "served_slow");
    }
    queue.shift();
    renderQueue();
    updateUI();
    saveState();

    const hasTea = TEAS.some(t => stock[t] > 0);
    if (!hasTea || stock["Ly"] <= 0) {
        shopOpen = false;
        clearInterval(gameLoop);
        queue = [];
        renderQueue();
        closeLiveChat();
        showToast(stock["Ly"] <= 0
            ? "📦 Đã hết sạch Ly! Quán tự động đóng cửa để nhập thêm."
            : "📦 Đã bán hết sạch cốt trà! Quán tự động đóng cửa để tổng kết & nhập hàng.");
        setTimeout(() => openMarketModal(true), 600);
    }
}

function addReview(customerName, stars, text) {
    reviews.unshift({
        id: Date.now() + Math.random(),
        name: customerName,
        stars,
        text,
        day: currentDay,
        ownerReply: "",
        customerReply: "",
        customerAngry: false
    });
    if (reviews.length > 50) reviews.pop();
    saveState();
    checkFiredCondition();
}

function openLiveChat(customer, mode = "greeting") {
    const box = document.getElementById("live-chat-box");
    const nameEl = document.getElementById("chat-customer-name");
    const msgEl = document.getElementById("chat-messages");
    const replyEl = document.getElementById("chat-replies");

    nameEl.textContent = `💬 ${customer.name}`;
    msgEl.innerHTML = "";
    replyEl.innerHTML = "";

    const drinkDesc = customer.topping === "Không topping"
        ? `Trà ${customer.tea} (không topping)`
        : `${customer.tea} + ${customer.topping}`;
    const qtyDesc = customer.qty > 1 ? ` x${customer.qty}` : "";

    let customerLine = "";
    let replies = [];
    let starsForReply = 5;

    if (mode === "served_fast") {
        starsForReply = 5;
        customerLine = customer.topping === "Không topping"
            ? `Trà ${customer.tea}${qtyDesc} thơm béo vừa miệng lắm luôn!`
            : `Trà ${customer.tea}${qtyDesc} thơm béo quá, ${customer.topping} cũng ngon nữa!`;
        addReview(customer.name, 5, `Quán làm nhanh, ${drinkDesc}${qtyDesc} rất vừa miệng! Sẽ quay lại.`);
        replies = [
            { text: "Cảm ơn bạn nhiều nha, lần sau ghé tiếp!", reply: "Chắc chắn rồi, mình sẽ giới thiệu bạn bè! ⭐" },
            { text: "Chúc bạn một ngày vui vẻ nhé!", reply: "Cảm ơn chủ quán dễ thương!" }
        ];
    } else if (mode === "served_slow") {
        starsForReply = 3;
        customerLine = `Nước thì cũng tạm ổn nhưng đợi hơi lâu xíu nha quán ơi...`;
        addReview(customer.name, 3, `Nước ổn (${drinkDesc}${qtyDesc}) nhưng chờ hơi lâu.`);
        replies = [
            { text: "Mình xin lỗi nha, quán đang đông quá!", reply: "Ừ không sao, lần sau cố gắng nhanh hơn nhé." },
            { text: "Lần sau ghé mình ưu tiên làm liền!", reply: "Ok nhớ đó nha 😄" }
        ];
    } else if (mode === "timeout") {
        starsForReply = 1;
        customerLine = `Chờ lâu quá trời 50 giây luôn chưa có nước, mình đi quán khác đây!`;
        addReview(customer.name, 1, `Phục vụ quá chậm! Đứng chờ 50s không có nước nên bỏ về.`);
        replies = [
            { text: "Ôi xin lỗi bạn rất nhiều...", reply: "Rút kinh nghiệm nha quán!" }
        ];
    }

    appendChatMsg("customer", customerLine);

    replies.forEach(r => {
        const btn = document.createElement("button");
        btn.className = "reply-btn";
        btn.textContent = "Gợi ý: " + r.text;
        btn.onclick = () => {
            appendChatMsg("owner", r.text);
            replyEl.innerHTML = "";
            setTimeout(() => appendChatMsg("customer", r.reply), 400);
        };
        replyEl.appendChild(btn);
    });

    const inputRow = document.createElement("div");
    inputRow.className = "free-input-row";
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Nhắn tự do cho khách...";
    const sendBtn = document.createElement("button");
    sendBtn.textContent = "Gửi";

    const sendFreeMsg = () => {
        const text = input.value.trim();
        if (!text) return;
        appendChatMsg("owner", text);
        input.value = "";
        setTimeout(() => {
            const res = generateSmartCustomerReply(text, starsForReply);
            appendChatMsg("customer", res.text, res.angry);
            if (res.angry) {
                playTone(170, 0.3, "sawtooth");
                showToast(`🤬 ${customer.name} đã nổi giận vì thái độ của bạn!`);
                const rev = reviews.find(r => r.name === customer.name && r.day === currentDay);
                if (rev) {
                    rev.stars = 1;
                    rev.ownerReply = text;
                    rev.customerReply = res.text;
                    rev.customerAngry = true;
                    saveState();
                    checkFiredCondition();
                } else {
                    addReview(customer.name, 1, `Chủ quán ăn nói cọc cằn, thái độ rất tệ!`);
                }
            }
        }, 450);
    };
    sendBtn.onclick = sendFreeMsg;
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") sendFreeMsg();
    });

    inputRow.appendChild(input);
    inputRow.appendChild(sendBtn);
    replyEl.appendChild(inputRow);

    box.classList.remove("hidden");
}

function appendChatMsg(who, text, isAngry = false) {
    const msgEl = document.getElementById("chat-messages");
    const div = document.createElement("div");
    div.className = `msg ${who}`;
    if (isAngry) {
        div.style.background = "#fee2e2";
        div.style.color = "#991b1b";
        div.style.border = "2px solid #dc2626";
        div.style.fontWeight = "bold";
    }
    div.textContent = text;
    msgEl.appendChild(div);
    msgEl.scrollTop = msgEl.scrollHeight;
}

function closeLiveChat() {
    document.getElementById("live-chat-box").classList.add("hidden");
}

function replyReviewOnPhone(index, text) {
    const clean = text.trim();
    if (!clean) return;
    const rev = reviews[index];
    const res = generateSmartCustomerReply(clean, rev.stars);
    rev.ownerReply = clean;
    rev.customerReply = res.text;
    rev.customerAngry = res.angry;

    if (res.angry) {
        rev.stars = 1;
        playTone(170, 0.3, "sawtooth");
        showToast(`🤬 ${rev.name} cực kỳ phẫn nộ và hạ đánh giá xuống 1 sao!`);
        saveState();
        if (checkFiredCondition()) return;
    } else {
        playTone(620, 0.08);
        saveState();
    }

    openPhone();
}

function openPhone() {
    const list = document.getElementById("phone-reviews-list");
    const sum = document.getElementById("phone-rating-summary");
    if (reviews.length === 0) {
        sum.textContent = "⭐ Chưa có đánh giá nào";
        list.innerHTML = `<p style="text-align:center; color:#8c3f57; margin-top:30px;">Bán hàng xong sẽ có khách để lại đánh giá tại đây!</p>`;
    } else {
        const avg = (reviews.reduce((a, b) => a + b.stars, 0) / reviews.length).toFixed(1);
        const oneStarCount = reviews.filter(r => r.stars === 1).length;
        sum.textContent = `⭐ ${avg} / 5.0 (${reviews.length} đánh giá • 1⭐: ${oneStarCount}/${MAX_ONE_STAR})`;
        list.innerHTML = "";
        reviews.forEach((r, idx) => {
            const div = document.createElement("div");
            div.className = "review-card " + (r.stars >= 4 ? "good" : "bad");

            const suggestions = r.stars >= 4
                ? ["Cảm ơn bạn nhiều nha! ❤️", "Bạn thấy nước có ngon không?"]
                : ["Thành thật xin lỗi bạn nha!", "Lần sau ghé lại ủng hộ quán nhé!"];

            const angryStyle = r.customerAngry
                ? 'style="background:#fee2e2; color:#991b1b; border-left:3px solid #dc2626; font-weight:bold;"'
                : "";

            const replySection = r.ownerReply
                ? `
                    <div class="owner-reply-box"><b>🐾 Chủ quán:</b> ${r.ownerReply}</div>
                    ${r.customerReply ? `<div class="customer-followup-box" ${angryStyle}><b>${r.customerAngry ? "🤬" : "💬"} ${r.name}:</b> ${r.customerReply}</div>` : ""}
                  `
                : `
                    <div class="quick-reply-chips">
                        ${suggestions.map(s => `<button class="chip-btn" data-idx="${idx}" data-text="${s}">${s}</button>`).join("")}
                    </div>
                    <div class="free-input-row">
                        <input type="text" id="phone-reply-input-${idx}" placeholder="Nhắn hỏi/trả lời tự do...">
                        <button onclick="replyReviewOnPhone(${idx}, document.getElementById('phone-reply-input-${idx}').value)">Gửi</button>
                    </div>
                  `;

            div.innerHTML = `
                <div class="rev-top">
                    <span>${r.name} (Ngày ${r.day})</span>
                    <span class="stars">${"⭐".repeat(r.stars)}</span>
                </div>
                <p>${r.text}</p>
                ${replySection}
            `;
            list.appendChild(div);

            const inp = div.querySelector(`#phone-reply-input-${idx}`);
            if (inp) {
                inp.addEventListener("keydown", (e) => {
                    if (e.key === "Enter") replyReviewOnPhone(idx, inp.value);
                });
            }
        });

        list.querySelectorAll(".chip-btn").forEach(btn => {
            btn.onclick = () => {
                replyReviewOnPhone(Number(btn.dataset.idx), btn.dataset.text);
            };
        });
    }
    document.getElementById("phone-modal").classList.remove("hidden");
}

function closePhone() {
    document.getElementById("phone-modal").classList.add("hidden");
}

function unlockAudioOnFirstInteraction() {
    if (bgmEnabled) startBGM();
    document.removeEventListener("click", unlockAudioOnFirstInteraction);
    document.removeEventListener("keydown", unlockAudioOnFirstInteraction);
}
document.addEventListener("click", unlockAudioOnFirstInteraction);
document.addEventListener("keydown", unlockAudioOnFirstInteraction);

document.getElementById("sound-toggle").textContent = soundEnabled ? "🔊 Đang Bật" : "🔇 Đang Tắt";
updateBGMToggleUI();
document.getElementById("lang-select").value = currentLang;
changeLanguage(currentLang);
updateHomeStats();