// 轻练账号认证与多账号云端同步模块（复刻 Sugar 简历网站登录页）
const SUPABASE_URL = 'https://evnnkfclhxmjprttcmal.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV2bm5rZmNsaHhtanBydHRjbWFsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE2NTg0MDYsImV4cCI6MjA5NzIzNDQwNn0.qPtQMWlcIdRH3873-wOb31_OXgyE3Two_zwoGrAyBK4';
const TABLE_NAME = 'qinglian_user_data';

let supabase = null;
let currentSession = null;
let passwordRecovery = false;
let syncState = 'idle'; // idle | syncing | synced | offline | no-table
let saveTimer = null;
let lastSavedJson = '';
const listeners = new Set();

const TITLES = {
  choose: '登录轻练',
  qq: 'QQ 邮箱登录',
  gmail: 'Gmail 邮箱登录',
  '163': '163 邮箱登录',
  email: '邮箱登录',
  signup: '创建账号',
  forgot: '找回密码',
  recovery: '设置新密码',
};

const ORBIT_FACES = {
  outer: [
    '<circle cx="25" cy="30" r="3" fill="currentColor" stroke="none"/><circle cx="39" cy="30" r="3" fill="currentColor" stroke="none"/><ellipse cx="32" cy="41" rx="3.4" ry="4.4" fill="#E0531A" stroke="none"/>',
    '<circle cx="24" cy="29" r="2.8" fill="currentColor" stroke="none"/><path d="M35 30q3-5 7-1"/><path d="M28 36q9 0 3 4 6 3-2 5"/><path d="M42 45c-3-4-6-7-4-9 2-2 4-1 5 1 3-3 6-2 6 1 0 3-4 5-7 7Z" fill="#D95745" stroke="none"/>',
    '<path d="M19 24q4-4 8-3"/><circle cx="24" cy="31" r="2.7" fill="currentColor" stroke="none"/><circle cx="40" cy="30" r="7.1" fill="#D3E8E3"/><circle cx="39" cy="31" r="2.2" fill="currentColor" stroke="none"/><path d="M47 32c3 3 0 10 3 11" stroke="#795738" stroke-width="1.7"/><path d="M27 43q4-3 9-1"/>',
    '<path d="M21 27l6 3-6 3" stroke-width="2"/><path d="M43 27l-6 3 6 3" stroke-width="2"/><path d="M25 40q7 9 14 0Z" fill="#E0531A" stroke="none"/><path d="M19 33q-1.5 5 .5 8" stroke="#7fd0f5" stroke-width="2.6"/><path d="M45 33q1.5 5-.5 8" stroke="#7fd0f5" stroke-width="2.6"/>',
    '<circle cx="25" cy="29" r="2.6" fill="currentColor" stroke="none"/><circle cx="39" cy="29" r="2.6" fill="currentColor" stroke="none"/><path d="M21 40h21m-18-3v6m5-6v6m5-6v6m5-6v6" stroke-width="2"/><path d="m42 40 4 4-2 3-4-4Z" fill="#F9EAC6" stroke-width="1.8"/>',
    '<circle cx="25" cy="29" r="3" fill="currentColor" stroke="none"/><circle cx="39" cy="29" r="3" fill="currentColor" stroke="none"/><rect x="22" y="37" width="20" height="9" rx="3" fill="#fff" stroke-width="1.6"/><path d="M22 41.5h20M27 37v9M32 37v9M37 37v9" stroke-width="1.1"/>',
    '<path d="M19 29q4 3 8 0m7-1q4 3 8 0"/><path d="M27 40q3-2 7 0"/><circle cx="41" cy="41" r="9.3" fill="#EE91A3" stroke="#B9556D" stroke-width="1.8"/><path d="M36.5 38.5q1-2.9 4-3.1" stroke="#FFE1E4" stroke-width="2"/>',
    '<path d="M16 31a16 16 0 0 1 32 0" stroke="#8a93a3" stroke-width="3"/><rect x="12" y="30" width="7" height="12" rx="3" fill="#8a93a3" stroke="none"/><rect x="45" y="30" width="7" height="12" rx="3" fill="#8a93a3" stroke="none"/><path d="M22 32q3-3.5 6 0" stroke-width="2"/><path d="M36 32q3-3.5 6 0" stroke-width="2"/><path d="M27 40q2.5 3 5 0q2.5 3 5 0" stroke-width="1.8"/>',
    '<g fill="#D95745" stroke="none"><path d="M24 35l-5-5c-5-5 1-10 5-5 4-5 10 0 5 5Z"/><path d="M40 35l-5-5c-5-5 1-10 5-5 4-5 10 0 5 5Z"/></g><path d="M26 39q6 8 12 0"/>',
    '<path d="M15 27h34"/><g fill="#302A28" stroke-width="1.6"><path d="M17 27h13l-1 6c-.9 5-9 5-10 0Z"/><path d="M34 27h13l-2 6c-1 5-9 5-10 0Z"/></g><path d="m21 31 2.7-2m14.5 2 2.7-2" stroke="#BEDDE3" stroke-width="1.5"/><path d="M27 42q7 3 13-3"/>',
    '<path d="m21.5 25 6-2.5m9 0 6 2.5" stroke-width="1.8"/><path d="M20.5 30q3 4.5 7 1m8.5 0q4 3.5 7-1"/><g fill="#f18b78" stroke="none"><ellipse cx="20" cy="36.5" rx="4.8" ry="3.2"/><ellipse cx="44" cy="36.5" rx="4.8" ry="3.2"/></g><path d="M28 40q3 4 8 1"/>',
    '<path d="M18 30q4-5 8 0m8-1q3-5 7-1"/><circle cx="31" cy="38" r="3.2" fill="currentColor" stroke="none"/><path d="m33 38 16 3-3 7Z" fill="#F07860" stroke="#965737" stroke-width="1.6"/>',
  ],
  inner: [
    '<path d="M19 30q4-6 9-1"/><circle cx="40" cy="28.5" r="3.1" fill="currentColor" stroke="none"/><path d="M22 36q10 4 21-1c-1 8-8 12-14 9q-5-2-7-8Z" fill="currentColor" stroke="none"/><path d="M32 40q4-1 8-2l-1 6q-.5 5-4.5 4t-2.5-8Z" fill="#f08078" stroke="none"/>',
    '<path d="M21 30q4 3.5 8 0" stroke-width="2.2"/><path d="M35 30q4 3.5 8 0" stroke-width="2.2"/><ellipse cx="32" cy="42" rx="2.8" ry="3.4" fill="#E0531A" stroke="none"/>',
    '<path d="M20 29q3.5-6 7.5-.5m9 0Q40 23 44 29"/><path d="M20.5 34.5 32 32l11.5 2.5-.7 9.5Q32 53 21.2 44Z" fill="#a8d9e2" stroke="#527c84" stroke-width="1.6"/>',
    '<g fill="#FFF1B3" stroke="#A45A23" stroke-width="1.3"><path d="m24 21 2.1 4.5 5 .7-3.7 3.5.9 5-4.3-2.4-4.3 2.4.9-5-3.7-3.5 5-.7Z"/><path d="m40 21 2.1 4.5 5 .7-3.7 3.5.9 5-4.3-2.4-4.3 2.4.9-5-3.7-3.5 5-.7Z"/></g><path d="M25 38h14c-1 10-13 10-14 0Z" fill="#A94724" stroke="none"/>',
    '<path d="M21 26l7 2.5" stroke-width="2"/><path d="M43 26l-7 2.5" stroke-width="2"/><circle cx="25" cy="32" r="2.6" fill="currentColor" stroke="none"/><circle cx="39" cy="32" r="2.6" fill="currentColor" stroke="none"/><path d="M27 45q5-4 10 0" stroke-width="2"/>',
    '<g fill="currentColor" stroke="none"><circle cx="25" cy="28.5" r="2.7"/><circle cx="39" cy="28.5" r="2.7"/><path d="M21.5 36q10.5 3.5 21 0-1 11-10.5 11T21.5 36Z"/></g><path d="M28.7 37.4q3.2.6 6.6 0l-.5 6.3h-5.5Z" fill="#fff9e8" stroke="none"/>',
  ],
};

