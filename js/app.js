const YT_VIDEO_ID = 'dQw4w9WgXcQ'; // Đổi thành ID video YouTube bạn muốn phát

const btn = document.querySelector('#detail');
const cells = document.querySelectorAll('table td');
const playBtn = document.querySelector('#playBtn');
const seekBar = document.querySelector('#seekBar');
const timeText = document.querySelector('#timeText');

let n = 0;
let ytPlayer = null;
let isPlaying = false;
let timer = null;

// Nạp YouTube IFrame API
const tag = document.createElement('script');
tag.src = 'https://www.youtube.com/iframe_api';
document.head.appendChild(tag);

window.onYouTubeIframeAPIReady = () => {
  ytPlayer = new YT.Player('yt-player', {
    videoId: YT_VIDEO_ID,
    playerVars: { playsinline: 1 },
    events: {
      onStateChange: (e) => {
        isPlaying = e.data === YT.PlayerState.PLAYING;
        playBtn.classList.toggle('playing', isPlaying);
        if (isPlaying) startTimer();
        else stopTimer();
      }
    }
  });
};

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

function startTimer() {
  stopTimer();
  timer = setInterval(() => {
    if (!ytPlayer || !ytPlayer.getDuration) return;
    const cur = ytPlayer.getCurrentTime();
    const dur = ytPlayer.getDuration();
    if (dur > 0) seekBar.value = (cur / dur) * 100;
    timeText.textContent = formatTime(cur);
  }, 300);
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
}

playBtn?.addEventListener('click', () => {
  if (!ytPlayer || !ytPlayer.playVideo) return;
  if (isPlaying) ytPlayer.pauseVideo();
  else ytPlayer.playVideo();
});

seekBar?.addEventListener('input', () => {
  if (!ytPlayer || !ytPlayer.getDuration) return;
  const dur = ytPlayer.getDuration();
  ytPlayer.seekTo((seekBar.value / 100) * dur, true);
  timeText.textContent = formatTime((seekBar.value / 100) * dur);
});

if (btn) {
  btn.addEventListener('click', () => {
    n++;
    alert(`Button clicked ${n} times!`);
  });
}

cells.forEach((td) => {
  td.style.cursor = 'pointer';
  td.addEventListener('click', () => {
    cells.forEach((c) => (c.style.backgroundColor = ''));
    td.style.backgroundColor = '#ffe082';
    alert(`Bạn vừa chọn ô: ${td.textContent}`);
  });
});

const img = document.querySelector('.media-row img');
if (img) {
  img.style.transition = 'transform 0.3s ease';
  img.addEventListener('mouseenter', () => (img.style.transform = 'scale(1.03)'));
  img.addEventListener('mouseleave', () => (img.style.transform = 'scale(1)'));
}