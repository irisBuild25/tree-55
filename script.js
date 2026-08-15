// Stage 3: client-side interaction wired to Netlify Functions + Blobs backend.

// ---------- i18n ----------

const strings = {
  vi: {
    pageTitle: 'Tree55 - Những đoá hoa dành tặng em',
    siteTitle: 'Những đoá hoa dành tặng em',
    siteDescription:
      'Nơi gửi những nhành hoa để giữ hy vọng về tình người. <br>Dù hoa trên con đường ấy có bị dọn đi, trang web này vẫn sẽ tồn tại mãi mãi để chúng ta tiếp tục an ủi linh hồn cô bé và giữ cho câu chuyện này không bị lãng quên.',
    sendFlowerButton: 'Gửi em đoá hoa',
    reflectionText: 'Hãy dành một khoảng lặng.<br>Trong tâm trí, nói với em những điều bạn muốn nói.',
    reflectionClose: 'Gửi đi',
    statsToggleLabel: 'Số liệu',
    statsTotalLabel: 'Tổng số hoa được gửi tới em<br>(từ trước đến nay)',
    statsTodayLabel: 'Số hoa được gửi tới em hôm nay',
    statsByCountryLabel: 'Theo quốc gia',
    feedSectionLabel: 'Hoạt động gần đây',
    toastMessage: 'Cảm ơn bạn. Bạn có thể xem có bao nhiêu hoa đã được gửi tặng em ở phần Số Liệu.',
    countryVietnam: 'Việt Nam',
    countryUS: 'Mỹ',
    countryAustralia: 'Úc',
    countryGermany: 'Đức',
    feedAction: '· vừa gửi hoa',
    anonymousLabel: 'Ẩn danh',
    storyLinkLabel: 'Tìm hiểu câu chuyện',
  },
  en: {
    pageTitle: 'Tree55 - Flowers dedicated to her',
    siteTitle: 'Flowers, dedicated to her',
    siteDescription:
      'A place to send flowers and hold onto hope for humanity.<br>Even as the flowers on that street are cleared away, this page will remain forever, so we can keep comforting her spirit and keep her story from being forgotten.',
    sendFlowerButton: 'Send her flowers',
    reflectionText: 'Take a moment of silence.<br>In your mind, say to her whatever you wish to say.',
    reflectionClose: 'Send them',
    statsToggleLabel: 'Stats',
    statsTotalLabel: 'Total flowers sent to her<br>(all time)',
    statsByCountryLabel: 'By country',
    statsTodayLabel: 'Flowers sent to her today',
    feedSectionLabel: 'Recent activity',
    toastMessage: 'Thank you. You can see how many flowers have been sent to her in the Stats.',
    countryVietnam: 'Vietnam',
    countryUS: 'USA',
    countryAustralia: 'Australia',
    countryGermany: 'Germany',
    feedAction: '· just sent a flower',
    anonymousLabel: 'Anonymous',
    storyLinkLabel: 'The story behind',
  },
};

let currentLang = 'vi';
let lastStats = null;

const langToggle = document.querySelector('.lang-toggle');
const i18nElements = document.querySelectorAll('[data-i18n]');
const langOptions = document.querySelectorAll('.lang-option');

function applyLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.title = strings[lang].pageTitle;
  i18nElements.forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const value = strings[lang][key];
    if (value !== undefined) {
      if (el.hasAttribute('data-i18n-html')) {
        el.innerHTML = value;
      } else {
        el.textContent = value;
      }
    }
  });
  langOptions.forEach((el) => {
    el.classList.toggle('lang-active', el.dataset.lang === lang);
  });
  if (lastStats) {
    renderStats(lastStats);
  }
}

langToggle.addEventListener('click', () => {
  applyLanguage(currentLang === 'vi' ? 'en' : 'vi');
});

applyLanguage(currentLang);

// ---------- Story link (ChatGPT prompt) ----------

