/* ================= KẾT NỐI FIREBASE ================= */
const firebaseConfig = {
    apiKey: "AIzaSyBeNJ_Ot_-pGM8y6goms67asgJsrDzbnmk",
    authDomain: "tiem-tra-sua-meow.firebaseapp.com",
    projectId: "tiem-tra-sua-meow",
    storageBucket: "tiem-tra-sua-meow.firebasestorage.app",
    messagingSenderId: "341196279160",
    appId: "1:341196279160:web:09c1530f1213eb69e40c8d",
    measurementId: "G-2TDFZ2X7D9"
};

let auth = null;
let db = null;
let currentUserUid = null;
const FIREBASE_READY =
    typeof firebase !== 'undefined' &&
    firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.includes('DAN_CUA_BAN');

if (FIREBASE_READY) {
    try {
        firebase.initializeApp(firebaseConfig);
        auth = firebase.auth();
        db = firebase.firestore();
    } catch (e) {
        console.warn('Khởi tạo Firebase chưa hoàn tất:', e);
    }
}

/* ================= MỞ RỘNG 1.225+ TÊN KHÁCH HÀNG ================= */
const CUSTOMER_MIDDLE_NAMES = [
    'Minh', 'Gia', 'Bảo', 'Hoàng', 'Khánh', 'Tuấn', 'Ngọc', 'Đức', 'Phương', 'Việt',
    'Anh', 'Thanh', 'Thùy', 'Hải', 'Quốc', 'Trung', 'Thu', 'Hồng', 'Kim', 'Mỹ',
    'Thảo', 'Xuân', 'Hữu', 'Chí', 'Công', 'Nhật', 'Tâm', 'Phúc', 'Duy', 'Thiên',
    'Văn', 'Thị', 'Quang', 'Đình', 'Tiến'
];

const CUSTOMER_FIRST_NAMES = [
    'Anh', 'Thư', 'Huy', 'Trâm', 'Nam', 'Vy', 'Kiệt', 'Hân', 'Nhi', 'Linh',
    'Trang', 'Quân', 'Long', 'Dũng', 'Hương', 'Lan', 'Mai', 'Cúc', 'Trúc', 'Tú',
    'Tài', 'Lộc', 'Phát', 'Đạt', 'Khoa', 'Khôi', 'Ngân', 'Yến', 'Châu', 'Bình',
    'An', 'Khang', 'Thịnh', 'Vũ', 'Sơn'
];

const CUSTOMER_NAMES = [];
for (const mid of CUSTOMER_MIDDLE_NAMES) {
    for (const first of CUSTOMER_FIRST_NAMES) {
        if (mid !== first) {
            CUSTOMER_NAMES.push(`${mid} ${first}`);
        }
    }
}

/* ================= TRÒ CHƠI TIỆM TRÀ SỮA MEOW ================= */
const SHIRT_COLORS = ['#fb7185', '#60a5fa', '#34d399', '#fbbf24', '#a78bfa', '#f97316'];
const HAIR_COLORS = ['#1f2937', '#3f2718', '#5c3d1e', '#111827'];
const BILL_VALUES = [500000, 100000, 50000, 20000, 10000, 5000];

const BAD_WORDS = [
    'đm', 'dm', 'đmm', 'dmm', 'đéo', 'deo', 'địt', 'dit', 'lồn', 'lon', 'cặc', 'cac',
    'buồi', 'buoi', 'vcl', 'vl', 'vkl', 'clm', 'cc', 'óc chó', 'oc cho', 'ngu',
    'chó đẻ', 'mẹ mày', 'bố mày', 'mất dạy', 'rác rưởi', 'cút', 'biến đi', 'đĩ', 'di',
    'cave', 'chịch', 'chich', 'đụ', 'du ma', 'đụ má', 'đù má', 'nứng', 'dâm', 'khốn nạn',
    'thằng chó', 'con chó', 'đồ điên', 'fuck', 'shit', 'bitch', 'dick', 'pussy'
];

const NICE_WORDS = [
    'cảm ơn', 'cam on', 'thank', 'xin lỗi', 'xin loi', 'sorry', 'dạ', 'vâng',
    'chào', 'bạn', 'anh', 'chị', 'em', 'ngon', 'vui', 'chúc', 'tuyệt', 'quý', 'yêu', 'mời', 'gửi'
];

const RUDE_MILD_WORDS = [
    'kệ', 'chán', 'lâu', 'bực', 'phiền', 'thôi', 'xấu', 'dở', 'tệ', 'không thích', 'chẳng'
];

const NATURAL_REPLIES = {
    angry: [
        'Ủa buôn bán kiểu gì mà nói năng mất lịch sự vậy trời? Quá thất vọng, tui đi quán khác!',
        'Trời đất ơi, chủ quán ăn nói vô văn hóa thế này ai mà dám uống nữa! Cho 1 sao luôn!',
        'Nói chuyện kiểu chợ búa vậy mà cũng mở quán à? Bye nha, không bao giờ quay lại!',
        'Quá sốc! Lần đầu tiên đi mua trà sữa bị chủ quán chửi. Đánh giá 1 sao cho mọi người né!',
        'Thôi dẹp đi, tôi đi quán khác mua chứ không rước bực vào người đâu!'
    ],
    sad: [
        'Haiz... nghe bạn nói mà tụt cả mood luôn á. Thôi lần sau mình ghé quán khác vậy.',
        'Ừm, mình cũng hơi buồn vì cách trả lời hơi lạnh lùng của quán...',
        'Thôi không sao đâu, chắc quán đang mệt... nhưng nghe cũng hơi hụt hẫng thiệt.'
    ],
    happy: [
        'Dễ thương xỉu luôn á! Nghe chủ quán nói vậy là thấy muốn ủng hộ dài dài rồi!',
        'Trời ơi dễ mến ghê! Cảm ơn bạn nhiều nha, trà sữa ngon mà chủ còn thân thiện nữa!',
        'Haha nghe vui ghê, lần sau mình rủ cả hội bạn ra quán tre này ngồi uống tiếp!',
        'Tuyệt vời ông mặt trời luôn! Chúc quán ngày càng đông khách nha!'
    ],
    normal: [
        'À ừm, mình cũng đang đợi ly trà sữa nè, trời hôm nay hơi nóng ghê.',
        'Quán tre này nhìn thoáng mát quá ha, ngồi hóng gió ngoài đường thích thật.',
        'Ừa, pha giúp mình ngon ngon xíu nha, đang khát quá trời.',
        'Haha nghe cũng hợp lý đó, cứ làm đúng món mình gọi là ok liền!',
        'Lát nữa có đi ngang mình ghé mua thêm cho nhỏ bạn ở nhà.'
    ]
};