const ICONS = {
  brand: '<svg viewBox="0 0 42 37" width="24" height="24"><path d="M4 23 22 5M11 31 32 10m-9 21 15-15" fill="none" stroke="currentColor" stroke-width="6.6" stroke-linecap="round"/></svg>',
  qq: '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="#17191d" stroke="#f8f8f8" stroke-width=".15" d="M13.39 7.805c-.042-.605-.157-1.33-.468-1.758.3-3.824-2.3-6.086-4.924-6.047-2.624.043-5.223 2.223-4.923 6.047-.31.428-.427 1.15-.466 1.758-.77 1.18-1.62 2.98-.673 4.717.482-.21.87-.666.997-1.23.367.9.903 1.753 1.625 2.41-1.035.202-1.77.69-1.745 1.222.03.656 1.203 1.137 2.617 1.07 1.177-.057 2.15-.47 2.427-.988.03.004.253.004.283 0 .276.52 1.25.934 2.427.988 1.414.064 2.587-.414 2.617-1.07.024-.533-.71-1.02-1.744-1.22.723-.66 1.26-1.51 1.625-2.41.127.564.514 1.02.996 1.23.943-1.736.094-3.537-.674-4.717h-.002v-.002z"/><path fill="#ffb426" d="M4.56 13.7c-1.035.202-1.77.69-1.745 1.222.03.656 1.203 1.137 2.617 1.07 1.177-.057 2.15-.47 2.427-.988-.98-.04-2.32-.54-3.299-1.304z M11.44 13.7c1.035.202 1.77.69 1.745 1.222-.03.656-1.203 1.137-2.617 1.07-1.177-.057-2.15-.47-2.427-.988.98-.04 2.32-.54 3.299-1.304z"/><path fill="#fff" d="M9.32 2.512c.52.016.924.65.9 1.416-.025.766-.467 1.373-.986 1.355-.52-.018-.92-.648-.897-1.416.023-.765.466-1.37.983-1.355zm-2.722-.086c.536-.02.99.607 1.016 1.398.025.79-.39 1.445-.925 1.46-.535.02-.99-.606-1.015-1.397-.025-.79.388-1.446.923-1.46z M7.998 14.619c-2.435-.007-4.84-1.93-3.783-5.724.146.08.303.152.468.225-.034.476-.137 2.02-.093 2.265.05.295 1.62.516 1.76.412.124-.09.11-1.605.093-2.146.502.095 1.028.147 1.555.147 1.413.002 2.82-.387 3.783-.9 1.06 3.792-1.346 5.73-3.782 5.722z"/><path fill="#ea263e" d="M3.25 6.45C4.3 7.48 6.3 8.13 8 8.13c1.85 0 3.84-.69 4.77-1.62l.35 1.43c-.8 1.08-2.98 1.82-5.12 1.82-.51 0-.98-.04-1.53-.14l.02 2.15c-.29.28-1.57.06-1.85-.24l.05-2.41c-.73-.29-1.38-.71-1.8-1.13z"/><path fill="#ffb426" d="M4.94 6.164c.07-.31 1.917-.686 3.058-.69 1.143-.007 2.988.382 3.06.69.046.227-.966 1.012-1.604 1.266-.615.24-.753.582-1.455.582-.7 0-.84-.34-1.453-.582-.64-.254-1.652-1.04-1.607-1.266z"/></svg>',
  google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.7h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285F4"/><path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" fill="#34A853"/><path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1A10 10 0 0 0 2 12c0 1.6.4 3.1 1.1 4.6z" fill="#FBBC05"/><path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z" fill="#EA4335"/></svg>',
  '163': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="4" fill="#D92828"/><path d="m3 7 7.5 5.4a2.5 2.5 0 0 0 3 0L21 7" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
  chevRight: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  back: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7M19 12H5"/></svg>',
  eye: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
};

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function normalizeEmail(raw, screen) {
  const v = raw.trim();
  if (!v) return '';
  if (screen === 'qq' && !v.includes('@')) return v + '@qq.com';
  if (screen === '163' && !v.includes('@')) return v + '@163.com';
  return v;
}

function isValidEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

function errorMessage(caught) {
  const err = caught || {};
  const details = (String(err.code || '') + ' ' + String(err.message || '')).toLowerCase();
  if (err.status === 429 || /rate.limit|too many/.test(details)) return '操作过于频繁，请稍后再试。';
  if (/otp_expired|invalid.*otp|token has expired/.test(details)) return '验证码有误或已过期，请使用最新邮件中的验证码。';
  if (/invalid.credentials|invalid login/.test(details)) return '邮箱或密码不正确，请重新输入，或找回密码。';
  if (/email.not.confirmed/.test(details)) return '请先打开注册确认邮件，完成邮箱验证。';
  if (/weak.password|password should be/.test(details)) return '密码强度不足，请使用至少 6 位密码。';
  if (/already.registered/.test(details)) return '请查看注册确认邮件。已有账号也可以直接登录或找回密码。';
  if (/fetch|network/.test(details)) return '暂时无法连接登录服务，请检查网络后重试。';
  return err.message || '操作未完成，请稍后重试。';
}

async function loadSupabaseSdk() {
  const urls = [
    'https://esm.sh/@supabase/supabase-js@2',
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm',
  ];
  let lastErr = null;
  for (const url of urls) {
    try {
      const mod = await import(url);
      if (mod && typeof mod.createClient === 'function') return mod.createClient;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('无法加载账号服务 SDK');
}

function buildOrbitHtml() {
  const renderRing = (name, faces) => {
    const items = faces.map((svg, index) => {
      const angle = (index * 2 * Math.PI) / faces.length;
      const left = (50 + 50 * Math.cos(angle)).toFixed(3);
      const top = (50 + 50 * Math.sin(angle)).toFixed(3);
      return `<div class="auth-bean" style="left:${left}%;top:${top}%"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#F4B72A"/><g color="#2a2018" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${svg}</g></svg></div>`;
    }).join('');
    return `<div class="auth-orbit auth-orbit--${name}">${items}</div>`;
  };
  return `<div class="auth-orbit-frame"><div class="auth-orbits">${renderRing('outer', ORBIT_FACES.outer)}${renderRing('inner', ORBIT_FACES.inner)}<div class="auth-art-name">轻练<span>.</span></div></div></div>`;
}

function attachParticles(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  let dots = [];
  const active = new Set();
  let pointer = null;
  let width = 0, height = 0, dpr = 1, frame = 0, lastTime = 0;

  function draw(left = 0, top = 0, right = width, bottom = height) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();
    ctx.clearRect(left, top, right - left, bottom - top);
    ctx.beginPath();
    for (const d of dots) {
      if (d.x < left - 6 || d.x > right + 6 || d.y < top - 6 || d.y > bottom + 6) continue;
      const radius = 2.55;
      if (active.has(d)) {
        const angle = Math.atan2(d.vy, d.vx);
        const stretch = Math.min(2.2, 1 + Math.hypot(d.vx, d.vy) * 0.1);
        ctx.moveTo(d.x + Math.cos(angle) * radius * stretch, d.y + Math.sin(angle) * radius * stretch);
        ctx.ellipse(d.x, d.y, radius * stretch, radius / Math.sqrt(stretch), angle, 0, tau);
      } else {
        ctx.moveTo(d.x + radius, d.y);
        ctx.arc(d.x, d.y, radius, 0, tau);
      }
    }
    ctx.fill();
    ctx.restore();
  }

  function setColor() {
    ctx.fillStyle = getComputedStyle(canvas).color;
    draw();
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    pointer = null;
    for (const d of active) {
      d.x = d.homeX; d.y = d.homeY; d.vx = 0; d.vy = 0;
    }
    active.clear();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const pr = Math.min(2, window.devicePixelRatio || 1);
    if (!rect.width || !rect.height || (rect.width === width && rect.height === height && pr === dpr)) return;
    stop();
    width = rect.width;
    height = rect.height;
    dpr = pr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const step = Math.max(19, Math.sqrt((width * height) / 5000));
    const rowStep = (step * Math.sqrt(3)) / 2;
    dots = [];
    for (let row = 0; row * rowStep < height + rowStep; row++) {
      const y = row * rowStep;
      for (let x = ((row % 2) * step) / 2; x < width + step; x += step) {
        dots.push({ x, y, homeX: x, homeY: y, vx: 0, vy: 0 });
      }
    }
    setColor();
  }

  function tick(time) {
    frame = 0;
    const dt = lastTime ? Math.min((time - lastTime) / (1000 / 60), 2) : 1;
    lastTime = time;
    const damping = 0.83 ** dt;
    let moving = false;
    let left = width, top = height, right = 0, bottom = 0;
    for (const d of active) {
      const px = d.x, py = d.y;
      if (pointer) {
        const dx = d.x - pointer.x, dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 94 && dist > 0.01) {
          const push = ((1 - dist / 94) ** 2 * 8 * dt) / dist;
          d.vx += dx * push;
          d.vy += dy * push;
        }
      }
      d.vx = (d.vx + (d.homeX - d.x) * 0.055 * dt) * damping;
      d.vy = (d.vy + (d.homeY - d.y) * 0.055 * dt) * damping;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (Math.abs(d.x - px) + Math.abs(d.y - py) > 0.012) moving = true;
      if (Math.abs(d.x - d.homeX) + Math.abs(d.y - d.homeY) + Math.abs(d.vx) + Math.abs(d.vy) < 0.08) {
        d.x = d.homeX; d.y = d.homeY; d.vx = 0; d.vy = 0;
        active.delete(d);
      }
      left = Math.min(left, px, d.x); right = Math.max(right, px, d.x);
      top = Math.min(top, py, d.y); bottom = Math.max(bottom, py, d.y);
    }
    if (left <= right && top <= bottom) draw(Math.floor(left) - 7, Math.floor(top) - 7, Math.ceil(right) + 7, Math.ceil(bottom) + 7);
    if (moving || (!pointer && active.size)) frame = requestAnimationFrame(tick);
    else lastTime = 0;
  }

  function wake() {
    if (!frame && active.size && !motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function loc(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  const onMove = e => {
    if (!e.isPrimary || motion.matches || document.hidden) return;
    pointer = loc(e);
    for (const d of dots) {
      if (Math.abs(d.x - pointer.x) <= 94 && Math.abs(d.y - pointer.y) <= 94) active.add(d);
    }
    wake();
  };
  const onLeave = () => { pointer = null; wake(); };
  const onUp = e => { if (e.pointerType !== 'mouse') onLeave(); };
  const onDown = e => {
    if (!e.isPrimary || e.button !== 0 || motion.matches || document.hidden) return;
    const p = loc(e);
    for (const d of dots) {
      const dx = d.x - p.x, dy = d.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01 && dist < 158) {
        const imp = ((1 - dist / 158) * 27) / dist;
        d.vx += dx * imp;
        d.vy += dy * imp;
        active.add(d);
      }
    }
    wake();
  };

  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  canvas.addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointercancel', onLeave);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerdown', onDown, { passive: true });
  return () => {
    stop();
    ro.disconnect();
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    canvas.removeEventListener('pointercancel', onLeave);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointerdown', onDown);
  };
}

// 登录界面控制器
function createAuthUI(root) {
  let screen = 'choose';
  let method = 'password'; // password | code
  let email = '';
  let password = '';
  let confirmation = '';
  let code = '';
  let sent = false;
  let sending = false;
  let remaining = 0;
  let cooldownTimer = null;
  let status = 'idle'; // idle | busy | success
  let error = '';
  let info = '';
  let googleEnabled = null;
  let showPwd = false;
  let showPwd2 = false;
  let cleanupParticles = null;

  function clearCooldown() {
    if (cooldownTimer) { clearInterval(cooldownTimer); cooldownTimer = null; }
    remaining = 0;
  }

  function startCooldown(sec = 60) {
    clearCooldown();
    remaining = sec;
    cooldownTimer = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      if (remaining === 0) clearCooldown();
      updateDynamicControls();
    }, 1000);
  }

  async function detectGoogle() {
    try {
      const res = await fetch(new URL('/auth/v1/settings', SUPABASE_URL), {
        headers: { apikey: SUPABASE_ANON_KEY },
      });
      if (res.ok) {
        const json = await res.json();
        googleEnabled = json?.external?.google === true;
      }
    } catch {}
  }

  function navigate(next) {
    screen = next;
    error = '';
    info = '';
    code = '';
    sent = false;
    status = 'idle';
    if (next === 'qq' || next === '163' || next === 'gmail' || next === 'email') {
      method = 'password';
    }
    renderStage();
  }

  function ensureShell() {
    if (root.querySelector('.sugar-auth')) return;
    root.innerHTML = `
      <main class="sugar-auth">
        <canvas class="auth-particle-canvas" aria-hidden="true"></canvas>
        <div class="auth-shell">
          <aside class="auth-art" aria-hidden="true">${buildOrbitHtml()}</aside>
          <section class="auth-panel" aria-label="账号登录"></section>
        </div>
      </main>`;
    cleanupParticles?.();
    cleanupParticles = attachParticles(root.querySelector('.auth-particle-canvas'));
  }

  function currentAddress() {
    return normalizeEmail(email, screen);
  }

  function canConfirmSignIn() {
    const addr = currentAddress();
    if (!isValidEmail(addr) || sending || status !== 'idle') return false;
    return method === 'code' ? code.length === 6 : password.length > 0;
  }

  function updateDynamicControls() {
    const panel = root.querySelector('.auth-panel');
    if (!panel) return;
    const addr = currentAddress();
    const valid = isValidEmail(addr);

    const emailWrap = panel.querySelector('.u434');
    if (emailWrap) {
      const state = !email.trim() ? '' : valid ? 'ok' : 'error';
      emailWrap.dataset.state = state;
      const hint = emailWrap.querySelector('.u434-hint');
      if (hint) {
        hint.textContent = !email.trim()
          ? (screen === 'qq' ? '直接输入 QQ 号会自动补全 @qq.com' : screen === '163' ? '直接输入用户名会自动补全 @163.com' : '')
          : valid ? (addr !== email.trim() ? `将使用 ${addr}` : '邮箱格式正确') : '请输入有效的邮箱地址';
      }
    }

    const sendBtn = panel.querySelector('[data-auth="sendCode"]');
    if (sendBtn) {
      sendBtn.disabled = sending || remaining > 0 || !valid || status !== 'idle';
      sendBtn.textContent = sending ? '正在发送…' : remaining ? `${remaining} 秒后可重发` : sent ? '重新发送验证码' : '发送验证码';
    }

    const slide = panel.querySelector('.sign-slide');
    if (slide) {
      const disabled = !canConfirmSignIn();
      slide.dataset.disabled = String(disabled);
      slide.dataset.status = status;
      const thumb = slide.querySelector('.sign-slide__thumb');
      if (thumb) {
        thumb.disabled = disabled;
        thumb.innerHTML = status === 'success' ? ICONS.check : status === 'busy' ? '<i class="auth-spin" aria-hidden="true"></i>' : ICONS.arrowRight;
      }
      const resEl = slide.querySelector('.sign-slide__result');
      if (resEl) {
        resEl.textContent = status === 'busy' ? (method === 'code' ? '正在验证验证码…' : '正在验证密码…') : status === 'success' ? '登录成功' : '';
      }
    }

    const submitBtn = panel.querySelector('[data-auth="primarySubmit"]');
    if (submitBtn) {
      submitBtn.disabled = status !== 'idle' || (screen !== 'recovery' && remaining > 0);
      submitBtn.textContent = status !== 'idle'
        ? '处理中…'
        : screen === 'recovery' ? '保存新密码'
        : remaining ? `${remaining} 秒后可重试`
        : screen === 'signup' ? '注册账号'
        : '发送重置邮件';
    }
  }

  function bindSlide(slideEl) {
    const track = slideEl.querySelector('.sign-slide__track');
    const thumb = slideEl.querySelector('.sign-slide__thumb');
    if (!track || !thumb) return;
    let dragging = false;
    let startX = 0;
    let maxTravel = 1;
    let progress = 0;

    const setProgress = p => {
      progress = Math.max(0, Math.min(1, p));
      slideEl.style.setProperty('--slide-progress', String(progress));
    };

    thumb.addEventListener('pointerdown', e => {
      if (slideEl.dataset.disabled === 'true' || status !== 'idle') return;
      dragging = true;
      slideEl.dataset.dragging = 'true';
      startX = e.clientX;
      maxTravel = Math.max(1, track.getBoundingClientRect().width - 60);
      thumb.setPointerCapture(e.pointerId);
    });

    thumb.addEventListener('pointermove', e => {
      if (!dragging) return;
      setProgress((e.clientX - startX) / maxTravel);
    });

    const finish = () => {
      if (!dragging) return;
      dragging = false;
      slideEl.dataset.dragging = 'false';
      if (progress >= 0.82) {
        setProgress(1);
        void submitForm();
      } else {
        setProgress(0);
      }
    };

    thumb.addEventListener('pointerup', finish);
    thumb.addEventListener('pointercancel', finish);
    thumb.addEventListener('keydown', e => {
      if (slideEl.dataset.disabled === 'true' || status !== 'idle') return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        setProgress(1);
        void submitForm();
      }
    });
  }

  async function sendCode() {
    const addr = currentAddress();
    if (!isValidEmail(addr) || sending || remaining > 0) return;
    sending = true;
    error = '';
    info = '';
    updateDynamicControls();
    try {
      const { error: err } = await supabase.auth.signInWithOtp({
        email: addr,
        options: { shouldCreateUser: false, emailRedirectTo: window.location.origin + window.location.pathname },
      });
      if (err && err.code !== 'user_not_found' && err.message !== 'Signups not allowed for otp') throw err;
      sent = true;
      code = '';
      info = `验证码已发送至 ${addr}，请查收邮件（未注册邮箱不会收到邮件）。`;
      startCooldown(60);
    } catch (caught) {
      error = errorMessage(caught);
    } finally {
      sending = false;
      renderStage();
    }
  }

  async function submitForm(ev) {
    ev?.preventDefault();
    if (status !== 'idle') return;
    const addr = currentAddress();
    const isSignIn = ['qq', 'gmail', '163', 'email'].includes(screen);
    error = '';
    info = '';

    if (screen !== 'recovery' && !isValidEmail(addr)) {
      error = '请输入有效的邮箱地址。';
      renderStage();
      return;
    }
    if (screen === 'recovery') {
      if (password.length < 6) { error = '新密码至少需要 6 位。'; renderStage(); return; }
      if (password !== confirmation) { error = '两次输入的密码不一致。'; renderStage(); return; }
    } else if (screen === 'signup' && password.length < 6) {
      error = '密码至少需要 6 位。';
      renderStage();
      return;
    } else if (isSignIn && method === 'password' && !password) {
      error = '请输入密码。';
      renderStage();
      return;
    } else if (isSignIn && method === 'code' && code.length !== 6) {
      error = '请输入 6 位邮箱验证码。';
      renderStage();
      return;
    }

    status = 'busy';
    updateDynamicControls();
    try {
      if (screen === 'recovery') {
        const { error: err } = await supabase.auth.updateUser({ password });
        if (err) throw err;
        passwordRecovery = false;
        status = 'success';
        updateDynamicControls();
        setTimeout(() => hideAuth(), 500);
      } else if (screen === 'forgot') {
        const { error: err } = await supabase.auth.resetPasswordForEmail(addr, {
          redirectTo: window.location.origin + window.location.pathname,
        });
        if (err) throw err;
        info = '如果该邮箱已注册，我们已发送密码重置邮件，请查收。';
        startCooldown(60);
        status = 'idle';
        renderStage();
      } else if (screen === 'signup') {
        const { data, error: err } = await supabase.auth.signUp({
          email: addr,
          password,
          options: { emailRedirectTo: window.location.origin + window.location.pathname },
        });
        if (err) throw err;
        if (data.session) {
          status = 'success';
          updateDynamicControls();
          setTimeout(() => applySession(data.session), 450);
        } else {
          screen = 'email';
          method = 'password';
          status = 'idle';
          info = '请查看注册确认邮件，确认后即可使用该邮箱和密码登录。';
          renderStage();
        }
      } else if (method === 'code') {
        const { data, error: err } = await supabase.auth.verifyOtp({ email: addr, token: code, type: 'email' });
        if (err) throw err;
        if (!data.session) throw new Error('无法建立登录会话，请重新验证。');
        status = 'success';
        updateDynamicControls();
        setTimeout(() => applySession(data.session), 450);
      } else {
        const { data, error: err } = await supabase.auth.signInWithPassword({ email: addr, password });
        if (err) throw err;
        status = 'success';
        updateDynamicControls();
        setTimeout(() => applySession(data.session), 450);
      }
    } catch (caught) {
      status = 'idle';
      error = errorMessage(caught);
      renderStage();
    }
  }

  function renderStage() {
    ensureShell();
    const panel = root.querySelector('.auth-panel');
    const activeScreen = passwordRecovery ? 'recovery' : screen;
    const isChoose = activeScreen === 'choose';
    const isSignIn = ['qq', 'gmail', '163', 'email'].includes(activeScreen);
    const isCode = isSignIn && method === 'code';

    let bodyHtml = '';
    if (isChoose) {
      const googleLabel = googleEnabled === false ? '使用 Gmail 邮箱登录' : '使用 Google 账号登录';
      bodyHtml = `
        <div class="auth-providers">
          <div class="auth-choice-row" style="--i:0"><div><button class="auth-choice auth-provider" type="button" data-provider="qq">${ICONS.qq}<span>使用 QQ 邮箱登录</span>${ICONS.chevRight}</button></div></div>
          <div class="auth-choice-row" style="--i:1"><div><button class="auth-choice auth-provider" type="button" data-provider="google">${ICONS.google}<span>${googleLabel}</span>${ICONS.chevRight}</button></div></div>
          <div class="auth-choice-row" style="--i:2"><div><button class="auth-choice auth-provider" type="button" data-provider="163">${ICONS['163']}<span>使用 163 邮箱登录</span>${ICONS.chevRight}</button></div></div>
        </div>
        <div class="auth-or">或</div>
        <button type="button" class="auth-choice auth-mail" data-route="email">${ICONS.mail}<span>输入邮箱登录</span>${ICONS.chevRight}</button>
        ${error ? `<p class="auth-message" role="alert">${escHtml(error)}</p>` : ''}
        <p class="auth-signup">还没有账号？ <button type="button" data-route="signup">创建账号</button></p>
      `;
    } else {
      const placeholder = activeScreen === 'qq' ? 'QQ 号或完整 QQ 邮箱' : activeScreen === '163' ? '用户名或完整 163 邮箱' : activeScreen === 'gmail' ? 'name@gmail.com' : 'name@example.com';
      const emailField = activeScreen === 'recovery' ? '' : `
        <div class="u434" data-state="">
          <label for="qlEmailInput">邮箱</label>
          <div class="u434-field">
            <input id="qlEmailInput" type="email" autocomplete="email" placeholder="${placeholder}" value="${escHtml(email)}" ${status !== 'idle' ? 'disabled' : ''}>
            <span class="u434-icons" aria-hidden="true">
              <svg class="u434-valid" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>
              <svg class="u434-invalid" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </span>
          </div>
          <p class="u434-hint"></p>
        </div>`;

      const methodTabs = !isSignIn ? '' : `
        <div class="auth-methods" role="group" aria-label="邮箱登录方式">
          <button type="button" data-method="code" aria-pressed="${method === 'code'}">邮箱验证码</button>
          <button type="button" data-method="password" aria-pressed="${method === 'password'}">账号密码</button>
        </div>`;

      let secretPart = '';
      if (isCode) {
        const boxes = Array.from({ length: 6 }, (_, i) => {
          const ch = code[i] || '';
          const active = i === Math.min(code.length, 5) ? ' is-active' : '';
          return `<span class="u406-box${active}">${escHtml(ch)}</span>`;
        }).join('');
        secretPart = `
          ${sent ? `<div class="u406" data-status="${status === 'success' ? 'success' : 'idle'}"><label for="qlOtpInput">6 位邮箱验证码</label><div class="u406-track"><input id="qlOtpInput" class="u406-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="${escHtml(code)}"><div class="u406-boxes">${boxes}</div></div></div>` : ''}
          <button type="button" data-auth="sendCode" class="${sent ? 'auth-resend' : 'auth-primary'}">发送验证码</button>
        `;
      } else if (activeScreen !== 'forgot') {
        secretPart = `
          <div class="auth-password">
            <label for="qlPwdInput">${activeScreen === 'recovery' ? '新密码' : '密码'}</label>
            <div>
              <input id="qlPwdInput" type="${showPwd ? 'text' : 'password'}" autocomplete="${activeScreen === 'signup' || activeScreen === 'recovery' ? 'new-password' : 'current-password'}" placeholder="${activeScreen === 'signup' || activeScreen === 'recovery' ? '至少 6 位密码' : '请输入密码'}" value="${escHtml(password)}">
              <button type="button" data-toggle-pwd="1" aria-label="切换密码可见">${showPwd ? ICONS.eyeOff : ICONS.eye}</button>
            </div>
          </div>
          ${activeScreen === 'recovery' ? `
          <div class="auth-password">
            <label for="qlPwdInput2">确认新密码</label>
            <div>
              <input id="qlPwdInput2" type="${showPwd2 ? 'text' : 'password'}" autocomplete="new-password" placeholder="再次输入新密码" value="${escHtml(confirmation)}">
              <button type="button" data-toggle-pwd="2" aria-label="切换密码可见">${showPwd2 ? ICONS.eyeOff : ICONS.eye}</button>
            </div>
          </div>` : ''}
        `;
      }

      const actionPart = isSignIn
        ? `${(!isCode || sent) ? `
          <div class="sign-slide" data-disabled="true" data-status="${status}" data-dragging="false">
            <div class="sign-slide__track">
              <div class="sign-slide__fill"></div>
              <span class="sign-slide__label">向右滑动以登录</span>
              <span class="sign-slide__result"></span>
              <button type="button" class="sign-slide__thumb" aria-label="向右滑动以登录">${ICONS.arrowRight}</button>
            </div>
          </div>` : ''}
          ${method === 'password' ? '<button type="button" class="auth-forgot" data-route="forgot">忘记密码？</button>' : ''}`
        : `<button type="submit" data-auth="primarySubmit" class="auth-primary">提交</button>`;

      bodyHtml = `
        <form id="qlAuthForm" novalidate>
          ${emailField}
          ${methodTabs}
          ${secretPart}
          ${error ? `<p class="auth-message" role="alert">${escHtml(error)}</p>` : ''}
          ${info ? `<p class="auth-note" role="status">${escHtml(info)}</p>` : ''}
          ${actionPart}
        </form>
      `;
    }

    panel.innerHTML = `
      ${!isChoose && !passwordRecovery ? `<button class="auth-back" type="button" data-back="1">${ICONS.back} ${activeScreen === 'forgot' ? '返回邮箱登录' : '其他登录方式'}</button>` : ''}
      <div class="auth-stage">
        <header>
          <div class="auth-brand-mark">${ICONS.brand}</div>
          <h1>${TITLES[activeScreen] || '登录轻练'}</h1>
          ${isChoose ? '<p>使用 Sugar 账号登录，自动同步你的个人训练计划与记录</p>' : ''}
        </header>
        ${bodyHtml}
      </div>`;

    // Bind events
    panel.querySelector('[data-back]')?.addEventListener('click', () => {
      navigate(activeScreen === 'forgot' ? 'email' : 'choose');
    });

    panel.querySelectorAll('[data-route]').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.route));
    });

    panel.querySelectorAll('[data-provider]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const p = btn.dataset.provider;
        if (p === 'google') {
          if (googleEnabled === null) await detectGoogle();
          if (googleEnabled) {
            try {
              const { error: err } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: { redirectTo: window.location.origin + window.location.pathname },
              });
              if (err) throw err;
              return;
            } catch (caught) {
              error = errorMessage(caught);
              renderStage();
              return;
            }
          }
          navigate('gmail');
        } else {
          navigate(p);
        }
      });
    });

    panel.querySelectorAll('[data-method]').forEach(btn => {
      btn.addEventListener('click', () => {
        method = btn.dataset.method;
        error = '';
        info = '';
        renderStage();
      });
    });

    const emailInput = panel.querySelector('#qlEmailInput');
    if (emailInput) {
      emailInput.addEventListener('input', e => {
        email = e.target.value;
        error = '';
        updateDynamicControls();
      });
      emailInput.addEventListener('blur', () => {
        const norm = currentAddress();
        if (norm && norm !== email) {
          email = norm;
          emailInput.value = norm;
          updateDynamicControls();
        }
      });
    }

    const pwdInput = panel.querySelector('#qlPwdInput');
    if (pwdInput) {
      pwdInput.addEventListener('input', e => {
        password = e.target.value;
        error = '';
        updateDynamicControls();
      });
      pwdInput.addEventListener('keydown', e => {
        if (e.key === 'Enter' && isSignIn && canConfirmSignIn()) {
          e.preventDefault();
          void submitForm();
        }
      });
    }

    const pwdInput2 = panel.querySelector('#qlPwdInput2');
    if (pwdInput2) {
      pwdInput2.addEventListener('input', e => {
        confirmation = e.target.value;
        error = '';
        updateDynamicControls();
      });
    }

    panel.querySelectorAll('[data-toggle-pwd]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.togglePwd === '1') showPwd = !showPwd;
        else showPwd2 = !showPwd2;
        renderStage();
      });
    });

    const otpInput = panel.querySelector('#qlOtpInput');
    if (otpInput) {
      otpInput.addEventListener('input', e => {
        code = e.target.value.replace(/\D/g, '').slice(0, 6);
        e.target.value = code;
        const boxes = panel.querySelectorAll('.u406-box');
        boxes.forEach((box, idx) => {
          box.textContent = code[idx] || '';
          box.classList.toggle('is-active', idx === Math.min(code.length, 5));
        });
        updateDynamicControls();
      });
    }

    panel.querySelector('[data-auth="sendCode"]')?.addEventListener('click', () => void sendCode());
    panel.querySelector('#qlAuthForm')?.addEventListener('submit', e => void submitForm(e));

    const slideEl = panel.querySelector('.sign-slide');
    if (slideEl) bindSlide(slideEl);

    updateDynamicControls();
  }

  function show() {
    document.body.classList.add('ql-auth-locked');
    root.hidden = false;
    void detectGoogle();
    renderStage();
  }

  function hide() {
    document.body.classList.remove('ql-auth-locked');
    root.hidden = true;
    cleanupParticles?.();
    cleanupParticles = null;
  }

  return { show, hide, renderStage };
}

let ui = null;

function notifyListeners() {
  for (const cb of listeners) {
    try { cb(currentSession); } catch (e) { console.error('[QinglianAuth]', e); }
  }
}

function hideAuth() {
  ui?.hide();
}

function applySession(session) {
  const prevId = currentSession?.user?.id || null;
  const nextId = session?.user?.id || null;
  currentSession = session || null;
  if (currentSession && !passwordRecovery) {
    ui?.hide();
  } else {
    ui?.show();
  }
  if (prevId !== nextId) {
    lastSavedJson = '';
    syncState = currentSession ? 'idle' : 'offline';
    notifyListeners();
  }
}

async function loadRemoteData() {
  if (!supabase || !currentSession?.user?.id) return null;
  syncState = 'syncing';
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('data, updated_at')
      .eq('user_id', currentSession.user.id)
      .maybeSingle();
    if (error) {
      if (error.code === '42P01' || error.code === 'PGRST205') {
        syncState = 'no-table';
      } else {
        syncState = 'offline';
      }
      return null;
    }
    syncState = 'synced';
    if (data?.data && typeof data.data === 'object' && Object.keys(data.data).length > 0) {
      lastSavedJson = JSON.stringify(data.data);
      return data.data;
    }
    return null;
  } catch {
    syncState = 'offline';
    return null;
  }
}

function scheduleSave(dbObj) {
  if (!supabase || !currentSession?.user?.id) return;
  const serialized = JSON.stringify(dbObj);
  if (serialized === lastSavedJson) return;
  if (saveTimer) clearTimeout(saveTimer);
  syncState = 'syncing';
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    if (!currentSession?.user?.id) return;
    try {
      const { error } = await supabase
        .from(TABLE_NAME)
        .upsert(
          { user_id: currentSession.user.id, data: dbObj, updated_at: new Date().toISOString() },
          { onConflict: 'user_id' }
        );
      if (error) {
        syncState = (error.code === '42P01' || error.code === 'PGRST205') ? 'no-table' : 'offline';
      } else {
        lastSavedJson = serialized;
        syncState = 'synced';
      }
    } catch {
      syncState = 'offline';
    }
  }, 800);
}

function getSyncLabel() {
  if (syncState === 'synced') return '云端已同步';
  if (syncState === 'syncing') return '正在同步云端…';
  if (syncState === 'no-table') return '仅本地保存（待在 Supabase 执行建表 SQL）';
  if (syncState === 'offline') return '离线模式（仅本地保存）';
  return '已登录';
}

async function signOut() {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  if (supabase) {
    try { await supabase.auth.signOut(); } catch {}
  }
  passwordRecovery = false;
  applySession(null);
}

async function init() {
  const root = document.getElementById('qlAuthRoot');
  if (!root) return;
  ui = createAuthUI(root);

  try {
    const createClient = await loadSupabaseSdk();
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });

    const { data } = await supabase.auth.getSession();
    currentSession = data.session || null;

    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        passwordRecovery = true;
        currentSession = session || null;
        ui.show();
        return;
      }
      if (event === 'SIGNED_OUT') {
        passwordRecovery = false;
      }
      applySession(session);
    });

    if (currentSession && !passwordRecovery) {
      ui.hide();
      notifyListeners();
    } else {
      ui.show();
    }
  } catch (err) {
    root.innerHTML = `<main class="sugar-auth"><div class="ql-auth-loading"><p>无法连接账号服务：${escHtml(err?.message || '请检查网络')}</p><button class="auth-primary" style="max-width:200px" onclick="location.reload()">重试</button></div></main>`;
  }
}

window.QinglianAuth = {
  getUser: () => currentSession?.user || null,
  getStorageKey: () => currentSession?.user?.id ? `qinglian_four_day_v2_${currentSession.user.id}` : 'qinglian_four_day_v2_guest',
  getSyncLabel,
  loadRemoteData,
  scheduleSave,
  signOut,
  onSessionChange(cb) {
    listeners.add(cb);
    if (currentSession) cb(currentSession);
    return () => listeners.delete(cb);
  },
};

init();