const STORY_PROMPT =
  'Trình bày về vụ tông xe xảy ra tại Hà Nội năm 2025, liên quan đến chiếc xe BMW trên đường Nguyễn Huy Tự. Vì sao vụ việc gây tranh cãi, và thế hệ Gen Z đã phản ứng như thế nào? Trả lời bằng tiếng Việt trước, sau đó là tiếng Anh.';

const storyLink = document.querySelector('.story-link');
storyLink.href = `https://chatgpt.com/?q=${encodeURIComponent(STORY_PROMPT)}`;

// ---------- Stats collapse toggle ----------

const statsSection = document.querySelector('.stats');
const statsToggle = document.querySelector('.stats-toggle');

statsToggle.addEventListener('click', () => {
  const isCollapsed = statsSection.classList.toggle('collapsed');
  statsToggle.setAttribute('aria-expanded', String(!isCollapsed));
});

// ---------- Send flower interaction ----------

const sendFlowerBtn = document.querySelector('.send-flower-btn');
const flowerLayer = document.querySelector('.flower-layer');
const reflectionOverlay = document.querySelector('.reflection-overlay');
const reflectionFlower = document.querySelector('.reflection-flower');
const reflectionStep = document.querySelector('.reflection-step');
const reflectionTimer = document.querySelector('.reflection-timer');
const reflectionClose = document.querySelector('.reflection-close');
const thankyouStep = document.querySelector('.thankyou-step');

function hideOverlayCompletely() {
  reflectionOverlay.hidden = true;
}

function showThankYouStep() {
  reflectionStep.hidden = true;
  thankyouStep.hidden = false;
}

// Once the thank-you message is showing, a click anywhere on the overlay
// dismisses it and returns to the main screen.
reflectionOverlay.addEventListener('click', () => {
  if (!thankyouStep.hidden) {
    hideOverlayCompletely();
  }
});

const flowerImages = [
  'assets/flowers/flower-1.png',
  'assets/flowers/flower-2.png',
  'assets/flowers/flower-3.png',
];

let timerInterval = null;

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function startReflectionTimer() {
  let elapsed = 0;
  reflectionTimer.textContent = formatTime(elapsed);
  timerInterval = setInterval(() => {
    elapsed += 1;
    reflectionTimer.textContent = formatTime(elapsed);
  }, 1000);
}

function stopReflectionTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function playFlowerAnimation() {
  return new Promise((resolve) => {
    const src = flowerImages[Math.floor(Math.random() * flowerImages.length)];
    const img = document.createElement('img');
    img.src = src;
    img.className = 'flower-anim';
    img.alt = '';

    const btnRect = sendFlowerBtn.getBoundingClientRect();
    const startX = btnRect.left + btnRect.width / 2;
    const startY = btnRect.top + btnRect.height / 2;
    const endX = window.innerWidth / 2;
    const endY = window.innerHeight / 2;

    img.style.transform = `translate(${startX}px, ${startY}px) translate(-50%, -50%) scale(0.4)`;

    flowerLayer.appendChild(img);

    // force reflow so the transition below actually animates
    void img.offsetWidth;

    requestAnimationFrame(() => {
      img.classList.add('flower-anim-active');
      img.style.transform = `translate(${endX}px, ${endY}px) translate(-50%, -50%) scale(1)`;
    });

    img.addEventListener(
      'transitionend',
      () => {
        // hand off to the reflection overlay's own flower image, then remove this layer copy
        reflectionFlower.src = src;
        img.remove();
        resolve();
      },
      { once: true }
    );
  });
}

function openReflectionOverlay() {
  reflectionStep.hidden = false;
  thankyouStep.hidden = true;
  reflectionOverlay.hidden = false;
  startReflectionTimer();
}

function closeReflectionOverlay(event) {
  event.stopPropagation();
  stopReflectionTimer();
  showThankYouStep();
}

reflectionClose.addEventListener('click', closeReflectionOverlay);