function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function analyzeNaturalSentiment(text) {
    const clean = (text || '').toLowerCase().trim();
    if (!clean) return 'normal';
    for (const w of BAD_WORDS) {
        if (clean.includes(w)) return 'angry';
    }
    for (const w of RUDE_MILD_WORDS) {
        if (clean.includes(w)) return 'sad';
    }
    for (const w of NICE_WORDS) {
        if (clean.includes(w)) return 'happy';
    }
    return Math.random() < 0.35 ? 'happy' : 'normal';
}

/* ================= TRẠNG THÁI GAME ================= */
const DEFAULT_PRICES = {
    'Truyền thống': { buy: 10000, pack: 5, label: 'Cốt Trà Truyền Thống', icon: '🥤' },
    'Matcha':       { buy: 12000, pack: 5, label: 'Cốt Trà Matcha',       icon: '🍵' },
    'Khoai môn':    { buy: 12000, pack: 5, label: 'Cốt Trà Khoai Môn',    icon: '🍠' },
    'Trân châu':    { buy: 5000,  pack: 6, label: 'Trân Châu Đen',        icon: '⚫' },
    'Thạch dừa':    { buy: 5000,  pack: 6, label: 'Thạch Dừa',            icon: '⬜' },
    'Pudding':      { buy: 7000,  pack: 6, label: 'Pudding Trứng',        icon: '🍮' },
    'Ly':           { buy: 5000,  pack: 10, label: 'Ly + Nắp + Ống hút',  icon: '🥛' }
};

let state = {
    playerName: 'Chủ quán',
    authProvider: 'Khách',
    cash: 100000,
    day: 0,
    profitToday: 0,
    salePrice: 30000,
    dayMinutes: 20,
    shopOpen: false,
    soundOn: true,
    bgmOn: true,
    stock: {
        'Truyền thống': 0, 'Matcha': 0, 'Khoai môn': 0,
        'Trân châu': 0, 'Thạch dừa': 0, 'Pudding': 0, 'Ly': 0
    },
    reviews: [],
    badCount: 0,
    leaderboard: []
};

let currentCup = { tea: null, color: null, topping: null, toppingIcon: null };
let customers = [];
let activeCustomerIndex = 0;
let pendingPayment = { paid: 0, needChange: 0, selected: 0, active: false };
let dayTimerInterval = null;
let trafficInterval = null;
let pedInterval = null;
let planeInterval = null;
let patienceInterval = null;
let timeLeftSec = 1200;
let activeChatCustomer = null;
let activePickerProvider = null;

function formatMoney(n) {
    return (n || 0).toLocaleString('vi-VN');
}

function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

/* ================= QUẢN LÝ TÀI KHOẢN & KHÓA (BAN) VĨNH VIỄN ================= */
function getAccountStorageKey(provider, name) {
    const cleanName = (name || '').trim().toLowerCase().replace(/\s+/g, '_');
    return `meow_account_${provider}_${cleanName}`;
}

function getFreshState(name, provider) {
    return {
        playerName: name || 'Chủ quán',
        authProvider: provider || 'Khách',
        cash: 100000,
        day: 0,
        profitToday: 0,
        salePrice: 30000,
        dayMinutes: 20,
        shopOpen: false,
        soundOn: state ? state.soundOn : true,
        bgmOn: state ? state.bgmOn : true,
        stock: {
            'Truyền thống': 0, 'Matcha': 0, 'Khoai môn': 0,
            'Trân châu': 0, 'Thạch dừa': 0, 'Pudding': 0, 'Ly': 0
        },
        reviews: [],
        badCount: 0,
        leaderboard: []
    };
}

function getBanList() {
    try {
        return JSON.parse(localStorage.getItem('meow_banned_accounts') || '[]');
    } catch (e) {
        return [];
    }
}

function isAccountBanned(provider, name) {
    const key = getAccountStorageKey(provider, name);
    return getBanList().includes(key);
}

function banAccountPermanently(provider, name) {
    const key = getAccountStorageKey(provider, name);
    const list = getBanList();
    if (!list.includes(key)) {
        list.push(key);
        localStorage.setItem('meow_banned_accounts', JSON.stringify(list));
    }
    localStorage.removeItem(key);
    localStorage.removeItem('meow_shop_v5');
}

function saveData() {
    try {
        localStorage.setItem('meow_shop_v5', JSON.stringify(state));
        if (state.authProvider === 'Google' || state.authProvider === 'Facebook') {
            const key = getAccountStorageKey(state.authProvider, state.playerName);
            localStorage.setItem(key, JSON.stringify(state));
        }
    } catch (e) {}
}

function loadData() {
    try {
        const raw = localStorage.getItem('meow_shop_v5');
        if (raw) {
            const parsed = JSON.parse(raw);
            state = Object.assign(state, parsed);
        }
    } catch (e) {}
}

/* ================= CHỌN TÀI KHOẢN GOOGLE / FACEBOOK ĐÃ CÓ ================= */
function getSavedAccountsByProvider(provider) {
    const prefix = `meow_account_${provider}_`;
    const result = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefix)) {
            try {
                const data = JSON.parse(localStorage.getItem(key));
                if (data && data.playerName) {
                    result.push({
                        key,
                        name: data.playerName,
                        day: data.day || 0,
                        cash: data.cash || 0,
                        banned: isAccountBanned(provider, data.playerName)
                    });
                }
            } catch (e) {}
        }
    }
    return result;
}

function openAccountPicker(provider) {
    activePickerProvider = provider;
    const modal = document.getElementById('account-picker-modal');
    const title = document.getElementById('picker-title');
    const listEl = document.getElementById('picker-list');
    if (!modal || !title || !listEl) return;

    title.textContent = provider === 'Google'
        ? '🔵 Chọn tài khoản Google đã có'
        : '🔷 Chọn tài khoản Facebook đã có';

    const accounts = getSavedAccountsByProvider(provider);
    if (accounts.length === 0) {
        listEl.innerHTML = `<div style="color:#64748b;padding:14px;font-size:13px;">Chưa có tài khoản ${provider} nào được lưu trên máy này.<br>Bấm <b>➕ Tài khoản mới</b> để đăng nhập!</div>`;
    } else {
        listEl.innerHTML = accounts.map(acc => `
            <div class="picker-item ${acc.banned ? 'banned' : ''}" onclick="selectSavedAccount('${provider}', '${acc.name.replace(/'/g, "\\'")}')">
                <div>
                    <b>${acc.name}</b> ${acc.banned ? '<span style="color:#b91c1c;font-size:11px;">(ĐÃ BỊ BAN)</span>' : ''}
                    <small>Ngày ${acc.day} • ${formatMoney(acc.cash)}đ</small>
                </div>
                <span style="font-weight:bold;color:#15803d;">${acc.banned ? '⛔' : 'Chọn →'}</span>
            </div>
        `).join('');
    }
    modal.classList.remove('hidden');
}

function closeAccountPicker() {
    const modal = document.getElementById('account-picker-modal');
    if (modal) modal.classList.add('hidden');
}

function selectSavedAccount(provider, name) {
    if (isAccountBanned(provider, name)) {
        alert(`⛔ Tài khoản ${provider} "${name}" đã bị KHÓA VĨNH VIỄN do chửi khách hàng quá 5 lần!`);
        showToast('⛔ Tài khoản này đã bị ban vĩnh viễn!');
        return;
    }
    const key = getAccountStorageKey(provider, name);
    const saved = localStorage.getItem(key);
    if (saved) {
        state = Object.assign(getFreshState(name, provider), JSON.parse(saved));
    } else {
        state = getFreshState(name, provider);
    }
    const inp = document.getElementById('player-name-input');
    if (inp) inp.value = state.playerName;
    saveData();
    updateHomeUI();
    closeAccountPicker();
    showToast(`🛡️ Đã đăng nhập ${provider}: ${state.playerName} (Ngày ${state.day})`);
}

/* Pop-up nhập tên tài khoản Facebook màu kem/nâu đồng bộ */
function openFbCustomLogin(onSuccess) {
    const modal = document.getElementById('fbCustomModal');
    const input = document.getElementById('fbCustomNameInput');
    const confirmBtn = document.getElementById('fbCustomConfirmBtn');
    const cancelBtn = document.getElementById('fbCustomCancelBtn');
    if (!modal || !input || !confirmBtn || !cancelBtn) return;

    input.value = '';
    input.style.borderColor = '#c89d7c';
    modal.style.display = 'flex';
    setTimeout(() => input.focus(), 50);

    const close = () => {
        modal.style.display = 'none';
    };

    const submit = () => {
        const name = input.value.trim();
        if (!name) {
            input.style.borderColor = '#e53935';
            input.placeholder = 'Bạn chưa nhập tên nè!';
            return;
        }
        close();
        if (typeof onSuccess === 'function') onSuccess(name);
    };

    confirmBtn.onclick = submit;
    cancelBtn.onclick = close;
    input.onkeydown = (e) => {
        if (e.key === 'Enter') submit();
        if (e.key === 'Escape') close();
    };
}

async function addNewAccountFromPicker() {
    const provider = activePickerProvider;
    closeAccountPicker();
    if (!provider) return;

    if (auth && db && provider === 'Google') {
        try {
            const googleProvider = new firebase.auth.GoogleAuthProvider();
            googleProvider.setCustomParameters({ prompt: 'select_account' });
            const res = await auth.signInWithPopup(googleProvider);
            currentUserUid = res.user.uid;
            const name = res.user.displayName || 'Chủ quán GG';
            if (isAccountBanned('Google', name)) {
                alert(`⛔ Tài khoản Google "${name}" đã bị KHÓA VĨNH VIỄN do chửi khách quá 5 lần!`);
                return;
            }
            const saved = localStorage.getItem(getAccountStorageKey('Google', name));
            state = saved
                ? Object.assign(getFreshState(name, 'Google'), JSON.parse(saved))
                : getFreshState(name, 'Google');
            const inp = document.getElementById('player-name-input');
            if (inp) inp.value = state.playerName;
            saveData();
            await syncScoreToServer();
            await updateHomeUI();
            showToast(`🛡️ Đã đăng nhập & bảo vệ tài khoản Google: ${state.playerName}`);
            return;
        } catch (err) {
            showToast('❌ Lỗi đăng nhập Google: ' + err.message);
            return;
        }
    }

    // Thay hộp thoại prompt() đen bằng pop-up màu kem/nâu đồng bộ
    openFbCustomLogin((name) => {
        selectSavedAccount(provider, name);
    });
}

async function loginAs(provider) {
    if (provider === 'Google' || provider === 'Facebook') {
        openAccountPicker(provider);
        return;
    }

    const inp = document.getElementById('player-name-input');
    const typed = (inp ? inp.value.trim() : '');
    const newName = typed || ('Khách_' + Math.floor(100 + Math.random() * 900));

    if (isAccountBanned('Khách', newName)) {
        alert(`⛔ Tài khoản Khách "${newName}" đã bị KHÓA VĨNH VIỄN do chửi khách hàng quá 5 lần!`);
        showToast('⛔ Tài khoản này đã bị ban vĩnh viễn!');
        return;
    }
    if (state.authProvider === 'Khách' && state.playerName && state.playerName !== newName && state.day > 0) {
        const ok = confirm(`⚠️ Cảnh báo: Đổi từ tài khoản Khách "${state.playerName}" sang "${newName}" sẽ MẤT VĨNH VIỄN dữ liệu cũ và bắt đầu lại từ Ngày 0 (điện thoại trống bình luận). Tiếp tục?`);
        if (!ok) return;
    }
    state = getFreshState(newName, 'Khách');
    if (inp) inp.value = state.playerName;
    saveData();
    updateHomeUI();
    showToast(`👤 Tài khoản Khách mới: ${state.playerName} (Ngày 0 • 0 bình luận)`);
}