sendFlowerBtn.addEventListener('click', async () => {
  sendFlowerBtn.disabled = true;

  const [, response] = await Promise.all([
    playFlowerAnimation(),
    sendFlowerRequest(),
  ]);

  openReflectionOverlay();
  sendFlowerBtn.disabled = false;

  if (response) {
    renderStats(response);
  }

  // Music re-added later, once the visual/reflection flow is confirmed.
});

// ---------- Stats backend ----------

const statTotalEl = document.getElementById('stat-total');
const statTodayEl = document.getElementById('stat-today');
const statTodayDateEl = document.getElementById('stat-today-date');
const countryListEl = document.getElementById('country-list');
const feedListEl = document.getElementById('feed-list');

const COUNTRY_FLAGS = {
  Vietnam: '🇻🇳',
  'United States': '🇺🇸',
  USA: '🇺🇸',
  Australia: '🇦🇺',
  Germany: '🇩🇪',
  'United Kingdom': '🇬🇧',
  Canada: '🇨🇦',
  France: '🇫🇷',
  Japan: '🇯🇵',
  'South Korea': '🇰🇷',
  Singapore: '🇸🇬',
  Unknown: '🌐',
};

function flagFor(country) {
  return COUNTRY_FLAGS[country] || '🌐';
}

function localizedCountryName(country) {
  const key = {
    Vietnam: 'countryVietnam',
    'United States': 'countryUS',
    USA: 'countryUS',
    Australia: 'countryAustralia',
    Germany: 'countryGermany',
  }[country];
  return key ? strings[currentLang][key] : country;
}

function relativeTime(isoTimestamp) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(isoTimestamp).getTime()) / 1000));
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) {
    return currentLang === 'vi' ? 'vừa xong' : 'just now';
  }
  if (hours < 1) {
    return currentLang === 'vi' ? `${minutes} phút trước` : `${minutes} min ago`;
  }
  if (days < 1) {
    return currentLang === 'vi' ? `${hours} giờ trước` : `${hours} hr ago`;
  }
  return currentLang === 'vi' ? `${days} ngày trước` : `${days} day${days === 1 ? '' : 's'} ago`;
}

function todayDateLabel() {
  const now = new Date();
  const locale = currentLang === 'vi' ? 'vi-VN' : 'en-US';
  return now.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
}

function renderStats(stats) {
  lastStats = stats;
  statTotalEl.textContent = stats.total.toLocaleString();
  statTodayEl.textContent = stats.todayCount.toLocaleString();
  statTodayDateEl.textContent = todayDateLabel();

  const sortedCountries = Object.entries(stats.byCountry).sort((a, b) => b[1] - a[1]);
  countryListEl.innerHTML = sortedCountries
    .map(
      ([country, count]) => `
        <li>
          <span class="country-name"><span class="flag">${flagFor(country)}</span>${localizedCountryName(country)}</span>
          <span class="country-count">${count.toLocaleString()}</span>
        </li>
      `
    )
    .join('');

  feedListEl.innerHTML = stats.recentEvents
    .slice(0, 15)
    .map(
      (evt) => `
        <li>
          <div class="feed-line1"><span class="feed-name">${strings[currentLang].anonymousLabel} #${evt.anonymousId}</span></div>
          <div class="feed-line2">
            <span class="flag">${flagFor(evt.country)}</span>
            <span class="feed-country">${localizedCountryName(evt.country)}</span>
            <span class="feed-action">${strings[currentLang].feedAction}</span>
            <span class="feed-time">${relativeTime(evt.timestamp)}</span>
          </div>
        </li>
      `
    )
    .join('');
}

async function fetchStats() {
  try {
    const res = await fetch('/api/get-stats');
    if (!res.ok) return;
    const stats = await res.json();
    renderStats(stats);
  } catch (err) {
    // Backend unreachable (e.g. running without netlify dev) — leave placeholders as-is.
  }
}

async function sendFlowerRequest() {
  try {
    const res = await fetch('/api/send-flower', { method: 'POST' });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  }
}

fetchStats();
setInterval(fetchStats, 15000);