async function syncScoreToServer() {
    if (!db || !currentUserUid) return;
    try {
        await db.collection('leaderboard').doc(currentUserUid).set({
            name: state.playerName || 'Chủ quán',
            provider: state.authProvider || 'Khách',
            day: state.day || 0,
            money: state.cash || 0,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
    } catch (e) {
        console.error('Lỗi lưu điểm Firestore:', e);
    }
}

/* ================= BẢNG XẾP HẠNG (KHÔNG DỮ LIỆU MẪU) ================= */
function renderLeaderboardList(list) {
    const lb = document.getElementById('leaderboard-list');
    if (!lb) return;
    lb.innerHTML = list.map((item, idx) => {
        const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
        const cls = idx === 0 ? 'top1' : idx === 1 ? 'top2' : idx === 2 ? 'top3' : '';
        const meCls = item.me ? 'me' : '';
        const pCls = item.provider === 'Google' ? 'gg' : item.provider === 'Facebook' ? 'fb' : 'guest';
        const pText = item.provider === 'Google' ? 'GG' : item.provider === 'Facebook' ? 'FB' : 'Khách';
        return `
            <div class="rank-item ${cls} ${meCls}">
                <div class="rank-left">
                    <span><b>${medal}</b></span>
                    <div>
                        <div><b>${item.name}</b> <span class="rank-badge ${pCls}">${pText}</span></div>
                        <small style="color:#64748b;">Ngày ${item.day || 0}</small>
                    </div>
                </div>
                <div class="rank-money">${formatMoney(item.money || 0)}đ</div>
            </div>
        `;
    }).join('');
}

async function updateHomeUI() {
    const provider = state.authProvider || 'Khách';
    const pNameEl = document.getElementById('home-player-name');
    if (pNameEl) pNameEl.textContent = `${state.playerName || 'Chưa đăng nhập'} (${provider})`;
    const pMoneyEl = document.getElementById('home-best-money');
    if (pMoneyEl) pMoneyEl.textContent = formatMoney(state.cash) + 'đ';
    const pDayEl = document.getElementById('home-day');
    if (pDayEl) pDayEl.textContent = 'Ngày ' + state.day;

    const statusEl = document.getElementById('auth-status');
    if (statusEl) {
        statusEl.textContent = state.playerName
            ? `✅ Đang đăng nhập: ${state.playerName} (${provider})`
            : 'Chưa đăng nhập';
    }

    const lb = document.getElementById('leaderboard-list');

    if (db) {
        try {
            const snap = await db.collection('leaderboard').orderBy('money', 'desc').limit(10).get();
            if (!snap.empty) {
                const onlineList = snap.docs.map(doc => {
                    const d = doc.data();
                    return {
                        name: d.name || 'Chủ quán',
                        provider: d.provider || 'Khách',
                        day: d.day || 0,
                        money: d.money || 0,
                        me: doc.id === currentUserUid
                    };
                });
                renderLeaderboardList(onlineList);
                return;
            }
            if (lb) {
                lb.innerHTML = '<div style="text-align:center;color:#64748b;padding:18px;font-size:13px;">Chưa có ai trên BXH. Hãy bắt đầu bán hàng để ghi tên nhé!</div>';
            }
            return;
        } catch (e) {
            console.warn('Chuyển sang BXH local:', e);
        }
    }

    if (state.day === 0 && state.cash === 100000) {
        if (lb) {
            lb.innerHTML = '<div style="text-align:center;color:#64748b;padding:18px;font-size:13px;">Chưa có ai trên BXH. Hãy bắt đầu bán hàng để ghi tên nhé!</div>';
        }
        return;
    }

    const list = [{
        name: state.playerName || 'Chủ quán',
        provider: provider,
        day: state.day,
        money: state.cash,
        me: true
    }];
    renderLeaderboardList(list);
}

function goToGamePage() {
    const inp = document.getElementById('player-name-input');
    const inputName = inp ? inp.value.trim() : '';

    if (isAccountBanned(state.authProvider || 'Khách', state.playerName)) {
        alert(`⛔ Tài khoản "${state.playerName}" đã bị KHÓA VĨNH VIỄN do chửi khách hàng quá 5 lần!`);
        return;
    }

    if (inputName && inputName !== state.playerName) {
        if (state.authProvider === 'Google' || state.authProvider === 'Facebook') {
            showToast(`🛡️ Tài khoản ${state.authProvider} đang được bảo vệ! Để đổi tài khoản, hãy bấm nút đăng nhập bên dưới.`);
            if (inp) inp.value = state.playerName;
        } else {
            if (isAccountBanned('Khách', inputName)) {
                alert(`⛔ Tài khoản Khách "${inputName}" đã bị KHÓA VĨNH VIỄN do chửi khách hàng quá 5 lần!`);
                if (inp) inp.value = state.playerName;
                return;
            }
            const ok = confirm(`⚠️ Bạn vừa đổi tên Khách từ "${state.playerName}" sang "${inputName}".\nDữ liệu cũ sẽ MẤT VĨNH VIỄN và bắt đầu lại từ Ngày 0 (điện thoại trống bình luận). Tiếp tục?`);
            if (!ok) {
                if (inp) inp.value = state.playerName;
                return;
            }
            state = getFreshState(inputName, 'Khách');
        }
    }

    if (!state.authProvider) state.authProvider = 'Khách';
    saveData();
    document.getElementById('page-home').classList.add('hidden');
    document.getElementById('page-game').classList.remove('hidden');
    updateHUD();
    updateStockUI();
    openMarketModal();
    startAmbientMovers();
    if (state.bgmOn) {
        const bgm = document.getElementById('bg-music');
        if (bgm) {
            bgm.volume = 0.35;
            bgm.play().catch(() => {});
        }
    }
}

function askBackToHome() { document.getElementById('confirm-leave-modal').classList.remove('hidden'); }
function cancelLeaveHome() { document.getElementById('confirm-leave-modal').classList.add('hidden'); }
function confirmLeaveHome() {
    document.getElementById('confirm-leave-modal').classList.add('hidden');
    stopShopTimers();
    stopAmbientMovers();
    state.shopOpen = false;
    document.getElementById('page-game').classList.add('hidden');
    document.getElementById('page-home').classList.remove('hidden');
    updateHomeUI();
}

function openSettings() { document.getElementById('settings-modal').classList.remove('hidden'); }
function closeSettings() { document.getElementById('settings-modal').classList.add('hidden'); }
function toggleSound() {
    state.soundOn = !state.soundOn;
    document.getElementById('sound-toggle').textContent = state.soundOn ? '🔊 Đang Bật' : '🔇 Đang Tắt';
}
function toggleBGM() {
    state.bgmOn = !state.bgmOn;
    const bgm = document.getElementById('bg-music');
    if (bgm) {
        bgm.volume = 0.35;
        if (state.bgmOn) {
            bgm.play().catch(() => showToast('Bấm BẮT ĐẦU hoặc chạm vào màn hình để trình duyệt phát nhạc nhé!'));
        } else {
            bgm.pause();
        }
    }
    const btn = document.getElementById('bgm-toggle');
    if (btn) btn.textContent = state.bgmOn ? '🎵 Đang Bật' : '🔇 Đang Tắt';
    saveData();
}
function resetAllData() {
    localStorage.removeItem('meow_shop_v5');
    location.reload();
}

/* ================= ĐỒ HỌA SVG TO RÕ, ĐÚNG TỈ LỆ ================= */
function getVehicleSVG(type, color) {
    if (type === 'car') {
        return `<svg width="168" height="76" viewBox="0 0 96 44">
            <rect x="6" y="18" width="84" height="16" rx="6" fill="${color}" stroke="#1e293b" stroke-width="2"/>
            <path d="M 20 18 L 32 6 L 66 6 L 78 18 Z" fill="${color}" stroke="#1e293b" stroke-width="2"/>
            <path d="M 34 9 L 48 9 L 48 17 L 26 17 Z" fill="#bae6fd" stroke="#334155" stroke-width="1"/>
            <path d="M 52 9 L 64 9 L 72 17 L 52 17 Z" fill="#bae6fd" stroke="#334155" stroke-width="1"/>
            <rect x="86" y="22" width="4" height="5" rx="1" fill="#fef08a"/>
            <rect x="6" y="22" width="4" height="5" rx="1" fill="#ef4444"/>
            <circle cx="24" cy="34" r="8" fill="#0f172a"/><circle cx="24" cy="34" r="4" fill="#cbd5e1"/>
            <circle cx="72" cy="34" r="8" fill="#0f172a"/><circle cx="72" cy="34" r="4" fill="#cbd5e1"/>
        </svg>`;
    }
    if (type === 'truck') {
        return `<svg width="210" height="92" viewBox="0 0 118 54">
            <rect x="6" y="10" width="68" height="32" rx="4" fill="#f8fafc" stroke="#334155" stroke-width="2"/>
            <line x1="24" y1="10" x2="24" y2="42" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="48" y1="10" x2="48" y2="42" stroke="#cbd5e1" stroke-width="2"/>
            <path d="M 76 18 L 96 18 L 108 29 L 108 42 L 76 42 Z" fill="${color}" stroke="#1e293b" stroke-width="2"/>
            <path d="M 81 21 L 94 21 L 101 28 L 81 28 Z" fill="#bae6fd"/>
            <rect x="104" y="32" width="4" height="5" fill="#fef08a"/>
            <circle cx="24" cy="43" r="8.5" fill="#0f172a"/><circle cx="24" cy="43" r="4" fill="#94a3b8"/>
            <circle cx="58" cy="43" r="8.5" fill="#0f172a"/><circle cx="58" cy="43" r="4" fill="#94a3b8"/>
            <circle cx="94" cy="43" r="8.5" fill="#0f172a"/><circle cx="94" cy="43" r="4" fill="#94a3b8"/>
        </svg>`;
    }
    return `<svg width="108" height="68" viewBox="0 0 62 40">
        <circle cx="14" cy="30" r="8" fill="none" stroke="#0f172a" stroke-width="3.5"/>
        <circle cx="48" cy="30" r="8" fill="none" stroke="#0f172a" stroke-width="3.5"/>
        <path d="M 14 30 L 28 20 L 42 20 L 48 30 M 40 12 L 48 30" stroke="${color}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <rect x="18" y="14" width="14" height="5" rx="2" fill="#1e293b"/>
        <circle cx="28" cy="8" r="5" fill="#f6c7a8"/>
        <path d="M 23 8 Q 28 1 33 8 Z" fill="#1e293b"/>
    </svg>`;
}

function getPlaneSVG() {
    return `<svg viewBox="0 0 110 42">
        <path d="M 12 24 L 88 18 Q 104 18 106 23 Q 104 28 88 28 L 12 26 Z" fill="#f8fafc" stroke="#64748b" stroke-width="1.5"/>
        <polygon points="10,24 2,8 22,12 26,23" fill="#0284c7"/>
        <polygon points="46,20 34,38 52,38 66,21" fill="#cbd5e1" stroke="#64748b" stroke-width="1"/>
        <circle cx="72" cy="22" r="1.8" fill="#334155"/>
        <circle cx="64" cy="22.5" r="1.8" fill="#334155"/>
        <circle cx="56" cy="23" r="1.8" fill="#334155"/>
        <circle cx="48" cy="23.5" r="1.8" fill="#334155"/>
    </svg>`;
}

function getPedestrianSVG(shirt, hair) {
    return `<svg viewBox="0 0 40 68">
        <ellipse cx="20" cy="64" rx="10" ry="3" fill="rgba(0,0,0,0.22)"/>
        <rect x="13" y="42" width="6" height="20" rx="3" fill="#334155"/>
        <rect x="21" y="42" width="6" height="20" rx="3" fill="#1e293b"/>
        <rect x="11" y="23" width="18" height="22" rx="6" fill="${shirt}"/>
        <circle cx="20" cy="13" r="7.5" fill="#f6c7a8"/>
        <path d="M 12.5 13 Q 13 4 20 4 Q 27 4 27.5 13 Q 24 9 20 9 Q 16 9 12.5 13 Z" fill="${hair}"/>
    </svg>`;
}

function spawnVehicle() {
    const layer = document.getElementById('traffic-layer');
    if (!layer) return;
    const pool = [
        { type: 'car', color: '#e11d48', dur: 7.5 },
        { type: 'car', color: '#2563eb', dur: 8.2 },
        { type: 'car', color: '#f59e0b', dur: 7.8 },
        { type: 'truck', color: '#0284c7', dur: 11.5 },
        { type: 'bike', color: '#10b981', dur: 9.5 }
    ];
    const v = pickRandom(pool);
    const goRight = Math.random() > 0.5;
    const el = document.createElement('div');
    el.className = 'mover vehicle-mover ' + (goRight ? 'go-right' : 'go-left');
    el.innerHTML = getVehicleSVG(v.type, v.color);
    el.style.bottom = goRight ? '98px' : '142px';
    el.style.animationDuration = v.dur + 's';
    layer.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
}

function spawnPedestrian() {
    const layer = document.getElementById('pedestrian-layer');
    if (!layer) return;
    const el = document.createElement('div');
    const goRight = Math.random() > 0.5;
    el.className = 'mover pedestrian-mover ' + (goRight ? 'go-right' : 'go-left');
    el.innerHTML = getPedestrianSVG(pickRandom(SHIRT_COLORS), pickRandom(HAIR_COLORS));
    el.style.bottom = '24px';
    el.style.animationDuration = (16 + Math.random() * 6) + 's';
    layer.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
}

function spawnPlane() {
    const layer = document.getElementById('sky-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'mover plane-mover go-right';
    el.innerHTML = getPlaneSVG();
    el.style.top = (6 + Math.random() * 14) + 'px';
    el.style.animationDuration = '19s';
    layer.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
}

function startAmbientMovers() {
    stopAmbientMovers();
    spawnVehicle();
    spawnPedestrian();
    spawnPlane();
    trafficInterval = setInterval(spawnVehicle, 2600);
    pedInterval = setInterval(spawnPedestrian, 4800);
    planeInterval = setInterval(spawnPlane, 16000);
}

function stopAmbientMovers() {
    clearInterval(trafficInterval);
    clearInterval(pedInterval);
    clearInterval(planeInterval);
}

/* ================= CẬP NHẬT HUD & KHO ================= */
function updateHUD() {
    document.getElementById('day-display').textContent = 'Ngày ' + state.day;
    document.getElementById('cash').textContent = formatMoney(state.cash);
    document.getElementById('profit').textContent = formatMoney(state.profitToday);
    const m = Math.floor(timeLeftSec / 60).toString().padStart(2, '0');
    const s = (timeLeftSec % 60).toString().padStart(2, '0');
    document.getElementById('day-timer').textContent = `${m}:${s}`;
}

function updateStockUI() {
    for (const k in state.stock) {
        const el = document.getElementById('stock-' + k);
        if (el) el.textContent = state.stock[k];
    }
}

/* ================= CHỢ NHẬP HÀNG ================= */
function openMarketModal() {
    document.getElementById('market-cash').textContent = formatMoney(state.cash);
    const summary = document.getElementById('day-summary-area');
    summary.innerHTML = `
        <b>📅 Ngày ${state.day}</b> • Doanh thu lãi hôm nay: <b>${formatMoney(state.profitToday)}đ</b><br>
        Số lần bị đánh giá 1 sao (chửi khách/làm tệ): <b style="color:#b91c1c">${state.badCount}/5</b>
    `;
    const grid = document.getElementById('market-grid');
    grid.innerHTML = Object.keys(DEFAULT_PRICES).map(key => {
        const p = DEFAULT_PRICES[key];
        return `
            <div class="market-item">
                <div><b>${p.icon} ${p.label}</b></div>
                <div>+${p.pack} | Kho: <b>${state.stock[key]}</b></div>
                <div>Giá: <b>${formatMoney(p.buy)}đ</b></div>
                <button onclick="buyItem('${key}')">Mua</button>
            </div>
        `;
    }).join('');
    document.getElementById('market-modal').classList.remove('hidden');
    syncScoreToServer();
}

function buyItem(key) {
    const p = DEFAULT_PRICES[key];
    if (state.cash < p.buy) {
        showToast('Không đủ tiền mua ' + p.label + '!');
        return;
    }
    state.cash -= p.buy;
    state.stock[key] += p.pack;
    saveData();
    updateHUD();
    updateStockUI();
    openMarketModal();
    showToast(`Đã mua +${p.pack} ${p.label}`);
}

function openShopForNewDay() {
    const hasTea = state.stock['Truyền thống'] > 0 || state.stock['Matcha'] > 0 || state.stock['Khoai môn'] > 0;
    if (!hasTea || state.stock['Ly'] <= 0) {
        showToast('Cần ít nhất 1 Cốt trà và 1 Ly trong kho để mở bán!');
        return;
    }
    state.dayMinutes = parseInt(document.getElementById('day-minutes-input').value, 10) || 20;
    state.salePrice = parseInt(document.getElementById('sale-price-input').value, 10) || 30000;
    state.day += 1;
    state.profitToday = 0;
    state.shopOpen = true;
    timeLeftSec = state.dayMinutes * 60;
    document.getElementById('market-modal').classList.add('hidden');
    updateHUD();
    spawnInitialCustomers();
    startShopTimers();
    showToast('🚀 Quán đã mở cửa Ngày ' + state.day + '!');
}

function toggleShopState() {
    if (state.shopOpen) {
        state.shopOpen = false;
        stopShopTimers();
        openMarketModal();
    } else {
        openMarketModal();
    }
}

function stopShopTimers() {
    clearInterval(dayTimerInterval);
    clearInterval(patienceInterval);
}

function startShopTimers() {
    stopShopTimers();
    dayTimerInterval = setInterval(() => {
        if (!state.shopOpen) return;
        timeLeftSec--;
        updateHUD();
        if (timeLeftSec <= 0) {
            state.shopOpen = false;
            stopShopTimers();
            showToast('Hết giờ bán hàng! Cùng tổng kết nào.');
            openMarketModal();
        }
    }, 1000);

    patienceInterval = setInterval(() => {
        if (!state.shopOpen || !customers.length) return;
        const c = customers[activeCustomerIndex];
        if (!c) return;
        c.patience -= 0.7;
        const bar = document.getElementById('patience-fill-' + c.id);
        if (bar) {
            bar.style.width = Math.max(0, c.patience) + '%';
            bar.style.background = c.patience > 50 ? '#16a34a' : c.patience > 25 ? '#eab308' : '#b91c1c';
        }
        if (c.patience <= 0) {
            addReview(c.name, 1, 'Chờ lâu quá trời luôn, quán làm chậm ghê!');
            showToast(`${c.name} đợi lâu quá nên bỏ đi & cho 1 sao!`);
            removeCustomer(activeCustomerIndex);
        }
    }, 300);
}

/* ================= KHÁCH HÀNG SVG CHÂN THẬT ================= */
function buildPersonSVG(shirt, hair) {
    return `
    <svg class="person-svg" viewBox="0 0 120 180">
        <ellipse cx="60" cy="170" rx="34" ry="7" fill="rgba(0,0,0,0.22)"/>
        <ellipse cx="47" cy="166" rx="10" ry="5" fill="#1e293b"/>
        <ellipse cx="73" cy="166" rx="10" ry="5" fill="#1e293b"/>
        <rect x="39" y="114" width="16" height="52" rx="6" fill="#334155"/>
        <rect x="65" y="114" width="16" height="52" rx="6" fill="#1e293b"/>
        <rect x="20" y="72" width="14" height="40" rx="7" fill="${shirt}"/>
        <circle cx="27" cy="113" r="6" fill="#f6c7a8"/>
        <rect x="86" y="72" width="14" height="40" rx="7" fill="${shirt}"/>
        <circle cx="93" cy="113" r="6" fill="#f6c7a8"/>
        <path d="M 32 70 Q 60 64 88 70 L 84 120 L 36 120 Z" fill="${shirt}" stroke="rgba(0,0,0,0.12)" stroke-width="1.5"/>
        <rect x="52" y="56" width="16" height="16" rx="4" fill="#f6c7a8"/>
        <circle cx="60" cy="40" r="22" fill="#f6c7a8"/>
        <path d="M 37 40 Q 37 14 60 14 Q 83 14 83 40 Q 75 26 60 26 Q 45 26 37 40 Z" fill="${hair}"/>
        <circle cx="52" cy="42" r="2.4" fill="#1f2937"/>
        <circle cx="68" cy="42" r="2.4" fill="#1f2937"/>
        <ellipse cx="47" cy="47" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.45"/>
        <ellipse cx="73" cy="47" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.45"/>
        <path d="M 54 51 Q 60 56 66 51" stroke="#7c2d12" stroke-width="2" fill="none" stroke-linecap="round"/>
    </svg>`;
}

function getAvailableTeas() {
    return ['Truyền thống', 'Matcha', 'Khoai môn'].filter(t => state.stock[t] > 0);
}
function getAvailableToppings() {
    const tops = ['Trân châu', 'Thạch dừa', 'Pudding'].filter(t => state.stock[t] > 0);
    tops.push(null);
    return tops;
}

function createCustomer() {
    const teas = getAvailableTeas();
    if (!teas.length || state.stock['Ly'] <= 0) return null;
    const tea = pickRandom(teas);
    const topping = pickRandom(getAvailableToppings());
    const qty = Math.random() < 0.25 && state.stock['Ly'] >= 2 && state.stock[tea] >= 2 ? 2 : 1;
    const total = state.salePrice * qty;
    const paid = Math.ceil(total / 50000) * 50000;
    return {
        id: Date.now() + Math.floor(Math.random() * 10000),
        name: pickRandom(CUSTOMER_NAMES),
        tea, topping, qty, total, paid,
        shirt: pickRandom(SHIRT_COLORS),
        hair: pickRandom(HAIR_COLORS),
        patience: 100
    };
}

function spawnInitialCustomers() {
    customers = [];
    for (let i = 0; i < 3; i++) {
        const c = createCustomer();
        if (c) customers.push(c);
    }
    activeCustomerIndex = 0;
    renderCustomers();
}

function renderCustomers() {
    const q = document.getElementById('customers-queue');
    q.innerHTML = customers.map((c, idx) => `
        <div class="customer-slot">
            <div class="customer-card walk-in ${idx === activeCustomerIndex ? 'active' : ''}" onclick="openLiveChat(${idx})">
                <div class="speech-bubble">
                    <b>${c.name}</b> ${idx === activeCustomerIndex ? '⭐' : ''}
                    <small>${c.qty}x ${c.tea}${c.topping ? ' + ' + c.topping : ' (K.topping)'}</small>
                    <div class="patience-text">💬 Chạm để trò chuyện</div>
                    <div class="patience-bg"><div class="patience-fill" id="patience-fill-${c.id}" style="width:${c.patience}%"></div></div>
                </div>
                ${buildPersonSVG(c.shirt, c.hair)}
            </div>
        </div>
    `).join('');
}

/* ================= CHỦ QUÁN XIN LỖI KHI HẾT NGUYÊN LIỆU ================= */
function checkOutOfStockAndClose() {
    if (!state.shopOpen) return false;
    const hasTea = getAvailableTeas().length > 0;
    const hasCup = state.stock['Ly'] > 0;
    if (!hasTea || !hasCup) {
        state.shopOpen = false;
        stopShopTimers();
        closeLiveChat();

        const reason = !hasTea && !hasCup
            ? 'hết cả cốt trà lẫn ly'
            : !hasTea
                ? 'hết cốt trà'
                : 'hết ly';

        const banner = document.getElementById('owner-apology-banner');
        if (banner) {
            banner.textContent = `🧑‍🍳 Chủ quán (${state.playerName}): "Xin phép quý khách hôm sau lại đến nhé, tiệm chúng tôi đã ${reason} rồi!"`;
            banner.classList.remove('hidden');
        }

        const q = document.getElementById('customers-queue');
        if (q && customers.length > 0) {
            q.innerHTML = customers.map(c => `
                <div class="customer-slot">
                    <div class="customer-card active">
                        <div class="speech-bubble">
                            <b>${c.name}</b>
                            <small style="color:#475569;">Ồ tiếc quá, vậy hẹn quán hôm sau nha!</small>
                        </div>
                        ${buildPersonSVG(c.shirt, c.hair)}
                    </div>
                </div>
            `).join('');
        }

        showToast(`Chủ quán đã xin lỗi khách và hẹn hôm sau vì ${reason}.`);

        setTimeout(() => {
            if (banner) banner.classList.add('hidden');
            customers = [];
            renderCustomers();
            openMarketModal();
        }, 2800);
        return true;
    }
    return false;
}

function removeCustomer(idx) {
    customers.splice(idx, 1);
    if (checkOutOfStockAndClose()) return;
    const next = createCustomer();
    if (next) customers.push(next);
    activeCustomerIndex = 0;
    renderCustomers();
}

/* ================= PHA CHẾ & THỐI TIỀN ================= */
function selectTea(name, color) {
    if (state.stock[name] <= 0) {
        showToast('Hết cốt trà ' + name + ' rồi!');
        return;
    }
    currentCup.tea = name;
    currentCup.color = color;
    const layer = document.getElementById('tea-layer');
    layer.style.height = '72%';
    layer.style.backgroundColor = color;
    document.getElementById('ice-layer').classList.add('show');
    updateCupStatus();
}

function selectTopping(name, icon) {
    if (state.stock[name] <= 0) {
        showToast('Hết ' + name + ' rồi!');
        return;
    }
    currentCup.topping = name;
    currentCup.toppingIcon = icon;
    document.getElementById('topping-layer').textContent = icon + icon + icon;
    updateCupStatus();
}

function updateCupStatus() {
    const s = document.getElementById('cup-status');
    if (!currentCup.tea) s.textContent = 'Ly trống';
    else s.textContent = `${currentCup.tea}${currentCup.topping ? ' + ' + currentCup.topping : ' (Không topping)'}`;
}

function resetCup() {
    currentCup = { tea: null, color: null, topping: null, toppingIcon: null };
    document.getElementById('tea-layer').style.height = '0%';
    document.getElementById('ice-layer').classList.remove('show');
    document.getElementById('topping-layer').textContent = '';
    updateCupStatus();
}

function serveCup() {
    if (!state.shopOpen || !customers.length) return;
    const c = customers[activeCustomerIndex];
    if (!currentCup.tea) {
        showToast('Chưa đổ cốt trà vào ly kìa!');
        return;
    }
    if (currentCup.tea !== c.tea || currentCup.topping !== c.topping) {
        addReview(c.name, 2, 'Giao sai món rồi chủ quán ơi, lần sau chú ý nha!');
        showToast('❌ Giao sai món! Khách hơi buồn & cho 2 sao.');
        resetCup();
        removeCustomer(activeCustomerIndex);
        return;
    }
    state.stock[c.tea] -= c.qty;
    state.stock['Ly'] -= c.qty;
    if (c.topping) state.stock[c.topping] = Math.max(0, state.stock[c.topping] - c.qty);
    updateStockUI();
    resetCup();

    const need = c.paid - c.total;
    if (need > 0) {
        pendingPayment = { paid: c.paid, needChange: need, selected: 0, active: true };
        clearChange();
        document.getElementById('paid-amount').textContent = formatMoney(c.paid) + 'đ';
        document.getElementById('need-change').textContent = formatMoney(need) + 'đ';
        document.getElementById('drawer-inside').classList.add('open');
        showToast(`Khách đưa ${formatMoney(c.paid)}đ, nhớ thối ${formatMoney(need)}đ nhé!`);
    } else {
        completeOrder(c, true);
    }
}

function toggleDrawer() {
    document.getElementById('drawer-inside').classList.toggle('open');
}

function calcChangeFromInputs() {
    if (!pendingPayment.active) return;
    let total = 0;
    BILL_VALUES.forEach(v => {
        const inp = document.getElementById('qty-' + v);
        const q = Math.max(0, parseInt(inp ? inp.value : 0, 10) || 0);
        if (inp) inp.value = q;
        total += v * q;
    });
    pendingPayment.selected = total;
    document.getElementById('selected-change').textContent = formatMoney(total) + 'đ';
}

function addChange(val) {
    if (!pendingPayment.active) return;
    const inp = document.getElementById('qty-' + val);
    if (inp) {
        inp.value = (parseInt(inp.value, 10) || 0) + 1;
        calcChangeFromInputs();
    } else {
        pendingPayment.selected += val;
        document.getElementById('selected-change').textContent = formatMoney(pendingPayment.selected) + 'đ';
    }
}

function clearChange() {
    BILL_VALUES.forEach(v => {
        const inp = document.getElementById('qty-' + v);
        if (inp) inp.value = 0;
    });
    pendingPayment.selected = 0;
    document.getElementById('selected-change').textContent = '0đ';
}

function giveChangeToCustomer() {
    if (!pendingPayment.active || !customers.length) return;
    const c = customers[activeCustomerIndex];
    const ok = pendingPayment.selected === pendingPayment.needChange;
    pendingPayment.active = false;
    document.getElementById('drawer-inside').classList.remove('open');
    clearChange();
    completeOrder(c, ok);
}

function completeOrder(c, changeCorrect) {
    state.cash += c.total;
    state.profitToday += c.total;
    if (changeCorrect) {
        addReview(c.name, 5, pickRandom(NATURAL_REPLIES.happy));
        showToast(`✅ Giao thành công! +${formatMoney(c.total)}đ (Khách khen 5⭐)`);
    } else {
        addReview(c.name, 2, 'Thối tiền nhầm rồi chủ quán ơi!');
        showToast('⚠️ Thối nhầm tiền! Khách chỉ cho 2 sao.');
    }
    saveData();
    syncScoreToServer();
    updateHUD();
    removeCustomer(activeCustomerIndex);
}

/* ================= TRÒ CHUYỆN TỰ NHIÊN & PHẢN ỨNG CẢM XÚC ================= */
function openLiveChat(idx) {
    const c = customers[idx];
    if (!c) return;
    activeChatCustomer = { index: idx, data: c };
    document.getElementById('chat-customer-name').textContent = `💬 ${c.name}`;
    const msgs = document.getElementById('chat-messages');
    msgs.innerHTML = `<div class="msg customer">Chào chủ quán! Cho mình ${c.qty} ly ${c.tea}${c.topping ? ' thêm ' + c.topping : ' không topping'} nha!</div>`;
    document.getElementById('chat-replies').innerHTML = `
        <button class="reply-btn" onclick="quickChat('Dạ mình làm ngay cho bạn nhé, đợi xíu nha!')">😊 Dạ mình làm ngay cho bạn nhé!</button>
        <button class="reply-btn" onclick="quickChat('Hôm nay quán đông quá, bạn thông cảm chờ xíu nha!')">🙏 Quán đông, bạn chờ xíu nha!</button>
    `;
    document.getElementById('live-chat-box').classList.remove('hidden');
}

function closeLiveChat() {
    document.getElementById('live-chat-box').classList.add('hidden');
    activeChatCustomer = null;
}

function quickChat(text) { handleChatMessage(text); }

function sendFreeChat() {
    const inp = document.getElementById('chat-free-input');
    const text = inp.value.trim();
    if (!text) return;
    inp.value = '';
    handleChatMessage(text);
}

function handleChatMessage(text) {
    if (!activeChatCustomer) return;
    const msgs = document.getElementById('chat-messages');
    const c = activeChatCustomer.data;
    msgs.innerHTML += `<div class="msg owner">${text}</div>`;

    const mood = analyzeNaturalSentiment(text);
    const reply = pickRandom(NATURAL_REPLIES[mood]);
    msgs.innerHTML += `<div class="msg customer ${mood === 'angry' ? 'angry' : ''}">${reply}</div>`;
    msgs.scrollTop = msgs.scrollHeight;

    if (mood === 'angry') {
        addReview(c.name, 1, `Chủ quán nói năng mất lịch sự ("${text}"). ${reply}`);
        showToast(`😡 ${c.name} tức giận bỏ đi & đánh giá 1 sao!`);
        setTimeout(() => {
            closeLiveChat();
            removeCustomer(activeChatCustomer ? activeChatCustomer.index : activeCustomerIndex);
        }, 1200);
    } else if (mood === 'happy') {
        c.patience = Math.min(100, c.patience + 12);
    }
}

/* ================= ĐIỆN THOẠI XEM & TRẢ LỜI ĐÁNH GIÁ ================= */
function checkAndBanIfNeeded() {
    if (state.badCount >= 5) {
        const bannedName = state.playerName;
        const bannedProvider = state.authProvider || 'Khách';
        banAccountPermanently(bannedProvider, bannedName);
        alert(`⛔ Tài khoản ${bannedProvider} "${bannedName}" đã bị KHÓA VĨNH VIỄN vì chửi khách hàng quá 5 lần! Vui lòng tạo tài khoản khác.`);
        location.reload();
        return true;
    }
    return false;
}

function addReview(name, stars, text) {
    state.reviews.unshift({ id: Date.now(), name, stars, text, reply: null, followup: null, mood: 'normal' });
    if (stars === 1) state.badCount += 1;
    if (checkAndBanIfNeeded()) return;
    saveData();
}

function openPhone() {
    const list = document.getElementById('phone-reviews-list');
    const avg = state.reviews.length
        ? (state.reviews.reduce((a, b) => a + b.stars, 0) / state.reviews.length).toFixed(1)
        : '—';
    document.getElementById('phone-rating-summary').textContent = `⭐ Trung bình: ${avg} / 5 (${state.reviews.length} đánh giá • 1⭐: ${state.badCount}/5)`;

    if (state.reviews.length === 0) {
        list.innerHTML = '<div style="text-align:center;color:#64748b;padding:24px 12px;font-size:13px;">Chưa có bình luận nào từ khách hàng.<br>Hãy mở quán bán hàng để nhận đánh giá nhé!</div>';
        document.getElementById('phone-modal').classList.remove('hidden');
        return;
    }

    list.innerHTML = state.reviews.map(r => `
        <div class="review-card ${r.stars <= 2 ? 'bad' : 'good'}">
            <div class="rev-top">
                <span>${r.name}</span>
                <span class="stars">${'⭐'.repeat(r.stars)}</span>
            </div>
            <div>${r.text}</div>
            ${r.reply ? `<div class="owner-reply-box"><b>Chủ quán:</b> ${r.reply}</div>` : `
                <div class="free-input-row">
                    <input type="text" id="rev-inp-${r.id}" placeholder="Trả lời tự nhiên...">
                    <button onclick="replyToReview(${r.id})">Gửi</button>
                </div>
            `}
            ${r.followup ? `<div class="customer-followup-box ${r.mood === 'angry' ? 'angry' : ''}"><b>${r.name}:</b> ${r.followup}</div>` : ''}
        </div>
    `).join('');
    document.getElementById('phone-modal').classList.remove('hidden');
}

function closePhone() { document.getElementById('phone-modal').classList.add('hidden'); }

function replyToReview(id) {
    const inp = document.getElementById('rev-inp-' + id);
    const text = (inp ? inp.value : '').trim();
    if (!text) return;
    const rev = state.reviews.find(x => x.id === id);
    if (!rev) return;
    rev.reply = text;
    const mood = analyzeNaturalSentiment(text);
    rev.mood = mood;
    rev.followup = pickRandom(NATURAL_REPLIES[mood]);
    if (mood === 'angry' && rev.stars > 1) {
        rev.stars = 1;
        state.badCount += 1;
        if (checkAndBanIfNeeded()) return;
        showToast('😡 Bạn nói tục khi trả lời đánh giá! Khách hạ xuống 1 sao!');
    }
    saveData();
    openPhone();
}

/* ================= KHỞI CHẠY ================= */
window.addEventListener('DOMContentLoaded', () => {
    loadData();
    updateHomeUI();
});