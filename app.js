import { SUPABASE_URL, SUPABASE_KEY, BUCKET } from './config.js';
import { LivePreviews, previewUrl } from './live-previews.js?v=sugar-vault-3';
import { cardDemo, demoHint, mountCardDemo, mountCoverPreview } from './card-demos.js?v=4';
import { Panorama } from './panorama.js?v=9';
import { ArcCoverflow } from './arc-coverflow.js?v=7';
import { DissolveCarousel } from './dissolve-carousel.js?v=10';
import { CompactGallery } from './compact-gallery.js?v=23';
import { compactArtwork } from './compact-artwork.js?v=24';
import { ScreenRoomViewer } from './screen-room-viewer.js?v=motion-3';
import { arrange, changeTheme, changeView, dismissSheet, expandSheet, translatePage } from './motion.js?v=4';
import { enhanceCatalogPreview } from './catalog-preview.js?v=2';
import { mountThemeSwitch } from './theme-switch.js?v=1';
import { mountLanguagePicker } from './language-picker.js?v=2';
import { workPasswordLabels, openWorkPasswordSettings } from './work-password-admin.js';
import ko from './locales/ko-ui.js?v=work-passwords';
import ja from './locales/ja-ui.js?v=work-passwords';
import es from './locales/es-ui.js?v=work-passwords';

const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const UI = {
  ko, ja, es,
  zh: {
    title: 'Sugar 的仓库', carouselRole: '轮播',
    description: 'SugarV 的交互作品、设计实验与开源收藏。', languageError: '未能加载该语言，请重试。',
    demo: { drag: '拖动', click: '点击', tap: '触碰', hover: '悬停', scenes: ['日落', '夜景', '集市'], harbor: '切换柑橘港场景', earth: '拖动或使用左右方向键旋转地球', jolly: '移动指针或轻触，让 Jolly 看向你', particles: '移动指针或轻触拨开粒子', next: '下一张预览图' },
    officialDocs: '官方文档', simulation: '离散事件仿真', materials: '材质', physicsMetadata: '物理元数据', nvidiaAssets: 'NVIDIA OpenUSD 资产',
    rednoteProfile: 'SugarV 的小红书主页（在新标签页打开）',
    githubProfile: 'SugarV 的 GitHub 主页（在新标签页打开）',
    works: '作品', categories: '作品分类',
    viewMode: '作品展示方式', gridView: '网格展示', panoramaView: '全景展示', arcView: '弧形展示', dissolveView: '粒子展示', compactView: '小卡片展示', screenRoom: '环幕展厅',
    arcRegion: '弧形作品画廊', cardActions: '作品操作',
    dissolveRegion: '粒子作品轮播', dissolvePrevious: '上一件作品', dissolveNext: '下一件作品',
    dissolveDesktopHelp: '拖动、横向滚动或按方向键切换', dissolveTouchHelp: '左右滑动切换',
    panoramaRegion: '全景作品画廊', panoramaShow: '查看作品', panoramaDetails: '查看详情',
    search: '搜索作品', clear: '清空搜索', showAll: '查看全部作品',
    noResults: '没有找到匹配的作品', noSaved: '还没有收藏作品',
    savedWork: '收藏作品', bookmark: '收藏', unsave: '取消收藏',
    pin: '置顶', pinned: '已置顶', unpin: '取消置顶', unpinned: '已取消置顶',
    pinSessionOnly: '本次浏览有效，未能保存设置',
    darkMode: '深色模式', dark: '切换深色模式', light: '切换浅色模式',
    preview: '实时预览', film: '视频', draft: '草稿', resource: '资源',
    passwordRequired: '需要密码', enterPassword: '输入密码', unlock: '解锁', checkingPassword: '验证中…',
    workPasswordHint: title => `输入密码即可查看「${title}」。`, passwordRateLimit: '尝试次数过多，请稍后再试。',
    passwordEmpty: '请输入密码', passwordIncorrect: '密码不正确，请重试', passwordUnavailable: '暂时无法验证，请刷新后重试',
    coverToggle: '切换实时预览和封面', inlinePreview: '互动预览', inlineCover: '返回封面',
    previewLoading: '正在加载预览…', previewUnavailable: '预览暂不可用',
    filters: { all: '全部', '3d': '3D 场景', '2d': '2D 交互', video: '视频', factory: '工厂模型设计', other: '其它' },
    status: { live: '已上线', wip: '制作中', idea: '点子' },
    count: n => `${n} 件作品`, play: '去玩', open: '在线体验', view: '查看', openResource: '查看资源', source: '源码', watch: '观看', openVideo: '新窗口播放', tutorial: '教程',
    downloadHtml: '下载 HTML', downloadSourceZip: '下载源码 ZIP',
    type: '类型', tech: '技术', host: '托管', year: '年份', close: '关闭', details: '查看详情：',
    add: '导入新创意',
    offline: '暂时无法加载作品，请检查网络后重试。', retryCatalog: '重新加载',
    login: '管理员登录', signOut: '退出', notAdmin: '未授权', importBtn: '导入',
    edit: '编辑', remove: '删除', confirmDelete: name => `确定删除「${name}」吗？图片也会一起删除，无法恢复。`,
    deleted: '已删除', saved: '已发布', savedDraft: '已保存为草稿',
    loginTitle: '管理员登录',
    email: '邮箱', password: '密码', signIn: '登录', signUp: '首次注册',
    pwShort: '密码至少 8 位', needEmail: '请填写邮箱和密码',
    signUpDone: '注册成功。请去邮箱点确认链接（确认后跳转的页面打不开也没关系），然后回到这里登录。',
    notAdminTitle: '已登录，但还不是管理员', notAdminHint: '把下面这串账号 ID 发给 Claude（或在 Supabase 里把它加入 vault_admins 表），之后刷新页面就能导入创意。',
    copy: '复制', copied: '已复制',
    editorNew: '导入新创意', editorEdit: '编辑创意',
    secImages: '图片', dropTitle: '拖入图片，或点击选择',
    cover: '封面', moveUp: '前移', del: '移除',
    secBasic: '基本信息', titleZh: '中文标题 *', titleEn: 'English title', category: '分类', statusL: '状态', yearL: '年份', hue: '主色',
    secCopy: '文案', kindZh: '类型', kindEn: 'Type (EN)', lineZh: '一句话介绍', lineEn: 'One-liner (EN)',
    leadZh: '详细介绍', leadEn: 'Description (EN)', tagsZh: '标签', tagsEn: 'Tags (EN)',
    secFacts: '数据亮点', factN: '数字', factZh: '中文说明', factEn: 'English label',
    secLinks: '链接', url: '在线地址', repo: '源码地址', techL: '技术', hostL: '托管平台',
    publish: '发布',
    jsonImport: '从 JSON 导入', jsonExport: '导出全部 JSON', jsonTemplate: '下载 JSON 模板',
    cancel: '取消', save: '保存', saving: '保存中…', uploading: (i, n) => `上传图片 ${i}/${n}…`,
    needTitle: '请填写中文标题', badUrl: '链接需要以 http:// 或 https:// 开头', tooMany: '最多 6 张图片',
    notImage: '只能上传图片文件', tooBig: '单张图片不能超过 20 MB',
    jsonBad: 'JSON 格式不对', jsonBatch: n => `文件里有 ${n} 条创意，全部直接导入吗？（图片需要是网址）`, jsonDone: n => `已导入 ${n} 条`,
    jsonFilled: '已从 JSON 填入表单，检查后保存'
  },
  en: {
    title: "Sugar's Vault", carouselRole: 'carousel',
    description: 'Interactive projects, design experiments, and open-source finds by SugarV.', languageError: 'Could not load this language. Please try again.',
    demo: { drag: 'Drag', click: 'Click', tap: 'Tap', hover: 'Hover', scenes: ['Sunset', 'Night', 'Market'], harbor: 'Change harbor scene', earth: 'Rotate Earth by dragging or using the arrow keys', jolly: 'Move the pointer or tap to make Jolly look', particles: 'Move the pointer or tap to scatter the particles', next: 'Next preview image' },
    officialDocs: 'Official docs', simulation: 'Discrete-event Simulation', materials: 'Materials', physicsMetadata: 'Physics Metadata', nvidiaAssets: 'NVIDIA OpenUSD Assets',
    rednoteProfile: 'SugarV on Xiaohongshu (opens in a new tab)',
    githubProfile: 'SugarV on GitHub (opens in a new tab)',
    works: 'Work', categories: 'Project category',
    viewMode: 'Project display mode', gridView: 'Grid view', panoramaView: 'Panorama view', arcView: 'Arc view', dissolveView: 'Dissolve view', compactView: 'Compact cards', screenRoom: 'Immersive gallery',
    arcRegion: 'Arc project gallery', cardActions: 'Project actions',
    dissolveRegion: 'Dissolve project carousel', dissolvePrevious: 'Previous project', dissolveNext: 'Next project',
    dissolveDesktopHelp: 'Drag, scroll sideways or use the arrow keys', dissolveTouchHelp: 'Swipe to browse',
    panoramaRegion: 'Panoramic project gallery', panoramaShow: 'View project', panoramaDetails: 'View details',
    search: 'Search projects', clear: 'Clear search', showAll: 'Show all projects',
    noResults: 'No matching projects', noSaved: 'No saved projects yet',
    savedWork: 'Saved projects', bookmark: 'Save', unsave: 'Remove from saved',
    pin: 'Pin', pinned: 'Pinned', unpin: 'Unpin', unpinned: 'Unpinned',
    pinSessionOnly: 'For this visit only; preferences could not be saved',
    darkMode: 'Dark mode', dark: 'Switch to dark mode', light: 'Switch to light mode',
    preview: 'Live preview', film: 'Video', draft: 'Draft', resource: 'Resource',
    passwordRequired: 'Password required', enterPassword: 'Enter password', unlock: 'Unlock', checkingPassword: 'Checking…',
    workPasswordHint: title => `Enter the password to view “${title}”.`, passwordRateLimit: 'Too many attempts. Please try again later.',
    passwordEmpty: 'Enter the password', passwordIncorrect: 'Incorrect password. Try again.', passwordUnavailable: 'Password check unavailable. Reload and try again.',
    coverToggle: 'Switch between live preview and cover', inlinePreview: 'Try in card', inlineCover: 'Back to cover',
    previewLoading: 'Loading preview…', previewUnavailable: 'Preview unavailable',
    filters: { all: 'All', '3d': '3D scenes', '2d': '2D interaction', video: 'Films', factory: 'Factory Model Design', other: 'Other' },
    status: { live: 'Live', wip: 'In progress', idea: 'Idea' },
    count: n => `${n} ${n === 1 ? 'project' : 'projects'}`, play: 'Play', open: 'Play online', view: 'View', openResource: 'View resource', source: 'Source', watch: 'Watch', openVideo: 'Open in new tab', tutorial: 'Tutorial',
    downloadHtml: 'Download HTML', downloadSourceZip: 'Download source ZIP',
    type: 'Type', tech: 'Tech', host: 'Hosting', year: 'Year', close: 'Close', details: 'View details: ',
    add: 'Import a new idea',
    offline: 'The catalog could not be loaded. Check your connection and try again.', retryCatalog: 'Reload works',
    login: 'Admin sign in', signOut: 'Sign out', notAdmin: 'Not authorised', importBtn: 'Import',
    edit: 'Edit', remove: 'Delete', confirmDelete: name => `Delete "${name}"? Its images go too, and this can't be undone.`,
    deleted: 'Deleted', saved: 'Published', savedDraft: 'Saved as draft',
    loginTitle: 'Admin sign in',
    email: 'Email', password: 'Password', signIn: 'Sign in', signUp: 'First-time sign up',
    pwShort: 'Password needs at least 8 characters', needEmail: 'Enter your email and password',
    signUpDone: 'Signed up. Open the confirmation link in your email (it is fine if the page it lands on fails to load), then come back and sign in.',
    notAdminTitle: 'Signed in, but not an admin yet', notAdminHint: 'Send this account ID to Claude (or add it to the vault_admins table in Supabase), then reload to start importing.',
    copy: 'Copy', copied: 'Copied',
    editorNew: 'Import a new idea', editorEdit: 'Edit idea',
    secImages: 'Images', dropTitle: 'Drop images here, or click to choose',
    cover: 'Cover', moveUp: 'Move earlier', del: 'Remove',
    secBasic: 'Basics', titleZh: 'Chinese title *', titleEn: 'English title', category: 'Category', statusL: 'Status', yearL: 'Year', hue: 'Accent colour',
    secCopy: 'Copy', kindZh: 'Type (中文)', kindEn: 'Type (EN)', lineZh: 'One-liner (中文)', lineEn: 'One-liner (EN)',
    leadZh: 'Description (中文)', leadEn: 'Description (EN)', tagsZh: 'Tags (中文)', tagsEn: 'Tags (EN)',
    secFacts: 'Key numbers', factN: 'Number', factZh: 'Label (中文)', factEn: 'Label (EN)',
    secLinks: 'Links', url: 'Live URL', repo: 'Source URL', techL: 'Tech', hostL: 'Hosting',
    publish: 'Publish',
    jsonImport: 'Import JSON', jsonExport: 'Export all as JSON', jsonTemplate: 'JSON template',
    cancel: 'Cancel', save: 'Save', saving: 'Saving…', uploading: (i, n) => `Uploading image ${i}/${n}…`,
    needTitle: 'Enter a Chinese title', badUrl: 'Links must start with http:// or https://', tooMany: 'Up to 6 images',
    notImage: 'Only image files can be uploaded', tooBig: 'Each image must be under 20 MB',
    jsonBad: 'That JSON could not be read', jsonBatch: n => `The file has ${n} ideas. Import them all now? (Images must be URLs.)`, jsonDone: n => `Imported ${n}`,
    jsonFilled: 'Filled the form from JSON — check it, then save'
  }
};

const FIELDS = ['sort', 'published', 'category', 'status', 'year', 'hue', 'url', 'repo', 'images', 'title_zh', 'title_en', 'kind_zh', 'kind_en', 'line_zh', 'line_en', 'lead_zh', 'lead_en', 'tags_zh', 'tags_en', 'facts', 'tech', 'host'];
const MAX_PICS = 6;

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }
};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isHttp = u => /^https?:\/\/\S+$/i.test(u || '');
const updatedCovers = new Set(['assets/odaline-cover.webp', 'assets/aerive-cover.webp', 'assets/swayline-cover.webp', 'assets/sugarv-canvas-cover.webp', 'assets/mira-bento-cover.webp']);
const imgSrc = p => (isHttp(p) || /^assets\/[\w./-]+$/.test(p || '')) ? (updatedCovers.has(p) ? p + '?v=20261213' : p) : '';
// 在线地址是 mp4 时当作视频作品：详情里直接播放，封面用同名的 .jpg
const isVideo = u => isHttp(u) && /\.mp4(?=$|[?#])/i.test(u);

function requiresCardPassword(idea) {
  return !!idea.password_required && !state.isAdmin;
}

const catalogLoaders = {
  ko: () => import('./locales/ko-content.js?v=liberty-20261215'),
  ja: () => import('./locales/ja-content.js?v=liberty-20261215'),
  es: () => import('./locales/es-content.js?v=liberty-20261215')
};
const savedLanguage = store.get('vault-lang');
const state = {
  lang: Object.hasOwn(UI, savedLanguage) ? savedLanguage : 'zh',
  filter: new URLSearchParams(location.search).get('category') === 'factory' ? 'factory' : 'all',
  ideas: [],
  source: 'db',
  user: null,
  isAdmin: false
};
const t = () => UI[state.lang];
let catalog;
let languageRequest = 0;
if (catalogLoaders[state.lang]) {
  try { catalog = await catalogLoaders[state.lang](); }
  catch { state.lang = 'zh'; }
}
function translatedProject(idea) {
  const entry = catalog?.projects[idea.url || idea.title_zh];
  // The live bumper-car description and the bundled edition describe different releases.
  if (entry && idea.url === PUNCH_DRIVE_URL && idea.kind_en === '3D Bumper Car Game') {
    return { ...entry, ...catalog.punchDriveLive };
  }
  return entry;
}
function pick(idea, field) {
  return idea[`${field}_${state.lang}`] || translatedProject(idea)?.[field] ||
    (state.lang !== 'zh' && idea[`${field}_en`]) || idea[`${field}_zh`] || '';
}

/* ---------------- 数据 ---------------- */

const LIBERTY_TRIO_URL = 'https://works.sugarv.mom/liberty-trio/film.mp4';
const EXUVIA_URL = 'https://works.sugarv.mom/exuvia/';
const ODALINE_URL = 'https://works.sugarv.mom/odaline/';
const AERIVE_URL = 'https://works.sugarv.mom/aerive/';
const SWAYLINE_URL = 'https://works.sugarv.mom/swayline/';
const HALSTON_URL = 'https://sugarvei.github.io/halston-zh/';
const SUGARV_CANVAS_URL = 'https://works.sugarv.mom/sugarv-canvas/';
const MIRE_URL = 'https://works.sugarv.mom/mire/';
const MIRA_BENTO_URL = 'https://works.sugarv.mom/mira-bento/';
const JELLY_CLOTHESLINE_URL = 'https://works.sugarv.mom/jelly-clothesline/';
const FRUIT_JELLY_URL = 'https://works.sugarv.mom/fruit-jelly/';
const IPHONE_PRODUCT_URL = 'https://works.sugarv.mom/iphone-18-pro-design-system/';
const DALA_HOMEPAGE_URL = 'https://works.sugarv.mom/dala-homepage/';
const SLUSH_HOMEPAGE_URL = 'https://works.sugarv.mom/slush-homepage/';
const WEATHERGLASS_URL = 'https://works.sugarv.mom/weatherglass/';
const PROCEDURAL_BUILDINGS_URL = 'https://sugarvei.github.io/procedural-buildings/';
const PUNCH_DRIVE_URL = 'https://works.sugarv.mom/sumo-cars/';
const STILLROOM_URL = 'https://stillroom-studio-1.vercel.app/';
const CASE_STUDIO_URL = 'https://works.sugarv.mom/case-studio/';
const GRID_COVER_URLS = new Set([EXUVIA_URL, ODALINE_URL, AERIVE_URL, SWAYLINE_URL, HALSTON_URL, SUGARV_CANVAS_URL, MIRE_URL, MIRA_BENTO_URL, JELLY_CLOTHESLINE_URL, FRUIT_JELLY_URL, DALA_HOMEPAGE_URL, IPHONE_PRODUCT_URL, SLUSH_HOMEPAGE_URL, WEATHERGLASS_URL, PROCEDURAL_BUILDINGS_URL, PUNCH_DRIVE_URL, CASE_STUDIO_URL]);
const SEED_PROJECT_URLS = [EXUVIA_URL, ODALINE_URL, AERIVE_URL, SWAYLINE_URL, HALSTON_URL, SUGARV_CANVAS_URL, MIRE_URL, MIRA_BENTO_URL, JELLY_CLOTHESLINE_URL, FRUIT_JELLY_URL, DALA_HOMEPAGE_URL, IPHONE_PRODUCT_URL, SLUSH_HOMEPAGE_URL, WEATHERGLASS_URL, PROCEDURAL_BUILDINGS_URL, CASE_STUDIO_URL, STILLROOM_URL];
const PROJECT_DOWNLOADS = new Map([
  [LIBERTY_TRIO_URL, { path: './liberty-trio/source.zip', name: 'liberty-trio-source.zip', label: 'downloadSourceZip' }],
  [EXUVIA_URL, { path: './exuvia/source.zip', name: 'exuvia-replica-source.zip', label: 'downloadSourceZip' }],
  [ODALINE_URL, { path: 'https://github.com/SugarVei/odaline-lookbook/archive/refs/heads/main.zip', name: 'odaline-lookbook-source.zip', label: 'downloadSourceZip' }],
  [AERIVE_URL, { path: 'https://github.com/SugarVei/aerive-zh/archive/refs/heads/main.zip', name: 'aerive-zh-source.zip', label: 'downloadSourceZip' }],
  [SWAYLINE_URL, { path: './swayline/swayline-source.zip', name: 'swayline-source.zip', label: 'downloadSourceZip' }],
  [CASE_STUDIO_URL, { path: 'https://github.com/SugarVei/case-studio/archive/refs/heads/main.zip', name: 'case-studio-source.zip', label: 'downloadSourceZip' }],
  [SUGARV_CANVAS_URL, { path: './sugarv-canvas/source.zip', name: 'sugarv-canvas-studio-source.zip', label: 'downloadSourceZip' }],
  [MIRE_URL, { path: './mire/source.zip', name: 'mire-after-hours-source.zip', label: 'downloadSourceZip' }],
  [MIRA_BENTO_URL, { path: './mira-bento/index.html', name: 'mira-okafor.html', label: 'downloadHtml' }],
  [FRUIT_JELLY_URL, { path: './fruit-jelly/fruit-jelly.html', name: 'fruit-jelly.html', label: 'downloadHtml' }]
]);
const PUNCH_DRIVE_DEFAULTS = {
  repo: 'https://github.com/SugarVei/sumo-cars',
  images: ['assets/punch-drive-menu.webp', 'assets/punch-drive-garage.webp', 'assets/punch-drive-sumo.webp', 'assets/punch-drive-race.webp']
};
function enrichIdea(item) {
  if (item?.url !== PUNCH_DRIVE_URL) return item;
  return {
    ...item,
    repo: item.repo || PUNCH_DRIVE_DEFAULTS.repo,
    images: (item.images && item.images.includes('assets/punch-drive-garage.webp')) ? item.images : PUNCH_DRIVE_DEFAULTS.images
  };
}

let catalogRequest = 0;
async function loadIdeas() {
  const request = ++catalogRequest;
  try {
    if (!sb) throw new Error('Supabase unavailable');
    const { data, error } = await sb.rpc('vault_list_works');
    if (error || !Array.isArray(data)) throw error || new Error('Invalid catalog response');
    if (request !== catalogRequest) return;
    await migrateSavedWorks(data);
    if (request !== catalogRequest) return;
    state.ideas = data.map(enrichIdea);
    state.source = 'db';
  } catch {
    if (request !== catalogRequest) return;
    state.ideas = [];
    state.source = 'unavailable';
  }
}

// 作品教程：按作品链接对应，放在 data/tutorials.json，有教程的作品详情里才出现“教程”按钮
let tutorials = {};
fetch('data/tutorials.json').then(r => r.ok ? r.json() : {}).then(d => { tutorials = d || {}; }).catch(() => {});

async function refreshAuth(session) {
  state.user = session?.user ?? null;
  state.isAdmin = false;
  if (state.user && sb) {
    const { data } = await sb.from('vault_admins').select('user_id').eq('user_id', state.user.id).maybeSingle();
    if (state.user?.id === session.user.id) state.isAdmin = !!data;
  }
}

/* ---------------- 页面 ---------------- */

const icons = {
  pin: '<path d="m16 3 5 5-4 1-4 4-1 4-5-5 4-1 4-4 1-4Z"/><path d="m7 17-4 4"/>',
  bookmark: '<path d="M7 4.75h10a1 1 0 0 1 1 1v14l-6-3.9-6 3.9v-14a1 1 0 0 1 1-1Z"/>',
  play: '<path d="M8 5.5 18 12 8 18.5Z" fill="currentColor" stroke="none"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/>',
  image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m6 17 5-4 2 2 3-3 2 2"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
const search = $('#search');
const grid = $('#grid');
const livePreviews = new LivePreviews();
const carouselLivePreviews = new LivePreviews({ loadTimeout: 22000 });
const searchText = value => String(value ?? '').normalize('NFKC').toLowerCase();
const bookmarkKey = idea => idea.id || idea.url || idea.title_zh;

// Older versions saved live URLs. Match them locally without exposing a locked URL in the catalog.
async function migrateSavedWorks(ideas) {
  const savedUrls = [...new Set([...bookmarks, ...pins])].filter(isHttp);
  if (!savedUrls.length || !globalThis.crypto?.subtle) return;
  const ids = new Map(ideas.filter(idea => idea.seed_key).map(idea => [idea.seed_key, idea.id]));
  const replacements = new Map();
  for (const url of savedUrls) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url));
    const key = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
    if (ids.has(key)) replacements.set(url, ids.get(key));
  }
  if (!replacements.size) return;
  for (const [url, id] of replacements) {
    if (bookmarks.delete(url)) bookmarks.add(id);
  }
  pins = [...new Set(pins.map(key => replacements.get(key) || key))];
  store.set('vault-bookmarks', JSON.stringify([...bookmarks]));
  store.set(PIN_STORAGE_KEY, JSON.stringify(pins));
}
const searchIndex = idea => searchText([
  idea.title_zh, idea.title_en, idea.kind_zh, idea.kind_en,
  idea.line_zh, idea.line_en, idea.lead_zh, idea.lead_en,
  idea.tags_zh, idea.tags_en, idea.tech, idea.host,
  ...['title', 'kind', 'line', 'lead', 'tags'].map(field => pick(idea, field))
].flat().join(' '));

function readBookmarks() {
  try {
    const saved = JSON.parse(store.get('vault-bookmarks'));
    return new Set(Array.isArray(saved) ? saved : []);
  } catch { return new Set(); }
}
const bookmarks = readBookmarks();
const PIN_STORAGE_KEY = 'vault-pins';
function readPins() {
  try {
    const saved = JSON.parse(store.get(PIN_STORAGE_KEY));
    return Array.isArray(saved) ? [...new Set(saved.filter(key => typeof key === 'string' && key.length))] : [];
  } catch { return []; }
}
let pins = readPins();
let themePreference = store.get('vault-theme');
const themeSwitch = $('#theme');
mountThemeSwitch(themeSwitch);
const languageButton = $('#language');
const updateLanguagePicker = mountLanguagePicker(languageButton, async lang => {
  const request = ++languageRequest;
  if (lang === state.lang) {
    languageButton.removeAttribute('aria-busy');
    return;
  }
  languageButton.setAttribute('aria-busy', 'true');
  let nextCatalog;
  try {
    nextCatalog = await catalogLoaders[lang]?.();
  } catch {
    if (request === languageRequest) toast(t().languageError);
    return;
  } finally {
    if (request === languageRequest) languageButton.removeAttribute('aria-busy');
  }
  if (request !== languageRequest) return;
  catalog = nextCatalog;
  state.lang = lang;
  store.set('vault-lang', lang);
  renderAll();
  translatePage();
});
let savedOnly = false;
let indexedIdeas = [];
const VIEW_MODE_STORAGE_KEY = 'vault-view-mode';
const VIEW_MODES = ['grid', 'panorama', 'arc', 'dissolve', 'compact', 'gallery'];
function readViewMode() {
  const saved = store.get(VIEW_MODE_STORAGE_KEY);
  return saved !== 'gallery' && VIEW_MODES.includes(saved) ? saved : 'grid';
}

function routedViewMode() {
  const url = new URL(location.href);
  const route = url.searchParams.get('view');
  if (route === 'gallery') return 'gallery';
  if (route === 'catalog') {
    url.searchParams.delete('view');
    history.replaceState({ ...history.state, vaultDisplayMode: 'grid', vaultScreenRoom: false }, '', url);
    return 'grid';
  }
  const mode = history.state?.vaultDisplayMode;
  if (mode === 'catalog') return 'grid';
  return mode !== 'gallery' && VIEW_MODES.includes(mode) ? mode : readViewMode();
}

let viewMode = routedViewMode();
let requestedMode = viewMode;
let centeredIndex;
let gridPreviewsPending = false;
const panoramaHost = $('#panorama');
const arcHost = $('#arc-coverflow');
const dissolveHost = $('#dissolve-carousel');
const compactHost = $('#compact-gallery');
const carouselHosts = { panorama: panoramaHost, arc: arcHost, dissolve: dissolveHost };
let centeredPreview = null;
const galleryActions = {
  onCenter: updateCenteredPreview,
  onOpen(index, trigger) {
    const idea = state.ideas[index];
    if (idea) {
      centeredPreview?.close();
      openSheet(idea, trigger);
    }
  },
  onBookmark(index) {
    const button = grid.querySelector('[data-index="' + index + '"] [data-bookmark]');
    if (button) toggleBookmark(button, state.ideas[index]);
  },
  onPin(index) {
    const button = grid.querySelector('[data-index="' + index + '"] [data-pin]');
    if (button) togglePin(button, state.ideas[index], false);
  }
};
const panorama = new Panorama(panoramaHost, galleryActions);
const arc = new ArcCoverflow(arcHost, galleryActions);
const dissolve = new DissolveCarousel(dissolveHost, galleryActions, icon);
const compact = new CompactGallery(compactHost, galleryActions, icon);
const screenRoomDialog = $('#screen-room');
const screenRoomEntry = $('[data-view-mode="gallery"]');
let screenRoomViewer;
let exitingRoom = false;

function exitScreenRoom() {
  if (requestedMode !== 'gallery' || exitingRoom) return;
  if (history.state?.vaultScreenRoom) {
    exitingRoom = true;
    history.back();
  } else selectViewMode('grid');
}

addEventListener('popstate', () => {
  exitingRoom = false;
  setViewMode(routedViewMode());
});
const catalogFilms = new Map([
  [LIBERTY_TRIO_URL, 'liberty-trio/film.mp4'],
  [EXUVIA_URL, 'catalog-media/exuvia.mp4'],
  [DALA_HOMEPAGE_URL, 'catalog-media/dala-homepage.mp4'],
  [FRUIT_JELLY_URL, 'catalog-media/fruit-jelly.mp4'],
  [CASE_STUDIO_URL, 'catalog-media/case-studio.mp4'],
  [WEATHERGLASS_URL, 'catalog-media/weatherglass.mp4'],
  [IPHONE_PRODUCT_URL, 'catalog-media/iphone-18-pro-design-system.mp4'],
  [SLUSH_HOMEPAGE_URL, 'slush-homepage/assets/video/device-alpha.webm'],
  ['https://sugarvei.github.io/idea-vault/assets/sugarv-promo.mp4', 'catalog-media/sugarv-promo.mp4'],
  ['https://sugarvei.github.io/idea-vault/assets/pelican-ride.mp4', 'catalog-media/pelican-ride.mp4']
]);

function roomItem(item) {
  const idea = state.ideas[item.index];
  const wallSrc = item.coverSrc.startsWith('assets/') ? item.coverSrc : compactArtwork(item).src;
  const weatherPreview = !item.locked && idea.url === WEATHERGLASS_URL;
  return {
    ...item, wallSrc, url: item.locked ? '' : idea.url, category: idea.category || 'other',
    roomFilm: weatherPreview ? 'room-media/weather-film.mp4' : '',
    roomPoster: weatherPreview ? 'room-media/weather-still.webp' : '',
    titleZh: idea.title_zh || '', titleEn: idea.title_en || '', description: item.locked ? '' : pick(idea, 'line'),
    kindZh: idea.kind_zh, kindEn: idea.kind_en, tagsZh: idea.tags_zh, tagsEn: idea.tags_en,
    motionSrc: item.locked ? '' : catalogFilms.get(idea.url) || ''
  };
}

function renderViewSwitch() {
  const s = t();
  const labels = { grid: s.gridView, panorama: s.panoramaView, arc: s.arcView, dissolve: s.dissolveView, compact: s.compactView, gallery: s.screenRoom };
  $('#view-switch').setAttribute('aria-label', s.viewMode);
  $('#view-switch').style.setProperty('--selection', VIEW_MODES.indexOf(viewMode));
  screenRoomDialog.setAttribute('aria-label', s.screenRoom);
  for (const button of document.querySelectorAll('[data-view-mode]')) {
    const label = labels[button.dataset.viewMode];
    button.setAttribute('aria-label', label);
    button.title = label;
    button.setAttribute('aria-pressed', String(button.dataset.viewMode === viewMode));
  }
}

function previewAccent(idea) {
  return /^#[a-f0-9]{6}$/i.test(idea.hue) ? idea.hue : 'var(--ink)';
}

function updateCenteredPreview(view, card, index) {
  if (view !== carouselHosts[viewMode]) {
    if (centeredPreview?.view === view) removeCenteredPreview();
    return;
  }
  if (card) centeredIndex = index;
  const idea = card ? state.ideas[index] : null;
  const preview = idea && projectPreview(idea, true);
  const identity = preview && JSON.stringify(preview);
  const language = state.lang;
  // Keep the current preview when a catalog refresh returns the same content.
  if (card && centeredPreview?.card === card && centeredPreview.identity === identity && centeredPreview.lang === language) return;
  removeCenteredPreview();
  if (!preview || preview.locked || (preview.kind === 'cover' && !preview.demo && preview.photos.length < 2)) return;

  const labels = t();
  const surface = document.createElement('div');
  surface.className = 'carousel-preview';
  surface.style.setProperty('--preview-accent', previewAccent(idea));
  card.append(surface);

  let close = () => {};
  let open = () => {};
  if (preview.kind === 'cover' && !preview.demo) {
    surface.innerHTML = projectMediaHtml(preview);
    mountCoverPreview(surface.firstElementChild, preview.photos, UI[language].demo);
    if (view === panoramaHost) surface.addEventListener('click', () => panorama.settlePreview());
  } else {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'carousel-preview-toggle pill';
    const openLabel = preview.kind === 'film' ? labels.watch : labels.inlinePreview;
    toggle.textContent = openLabel;
    toggle.setAttribute('aria-label', openLabel + ' · ' + preview.title);
    toggle.setAttribute('aria-expanded', 'false');
    surface.append(toggle);

    let frame = null;
    close = () => {
      if (!frame) return;
      carouselLivePreviews.reset([]);
      frame.remove();
      frame = null;
      surface.classList.remove('is-engaged');
      view.classList.remove('is-preview-engaged');
      surface.append(toggle);
      toggle.textContent = openLabel;
      toggle.setAttribute('aria-label', openLabel + ' · ' + preview.title);
      toggle.setAttribute('aria-expanded', 'false');
      if (view === panoramaHost) panorama.wake();
    };
    const returnToCover = () => {
      close();
      toggle.focus({ preventScroll: true });
    };
    const togglePreview = () => {
      if (frame) returnToCover();
      else open();
    };
    // Captured touch drags can suppress the next synthesized click. A confirmed
    // tap opens the dissolve preview after a swipe and closes any active preview.
    const touchOpensPreview = view === dissolveHost;
    let touchStart;
    toggle.addEventListener('touchstart', event => {
      touchStart = (frame || touchOpensPreview) && event.touches.length === 1 ? event.changedTouches[0] : null;
    }, { passive: true });
    toggle.addEventListener('touchcancel', () => { touchStart = null; });
    toggle.addEventListener('touchend', event => {
      const start = touchStart;
      touchStart = null;
      const end = event.changedTouches[0];
      if ((!frame && !touchOpensPreview) || !start || !end || event.touches.length || start.identifier !== end.identifier ||
          Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) > 10) return;
      event.preventDefault();
      togglePreview();
    }, { passive: false });
    open = (automatic = false) => {
      if (frame) return;
      surface.classList.add('is-engaged');
      view.classList.add('is-preview-engaged');
      toggle.textContent = labels.inlineCover;
      toggle.setAttribute('aria-label', labels.inlineCover + ' · ' + preview.title);
      toggle.setAttribute('aria-expanded', 'true');
      view.querySelector('.panorama-actions, .arc-actions, .dissolve-actions').append(toggle);
      if (!automatic) toggle.focus({ preventScroll: true });
      if (view === panoramaHost) {
        panorama.settlePreview();
        panorama.wake();
      }

      frame = document.createElement('div');
      frame.className = 'carousel-preview-content';
      frame.innerHTML = projectMediaHtml(preview, { inline: true });
      surface.prepend(frame);
      const media = frame.firstElementChild;
      if (preview.demo) {
        mountCardDemo(media, UI[language].demo);
      } else {
        carouselLivePreviews.reset([media]);
        if (preview.kind === 'film') media.querySelector('.video-start').click();
      }
    };
    toggle.addEventListener('click', togglePreview);
    surface.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !frame) return;
      event.preventDefault();
      returnToCover();
    });
  }
  centeredPreview = { view, card, identity, lang: language, surface, close };
  // Publish the preview first: settling the panorama paints the same card again.
  // Its live content is ready to use without opening details or pressing a toggle.
  if (view === panoramaHost && preview.kind === 'site') open(true);
}

function removeCenteredPreview() {
  if (!centeredPreview) return;
  centeredPreview.close();
  centeredPreview.surface.remove();
  centeredPreview = null;
}

function galleryCoverHtml(idea, locked, accent, cover) {
  const title = pick(idea, 'title');
  const image = cover
    ? '<img src="' + esc(cover) + '" alt="" decoding="async" draggable="false" style="--preview-accent:' + accent + '">'
    : '<span class="cover-letter" aria-hidden="true">' + esc(title.slice(0, 1)) + '</span>';
  if (!locked) return image;
  return '<div class="password-cover panorama-password-cover" aria-hidden="true">' + image +
    '<div class="password-cover-glass"></div><div class="password-cover-label">' + icon('lock') +
    '<span>' + esc(t().enterPassword) + '</span></div></div>';
}

function syncGalleryViews(preferredIndex) {
  const s = t();
  // DOM order includes the visitor's pins; hidden cards already reflect every filter.
  const cards = [...grid.querySelectorAll('.project-card:not([hidden])')];
  // Grid filters need only the count. Don't construct three hidden carousels on every keystroke.
  const items = viewMode === 'grid' ? [] : cards.map(card => {
    const index = Number(card.dataset.index);
    const idea = state.ideas[index];
    const bookmark = bookmarkKey(idea);
    const key = idea.id || idea.seed_key || 'item-' + index;
    const locked = requiresCardPassword(idea);
    const accent = previewAccent(idea);
    const coverSrc = locked ? '' : (idea.images || []).map(imgSrc).find(Boolean) || '';
    return {
      key, index, title: pick(idea, 'title'), locked, accent: accent.startsWith('#') ? accent : '',
      coverSrc,
      subtitle: projectSubtitle(idea, locked),
      coverHtml: galleryCoverHtml(idea, locked, accent, coverSrc), bookmarked: bookmarks.has(bookmark), pinned: pins.includes(bookmark)
    };
  });
  grid.hidden = viewMode !== 'grid';
  const showsImportCard = !grid.hidden && grid.querySelector('.import-card:not([hidden])');
  $('#empty-results').hidden = grid.hasAttribute('aria-busy') || cards.length > 0 || (Boolean(showsImportCard) && state.source !== 'unavailable');
  const labels = {
    show: s.panoramaShow, details: s.panoramaDetails, carouselRole: s.carouselRole,
    bookmark: s.bookmark, unbookmark: s.unsave, pin: s.pin, unpin: s.unpin
  };
  const focus = preferredIndex == null ? -1 : items.findIndex(item => item.index === preferredIndex);
  if (viewMode === 'panorama') panorama.setItems(items, { ...labels, region: s.panoramaRegion }, focus);
  if (viewMode === 'arc') arc.setItems(items, { ...labels, region: s.arcRegion }, focus);
  if (viewMode === 'dissolve') {
    dissolve.setItems(items, {
      ...labels, region: s.dissolveRegion, previous: s.dissolvePrevious, next: s.dissolveNext,
      desktopHelp: s.dissolveDesktopHelp, touchHelp: s.dissolveTouchHelp
    }, focus);
  }
  panorama.setActive(viewMode === 'panorama' && items.length > 0);
  arc.setActive(viewMode === 'arc' && items.length > 0);
  dissolve.setActive(viewMode === 'dissolve' && items.length > 0);
  compactHost.hidden = viewMode !== 'compact' || !items.length;
  if (viewMode === 'compact') compact.setItems(items, { ...labels, actions: s.cardActions, region: s.compactView });
  screenRoomEntry.disabled = !cards.length;
  if (viewMode === 'gallery' && items.length) {
    screenRoomViewer ??= new ScreenRoomViewer(screenRoomDialog, { onDetails: galleryActions.onOpen, onExit: exitScreenRoom });
    screenRoomViewer.setItems(items.map(roomItem), state.lang);
    if (!screenRoomDialog.open) screenRoomViewer.open();
  } else if (screenRoomDialog.open) {
    screenRoomDialog.close();
  }
}

function selectViewMode(mode) {
  if (!VIEW_MODES.includes(mode) || mode === requestedMode) return;
  const url = new URL(location.href);
  if (mode === 'gallery') {
    const origin = { ...history.state, vaultDisplayMode: requestedMode };
    history.replaceState(origin, '');
    url.searchParams.set('view', 'gallery');
    history.pushState({ ...origin, vaultScreenRoom: true }, '', url);
  } else {
    store.set(VIEW_MODE_STORAGE_KEY, mode);
    if (['catalog', 'gallery'].includes(url.searchParams.get('view'))) url.searchParams.delete('view');
    history.replaceState({ ...history.state, vaultDisplayMode: mode, vaultScreenRoom: false }, '', url);
  }
  setViewMode(mode);
}

function setViewMode(mode) {
  if (mode === requestedMode) return;
  requestedMode = mode;
  $('#view-switch').style.setProperty('--selection', VIEW_MODES.indexOf(mode));
  // During a glide the preview is detached, but the visible centre still moves.
  const carousel = { panorama, arc, dissolve }[viewMode];
  const count = carousel?.items.length;
  const slot = count ? Math.round(carousel.position) : 0;
  const focus = count ? carousel.items[((slot % count) + count) % count].index : centeredIndex;
  changeView(viewMode, mode, focus, index => applyViewMode(mode, index));
}

function applyViewMode(mode, focus) {
  const leavingRoom = viewMode === 'gallery' && mode !== 'gallery';
  if (leavingRoom && screenRoomDialog.open) {
    for (const dialog of document.querySelectorAll('dialog[open]:not(#screen-room)')) dialog.close();
  }
  viewMode = mode;
  renderTheme();
  if (mode !== 'grid') grid.querySelectorAll('video').forEach(video => video.pause());
  if (mode === 'grid' && gridPreviewsPending) mountGridPreviews();
  renderViewSwitch();
  syncGalleryViews(focus);
  if (leavingRoom) screenRoomEntry.focus({ preventScroll: true });
  livePreviews.schedule();
}

function renderTheme() {
  const dark = themePreference === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name="theme-color"]').content = dark ? '#151516' : '#ffffff';
  themeSwitch.setAttribute('aria-checked', String(dark));
  themeSwitch.setAttribute('aria-label', t().darkMode);
  themeSwitch.title = dark ? t().light : t().dark;
}

function renderStatic() {
  const s = t();
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : state.lang;
  document.title = s.title + ' · SugarV';
  $('meta[property="og:title"]').content = document.title;
  $('meta[name="description"]').content = s.description;
  $('meta[property="og:description"]').content = s.description;
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = s[el.dataset.t]; });
  search.placeholder = s.search;
  search.setAttribute('aria-label', s.search);
  $('#search-clear').setAttribute('aria-label', s.clear);
  $('#works').setAttribute('aria-label', s.works);
  $('#chips').setAttribute('aria-label', s.categories);
  updateLanguagePicker(state.lang);
  $('#saved').innerHTML = icon('bookmark');
  $('#saved').setAttribute('aria-label', s.savedWork);
  $('#saved').title = s.savedWork;
  const cats = ['all', '3d', '2d', 'video', 'factory'];
  if (state.ideas.some(idea => idea.category === 'other')) cats.push('other');
  if (!cats.includes(state.filter)) state.filter = 'all';
  $('#chips').innerHTML = cats.map(key =>
    '<button type="button" class="chip" data-filter="' + key + '" aria-pressed="' + (key === state.filter) + '">' + s.filters[key] + '</button>'
  ).join('');
  renderTheme();
  renderViewSwitch();
  renderAdminBar();
}


function renderAdminBar() {
  const s = t(), bar = $('#adminBar');
  let html = '';
  if (state.user && state.isAdmin) {
    html = `<button type="button" class="pill solid" data-act="add">＋ ${s.importBtn}</button>
      <button type="button" class="pill" data-act="signout">${s.signOut}</button>`;
  } else if (state.user) {
    html = `<button type="button" class="pill" data-act="login">${s.notAdmin}</button>
      <button type="button" class="pill" data-act="signout">${s.signOut}</button>`;
  } else if (location.hash === '#admin' && sb) {
    html = `<button type="button" class="pill" data-act="login">${s.login}</button>`;
  }
  bar.innerHTML = html;
  bar.hidden = !html;
}

function projectPreview(idea, carousel = false) {
  const title = pick(idea, 'title');
  const locked = requiresCardPassword(idea);
  if (locked) return { title, locked, photos: [], url: '', kind: 'cover' };
  const photos = (idea.images || []).map(imgSrc).filter(Boolean);
  const film = isVideo(idea.url);
  // Resource pages use their official covers; their hosts may disallow embedding.
  // These works use dedicated covers in the grid and live previews in carousels.
  const showCover = idea.category === 'factory' || idea.url === STILLROOM_URL || (!carousel && GRID_COVER_URLS.has(idea.url));
  const preview = showCover ? '' : previewUrl(idea.url, film);
  // This workspace requires sign-in; show its demo screenshots in the gallery.
  const resumeWorkspace = preview && ['sugarv.mom', 'www.sugarv.mom', 'sugar-job-system.vercel.app'].includes(new URL(preview).hostname);
  const url = resumeWorkspace ? '' : preview;
  const demo = film ? undefined : cardDemo(url);
  const kind = url ? (film ? 'film' : 'site') : 'cover';
  return { title, locked, photos, url, demo, kind };
}

function projectMediaHtml({ title, locked, photos, url, demo, kind }, { lazy = false, inline = false } = {}) {
  const s = t();
  const cover = photos[0];
  const previewTitle = esc(s.preview + ' · ' + title);
  const poster = cover
    ? '<img src="' + esc(cover) + '" alt="" decoding="async"' + (lazy ? ' loading="lazy"' : '') + '>'
    : '<span class="cover-letter" aria-hidden="true">' + esc(title.slice(0, 1)) + '</span>';
  const control = kind === 'film'
    ? '<button class="video-start" type="button" aria-label="' + esc(s.watch + ' · ' + title) + '">' + icon('play') + '</button>'
    : kind === 'site' && inline
      ? '<span class="preview-status" role="status"><span>' + esc(s.previewLoading) + '</span><span>' + esc(s.previewUnavailable) + '</span></span>'
    : kind === 'site'
      ? '<button class="preview-toggle" type="button" aria-label="' + esc(s.coverToggle) + '" title="' + esc(s.coverToggle) + '" aria-pressed="false" hidden>' + icon('image') + '</button>'
      : '';
  return locked
    ? '<div class="project-frame password-cover" data-kind="cover" aria-hidden="true">' + (cover ? poster : '') + '<div class="password-cover-glass"></div><div class="password-cover-label">' + icon('lock') + '<span>' + esc(s.enterPassword) + '</span></div></div>'
    : demo
    ? '<div class="card-demo" data-demo="' + demo + '"></div>'
    : '<div class="project-frame" data-kind="' + kind + '" data-preview-url="' + esc(url) + '" data-title="' + previewTitle + '" data-preview-state="cover">' + poster + control + '</div>';
}

const cardCategories = {
  zh: { '3d': '三维', '2d': '交互', video: '影像', factory: '工业资源', other: '收藏' },
  en: { '3d': '3D', '2d': 'Interactive', video: 'Film', factory: 'Industry', other: 'Collection' },
  ja: { '3d': '3D', '2d': 'インタラクティブ', video: '映像', factory: '産業資料', other: 'コレクション' },
  ko: { '3d': '3D', '2d': '인터랙티브', video: '영상', factory: '산업 자료', other: '컬렉션' },
  es: { '3d': '3D', '2d': 'Interactivo', video: 'Vídeo', factory: 'Industria', other: 'Colección' }
};

function projectSubtitle(idea, locked) {
  return locked ? t().passwordRequired : pick(idea, 'kind') || pick(idea, 'line');
}

function cardHtml(idea, index) {
  const s = t();
  const preview = projectPreview(idea);
  const { title, locked, demo } = preview;
  const subtitle = projectSubtitle(idea, locked);
  const categories = cardCategories[state.lang];
  const category = Object.hasOwn(categories, idea.category) ? categories[idea.category] : categories.other;
  const details = esc((locked ? s.passwordRequired + ': ' : s.details) + title);
  const active = bookmarks.has(bookmarkKey(idea));
  const bookmarkLabel = esc((active ? s.unsave : s.bookmark) + ' · ' + title);
  const pinned = pins.includes(bookmarkKey(idea));
  const pinLabel = esc((pinned ? s.unpin : s.pin) + ' · ' + title);
  const experienceLink = !locked && SEED_PROJECT_URLS.includes(idea.url)
    ? '<a class="card-repo-link" href="' + esc(idea.url) + '" target="_blank" rel="noopener" aria-label="' + esc(title + ' · ' + s.open) + '">' + esc(s.open) + ' ↗</a>'
    : '';
  const media = projectMediaHtml(preview, { lazy: index > 5 || viewMode === 'compact' || viewMode === 'gallery' });
  const hint = idea.published === false ? s.draft : demo ? demoHint(demo, s.demo) : '';
  const sourceLabel = idea.url === STILLROOM_URL ? 'GitHub' : s.source;
  const repoLink = !locked && isHttp(idea.repo)
    ? '<a class="card-repo-link" href="' + esc(idea.repo) + '" target="_blank" rel="noopener" aria-label="' + esc(title + ' · ' + sourceLabel) + '">' + esc(sourceLabel) + ' ↗</a>'
    : '';
  const actions = experienceLink + repoLink + (hint ? '<span class="card-hint">' + esc(hint) + '</span>' : '');
  return '<article class="project-card" data-index="' + index + '" style="--preview-accent:' + previewAccent(idea) + '"' + (locked ? ' data-password-required="true"' : '') + '>' +
    '<div class="stage">' +
      '<button type="button" class="stage-details" data-card-details aria-label="' + details + '"></button>' +
      media +
      '<button type="button" class="pin-button" data-pin aria-pressed="' + pinned + '" aria-label="' + pinLabel + '" title="' + pinLabel + '">' + icon('pin') + '<span>' + esc(pinned ? s.pinned : s.pin) + '</span></button>' +
      '<button type="button" class="bookmark icon-button" data-bookmark aria-pressed="' + active + '" aria-label="' + bookmarkLabel + '" title="' + bookmarkLabel + '">' + icon('bookmark') + '</button>' +
    '</div>' +
    '<div class="card-caption"><div class="card-caption-heading"><h2><button type="button" class="project-title" data-card-details aria-label="' + details + '">' + esc(title) + '</button></h2>' +
      '<span class="card-category">' + esc(category) + '</span></div>' +
      (subtitle || actions ? '<div class="card-caption-details">' +
        (subtitle ? '<p class="project-kind">' + esc(subtitle) + '</p>' : '') +
        (actions ? '<div class="card-caption-actions">' + actions + '</div>' : '') +
      '</div>' : '') +
    '</div>' +
  '</article>';
}

function renderGrid() {
  grid.hidden = viewMode !== 'grid';
  // Reconcile previously mounted views after a catalog or account refresh.
  if (viewMode !== 'compact' && compact.cards.size) compact.setItems([], { region: t().compactView });
  if (viewMode !== 'panorama' && panorama.items.length) panorama.setItems([], panorama.labels);
  if (viewMode !== 'arc' && arc.items.length) arc.setItems([], arc.labels);
  if (viewMode !== 'dissolve' && dissolve.items.length) dissolve.setItems([], dissolve.labels);
  indexedIdeas = state.ideas.map(searchIndex);
  grid.innerHTML = state.ideas.map(cardHtml).join('') +
    (state.isAdmin ? '<button type="button" class="stage import-card" data-act="add"><span aria-hidden="true">+</span>' + esc(t().add) + '</button>' : '');
  grid.removeAttribute('aria-busy');
  applyPinOrder(false);
  gridPreviewsPending = viewMode === 'compact' || viewMode === 'gallery';
  if (gridPreviewsPending) livePreviews.reset([]);
  else mountGridPreviews();
  applyFilter('load');
}

function mountGridPreviews() {
  gridPreviewsPending = false;
  for (const card of grid.querySelectorAll('.project-card')) {
    if (card.dataset.passwordRequired === 'true') continue;
    const demo = card.querySelector('.card-demo');
    if (demo) {
      mountCardDemo(demo, t().demo);
    } else {
      const host = card.querySelector('.project-frame');
      if (host.dataset.kind === 'film') continue;
      const idea = state.ideas[Number(card.dataset.index)];
      mountCoverPreview(host, (idea.images || []).map(imgSrc).filter(Boolean), t().demo);
    }
  }
  livePreviews.reset(grid.querySelectorAll('.project-frame[data-preview-url]:not([data-kind="cover"])'));
}

function applyFilter(reason = 'filter') {
  arrange(reason, viewMode, filterCatalog);
}

function filterCatalog() {
  const query = searchText(search.value).trim();
  const terms = query ? query.split(/\s+/) : [];
  let count = 0;
  grid.querySelectorAll('.project-card').forEach(card => {
    const index = Number(card.dataset.index);
    const idea = state.ideas[index];
    const shown = (state.filter === 'all' || idea.category === state.filter) &&
      (!savedOnly || bookmarks.has(bookmarkKey(idea))) &&
      terms.every(term => indexedIdeas[index].includes(term));
    card.hidden = !shown;
    if (shown) count++;
    else card.querySelector('video')?.pause();
  });
  const importing = grid.querySelector('.import-card');
  if (importing) importing.hidden = savedOnly || Boolean(query);
  $('.intro').hidden = savedOnly || Boolean(query);
  $('#works').classList.toggle('filtered', savedOnly || Boolean(query));
  $('#search-clear').hidden = !search.value;
  $('#shortcut').classList.toggle('shortcut-hidden', Boolean(search.value));
  $('#saved').setAttribute('aria-pressed', String(savedOnly));
  document.querySelectorAll('[data-filter]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === state.filter));
  });
  const ready = !grid.hasAttribute('aria-busy');
  $('#count').textContent = ready ? t().count(count) : '';
  $('#empty-message').textContent = state.source === 'unavailable' ? t().offline : savedOnly && !bookmarks.size ? t().noSaved : t().noResults;
  $('#reset-filters').textContent = state.source === 'unavailable' ? t().retryCatalog : t().showAll;
  syncGalleryViews();
  livePreviews.schedule();
}

function resetFilters() {
  state.filter = 'all';
  search.value = '';
  savedOnly = false;
  applyFilter();
}

function toggleBookmark(button, idea) {
  const key = bookmarkKey(idea);
  const active = !bookmarks.has(key);
  if (active) bookmarks.add(key);
  else bookmarks.delete(key);
  store.set('vault-bookmarks', JSON.stringify([...bookmarks]));
  const label = (active ? t().unsave : t().bookmark) + ' · ' + pick(idea, 'title');
  button.setAttribute('aria-pressed', String(active));
  button.setAttribute('aria-label', label);
  button.title = label;
  if (savedOnly) applyFilter();
  else syncGalleryViews();
}

function applyPinOrder(sync = true) {
  const ranks = new Map(pins.map((key, rank) => [key, rank]));
  const rankOf = card => ranks.get(bookmarkKey(state.ideas[Number(card.dataset.index)])) ?? Infinity;
  const cards = [...grid.querySelectorAll('.project-card')].sort((a, b) =>
    rankOf(a) - rankOf(b) || Number(a.dataset.index) - Number(b.dataset.index));
  const focused = grid.contains(document.activeElement) ? document.activeElement : null;
  let next = grid.firstElementChild;
  for (const card of cards) {
    if (card === next) next = next.nextElementSibling;
    // Move existing cards so their demos and controls keep their state. DOM order
    // matches visual order for keyboard and screen-reader navigation.
    else if (typeof grid.moveBefore === 'function') grid.moveBefore(card, next);
    else grid.insertBefore(card, next);
  }
  if (focused && document.activeElement !== focused) focused.focus({ preventScroll: true });
  if (sync) syncGalleryViews();
  livePreviews.schedule();
}

function updatePinButtons() {
  for (const button of grid.querySelectorAll('[data-pin]')) {
    const idea = state.ideas[Number(button.closest('.project-card').dataset.index)];
    const active = pins.includes(bookmarkKey(idea));
    const label = (active ? t().unpin : t().pin) + ' · ' + pick(idea, 'title');
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', label);
    button.title = label;
    button.querySelector('span').textContent = active ? t().pinned : t().pin;
  }
}

function togglePin(button, idea, restoreFocus = true) {
  const key = bookmarkKey(idea);
  const active = !pins.includes(key);
  pins = pins.filter(saved => saved !== key);
  if (active) pins.unshift(key);
  const persisted = store.set(PIN_STORAGE_KEY, JSON.stringify(pins));
  updatePinButtons();
  arrange('pin', viewMode, () => {
    applyPinOrder();
    // Keep keyboard focus visible before measuring the new viewport.
    if (restoreFocus) {
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  });
  toast((active ? t().pinned : t().unpinned) + ' · ' + pick(idea, 'title') +
    (persisted ? '' : ' · ' + t().pinSessionOnly));
}

function renderAll() { renderStatic(); renderGrid(); }


/* ---------------- 详情 ---------------- */

const sheet = $('#sheet');
function openSheet(idea, origin) {
  if (requiresCardPassword(idea)) {
    openMemoryAccess(idea, origin);
    return;
  }
  showSheet(idea, origin);
}

const memoryAccess = $('#memory-access');
let memoryAccessRequest = null;

function dismissMemoryAccess(restoreFocus = true) {
  const request = memoryAccessRequest;
  memoryAccessRequest = null;
  if (request) {
    request.input.value = '';
    request.input.readOnly = false;
    request.input.removeAttribute('aria-invalid');
    request.submit.disabled = false;
    request.submit.textContent = request.strings.unlock;
    request.error.textContent = '';
  }
  if (memoryAccess.open) memoryAccess.close();
  if (restoreFocus && request?.returnFocus?.isConnected) request.returnFocus.focus({ preventScroll: true });
}

function openMemoryAccess(idea, origin) {
  dismissMemoryAccess(false);
  grid.querySelectorAll('video').forEach(video => video.pause());
  const s = t();
  const focused = document.activeElement;
  memoryAccess.innerHTML = `<form class="form" novalidate>
    <button type="button" class="close" data-memory-close aria-label="${s.close}">×</button>
    <h2 id="memory-access-title">${s.enterPassword}</h2>
    <p class="hint" id="memory-access-hint">${esc(s.workPasswordHint(pick(idea, 'title')))}</p>
    <section class="memory-access-field">
      <label class="field" for="memory-password"><span>${s.password}</span>
        <input id="memory-password" name="password" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="memory-access-error" required autofocus>
      </label>
    </section>
    <p class="form-msg" id="memory-access-error" aria-live="polite"></p>
    <div class="form-foot"><div class="right">
      <button type="button" class="btn ghost" data-memory-cancel>${s.cancel}</button>
      <button type="submit" class="btn primary" id="memory-access-submit">${s.unlock}</button>
    </div></div>
  </form>`;
  const form = memoryAccess.querySelector('form');
  const request = {
    input: form.querySelector('#memory-password'),
    error: form.querySelector('#memory-access-error'),
    submit: form.querySelector('[type="submit"]'),
    returnFocus: origin?.contains(focused) ? focused : origin?.querySelector('[data-card-details]'),
    strings: s,
    busy: false
  };
  memoryAccessRequest = request;
  const current = () => memoryAccessRequest === request && memoryAccess.open;
  const sayError = message => {
    request.error.textContent = message;
    request.error.classList.add('bad');
    request.input.setAttribute('aria-invalid', 'true');
    request.input.focus();
    request.input.select();
  };
  form.addEventListener('input', () => {
    request.error.textContent = '';
    request.error.classList.remove('bad');
    request.input.removeAttribute('aria-invalid');
  });
  form.querySelectorAll('[data-memory-cancel], [data-memory-close]').forEach(button => {
    button.addEventListener('click', () => { if (current()) dismissMemoryAccess(); });
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!current() || request.busy) return;
    if (!request.input.value) { sayError(s.passwordEmpty); return; }
    request.busy = true;
    request.input.readOnly = true;
    request.submit.disabled = true;
    request.submit.textContent = s.checkingPassword;
    request.error.textContent = '';
    request.input.removeAttribute('aria-invalid');
    try {
      const { data, error } = await sb.rpc('vault_unlock_work', { p_id: idea.id, p_password: request.input.value });
      if (!current()) return;
      if (error) {
        if (error.code === 'PT429') { sayError(s.passwordRateLimit); return; }
        throw error;
      }
      if (data && data.id === idea.id) {
        dismissMemoryAccess(false);
        showSheet(enrichIdea(data), origin);
        return;
      }
      sayError(s.passwordIncorrect);
    } catch {
      if (current()) sayError(s.passwordUnavailable);
    } finally {
      if (current()) {
        request.busy = false;
        request.input.readOnly = false;
        request.submit.disabled = false;
        request.submit.textContent = s.unlock;
      }
    }
  });
  memoryAccess.showModal();
  request.input.focus();
}

memoryAccess.addEventListener('cancel', event => {
  event.preventDefault();
  dismissMemoryAccess();
});
memoryAccess.addEventListener('click', event => {
  if (event.target === memoryAccess) dismissMemoryAccess();
});
memoryAccess.addEventListener('close', () => {
  // Ignore a queued close event when a fresh request has already opened.
  if (!memoryAccess.open) dismissMemoryAccess();
});

function showSheet(idea, origin) {
  sheet.dataset.workId = idea.id;
  const download = PROJECT_DOWNLOADS.get(idea.url);
  grid.querySelectorAll('video').forEach(video => video.pause());
  const s = t();
  const title = pick(idea, 'title');
  const imgs = (idea.images || []).map(imgSrc).filter(Boolean);
  const record = translatedProject(idea);
  const facts = (idea.facts || []).flatMap((fact, index) => fact?.n ? [{
    n: fact.n, label: fact[state.lang] || record?.facts[index] || (state.lang !== 'zh' && fact.en) || fact.zh || ''
  }] : []);
  const techTerms = { 'Discrete-event Simulation': s.simulation, 'Materials': s.materials, 'Physics Metadata': s.physicsMetadata, 'NVIDIA OpenUSD Assets': s.nvidiaAssets };
  const tech = idea.tech?.split(' · ').map(term => techTerms[term] || term).join(' · ');
  const host = idea.host?.replace('官方文档 / Official docs', s.officialDocs);
  const meta = [[s.type, pick(idea, 'kind')], [s.tech, tech], [s.host, host], [s.year, idea.year]].filter(([, v]) => v);
  const video = isVideo(idea.url);
  const mainHtml = video
    ? `<video src="${esc(idea.url)}" ${imgs.length ? `poster="${esc(imgs[0])}"` : ''} controls playsinline preload="metadata" aria-label="${esc(title)}"></video>`
    : imgs.length ? `<img src="${esc(imgs[0])}" alt="${esc(title)}">` : `<div class="media" style="--hue:${esc(idea.hue)}"><span class="cover-letter">${esc(title.slice(0, 1))}</span></div>`;
  sheet.innerHTML = `<div class="sheet-in">
    <div class="gallery" style="--preview-accent:${previewAccent(idea)}">
      <div class="main${video ? ' video' : ''}">${mainHtml}</div>
      ${imgs.length > 1 && !video ? `<div class="thumbs">${imgs.map((src, j) => `<button type="button" aria-label="${j + 1}" aria-current="${j === 0}" data-src="${esc(src)}"><img src="${esc(src)}" alt=""></button>`).join('')}</div>` : ''}
    </div>
    <div class="info">
      <button type="button" class="close" aria-label="${s.close}" autofocus>×</button>
      <h2 id="sheet-title">${esc(title)}</h2>
      ${pick(idea, 'lead') || pick(idea, 'line') ? `<p class="lead">${esc(pick(idea, 'lead') || pick(idea, 'line'))}</p>` : ''}
      ${facts.length ? `<div class="facts">${facts.map(f => `<div><b>${esc(f.n)}</b><span>${esc(f.label)}</span></div>`).join('')}</div>` : ''}
      ${meta.length ? `<dl class="meta">${meta.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
      <div class="actions">
        ${isHttp(idea.url) ? `<a class="btn primary" href="${esc(idea.url)}" target="_blank" rel="noopener">${video ? s.openVideo : ['other', 'factory'].includes(idea.category) ? s.openResource : s.open} ↗</a>` : ''}
        ${download ? `<a class="btn ghost" href="${download.path}" download="${download.name}">${s[download.label]}</a>` : ''}
        ${isHttp(idea.repo) ? `<a class="btn ghost" href="${esc(idea.repo)}" target="_blank" rel="noopener">${s.source} ↗</a>` : ''}
        ${tutorials[idea.url] ? `<button type="button" class="btn ghost" data-tutorial>${s.tutorial}</button>` : ''}
        ${state.isAdmin && idea.id ? `<span class="admin-actions">
          <button type="button" class="btn ghost" data-work-password>${workPasswordLabels(state.lang)[idea.password_required ? 'manage' : 'set']}</button>
          <button type="button" class="btn ghost" data-edit>${s.edit}</button><button type="button" class="btn danger" data-delete>${s.remove}</button>
        </span>` : ''}
      </div>
    </div>
  </div>`;
  const main = sheet.querySelector('.main img');
  sheet.querySelectorAll('.thumbs button').forEach(b => b.addEventListener('click', () => {
    main.src = b.dataset.src;
    sheet.querySelectorAll('.thumbs button').forEach(x => x.setAttribute('aria-current', String(x === b)));
  }));
  sheet.querySelector('.close').addEventListener('click', () => dismissSheet(sheet));
  sheet.querySelector('[data-work-password]')?.addEventListener('click', () => {
    if (!state.isAdmin || !sb || !idea.id) return;
    openWorkPasswordSettings({
      sheet, title, lang: state.lang, locked: !!idea.password_required,
      save: async password => {
        const { data, error } = await sb.rpc('vault_set_work_password', {
          p_id: idea.id,
          p_password: password
        });
        if (error || !data) throw new Error('Password update failed');
      },
      onSaved: async message => {
        store.set('vault-access-change', JSON.stringify({ id: idea.id, change: crypto.randomUUID() }));
        sheet.close();
        await reload();
        toast(message);
      }
    });
  });
  sheet.querySelector('[data-edit]')?.addEventListener('click', () => { sheet.close(); openEditor(idea); });
  sheet.querySelector('[data-delete]')?.addEventListener('click', () => deleteIdea(idea));
  sheet.querySelector('[data-tutorial]')?.addEventListener('click', () => openTutorial(idea.url));
  sheet.showModal();
  enhanceCatalogPreview(sheet, screenRoomDialog.open ? {
    motionSrc: catalogFilms.get(idea.url) || '', type: pick(idea, 'kind'), previewLabel: s.preview
  } : null);
  expandSheet(sheet, origin);
}

/* ---------------- 教程 ---------------- */

const tutorialDlg = $('#tutorial');
function openTutorial(url) {
  const tut = tutorials[url];
  if (!tut) return;
  const s = t();
  const translation = catalog?.tutorials[url];
  const copy = tut[state.lang] || translation?.copy || tut.en || tut.zh;
  const imgs = (tut.images || []).map((im, index) => ({
    src: im.src, caption: im[state.lang] || translation?.captions[index] || im.en || im.zh || ''
  }));
  tutorialDlg.innerHTML = `<div class="tut">
    <div class="tut-media">
      <a class="tut-main" href="${esc(imgs[0]?.src || '')}" target="_blank" rel="noopener"><img src="${esc(imgs[0]?.src || '')}" alt="${esc(imgs[0]?.caption || '')}"></a>
      <p class="tut-cap">${esc(imgs[0]?.caption || '')}</p>
      ${imgs.length > 1 ? `<div class="thumbs">${imgs.map((im, j) => `<button type="button" aria-label="${esc(im.caption)}" aria-current="${j === 0}" data-i="${j}"><img src="${esc(im.src)}" alt=""></button>`).join('')}</div>` : ''}
    </div>
    <div class="tut-text">
      <button type="button" class="close" aria-label="${s.close}" autofocus>×</button>
      <h2 id="tutorial-title">${esc(copy.title)}</h2>
      ${(copy.sections || []).map(sec => `<section><h3>${esc(sec.h)}</h3><p>${esc(sec.p)}</p></section>`).join('')}
    </div>
  </div>`;
  const link = tutorialDlg.querySelector('.tut-main');
  const img = link.querySelector('img');
  const caption = tutorialDlg.querySelector('.tut-cap');
  tutorialDlg.querySelectorAll('.thumbs button').forEach(b => b.addEventListener('click', () => {
    const im = imgs[+b.dataset.i];
    img.src = link.href = im.src;
    img.alt = caption.textContent = im.caption;
    tutorialDlg.querySelectorAll('.thumbs button').forEach(x => x.setAttribute('aria-current', String(x === b)));
  }));
  tutorialDlg.querySelector('.close').addEventListener('click', () => dismissSheet(tutorialDlg));
  tutorialDlg.showModal();
  expandSheet(tutorialDlg, sheet.querySelector('.main'));
}

for (const d of document.querySelectorAll('dialog.sheet')) {
  d.addEventListener('click', e => {
    if (e.target !== d || d.id === 'editor' || d.id === 'memory-access') return;
    if (d === sheet || d === tutorialDlg) dismissSheet(d);
    else d.close();
  });
}
sheet.addEventListener('close', () => {
  if (!sheet.open) { sheet.querySelector('video')?.pause(); sheet.replaceChildren(); }
});
tutorialDlg.addEventListener('close', () => { if (!tutorialDlg.open) tutorialDlg.replaceChildren(); });

/* ---------------- 登录 ---------------- */

const loginDlg = $('#login');
function openLogin() {
  const s = t();
  if (state.user && !state.isAdmin) {
    loginDlg.innerHTML = `<div class="form">
      <button type="button" class="close" aria-label="${s.close}">×</button>
      <h2 id="login-title">${s.notAdminTitle}</h2>
      <p class="hint">${s.notAdminHint}</p>
      <div class="uid"><span style="flex:1">${esc(state.user.id)}</span><button type="button" class="pill" data-copy>${s.copy}</button></div>
      <div class="form-foot"><span></span><div class="right"><button type="button" class="btn ghost" data-out>${s.signOut}</button></div></div>
    </div>`;
    loginDlg.querySelector('[data-copy]').addEventListener('click', async e => {
      try { await navigator.clipboard.writeText(state.user.id); e.target.textContent = s.copied; } catch {}
    });
    loginDlg.querySelector('[data-out]').addEventListener('click', signOut);
  } else {
    loginDlg.innerHTML = `<form class="form" novalidate>
      <button type="button" class="close" aria-label="${s.close}">×</button>
      <h2 id="login-title">${s.loginTitle}</h2>
      <section class="row" style="grid-template-columns:1fr">
        <label class="field"><span>${s.email}</span><input name="email" type="email" autocomplete="username" required></label>
        <label class="field"><span>${s.password}</span><input name="password" type="password" autocomplete="current-password" minlength="8" required></label>
      </section>
      <p class="form-msg" data-msg aria-live="polite"></p>
      <div class="form-foot">
        <div class="left"><button type="button" class="btn ghost" data-signup>${s.signUp}</button></div>
        <div class="right"><button type="submit" class="btn primary">${s.signIn}</button></div>
      </div>
    </form>`;
    const form = loginDlg.querySelector('form');
    const msg = loginDlg.querySelector('[data-msg]');
    const say = (text, bad) => { msg.textContent = text; msg.classList.toggle('bad', !!bad); };
    const creds = () => {
      const email = form.email.value.trim(), password = form.password.value;
      if (!email || !password) { say(s.needEmail, true); return null; }
      if (password.length < 8) { say(s.pwShort, true); return null; }
      return { email, password };
    };
    form.addEventListener('input', () => say(''));
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const c = creds(); if (!c) return;
      const btn = form.querySelector('[type=submit]'); btn.disabled = true;
      const { error } = await sb.auth.signInWithPassword(c);
      btn.disabled = false;
      if (error) say(error.message, true); else loginDlg.close();
    });
    form.querySelector('[data-signup]').addEventListener('click', async e => {
      const c = creds(); if (!c) return;
      e.target.disabled = true;
      const { data, error } = await sb.auth.signUp({ ...c, options: { emailRedirectTo: location.href.split('#')[0] } });
      e.target.disabled = false;
      if (error) say(error.message, true);
      else if (data.session) loginDlg.close();
      else say(s.signUpDone);
    });
  }
  loginDlg.querySelector('.close').addEventListener('click', () => loginDlg.close());
  loginDlg.showModal();
}

async function signOut() {
  await sb?.auth.signOut();
  loginDlg.close();
}

/* ---------------- 编辑器 ---------------- */

const editor = $('#editor');
let pics = [];   // { src, blob? } —— 有 blob 的是还没上传的新图

function openEditor(idea = null) {
  const s = t();
  const v = idea || { category: '3d', status: 'live', year: new Date().getFullYear(), hue: '#ff9a3c', published: true, facts: [], tags_zh: [], tags_en: [] };
  pics = (idea?.images || []).filter(imgSrc).map(src => ({ src }));
  const facts = [0, 1, 2].map(i => v.facts?.[i] || {});
  const opt = (name, map, cur) => Object.entries(map).map(([k, l]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${l}</option>`).join('');
  const inp = (name, label, val, attrs = '') => `<label class="field"><span>${label}</span><input name="${name}" value="${esc(val ?? '')}" ${attrs}></label>`;
  const area = (name, label, val, attrs = '') => `<label class="field"><span>${label}</span><textarea name="${name}" ${attrs}>${esc(val ?? '')}</textarea></label>`;
  editor.innerHTML = `<form class="form" novalidate>
    <button type="button" class="close" aria-label="${s.close}">×</button>
    <h2 id="editor-title">${idea ? s.editorEdit : s.editorNew}</h2>
    <div class="json-tools">
      <label class="pill">${s.jsonImport}<input type="file" accept="application/json,.json" data-json></label>
      <button type="button" class="pill" data-export>${s.jsonExport}</button>
      <button type="button" class="pill" data-template>${s.jsonTemplate}</button>
    </div>

    <section>
      <h3>${s.secImages}</h3>
      <label class="drop" data-drop><b>${s.dropTitle}</b><input type="file" accept="image/*" multiple data-files></label>
      <div class="pics" data-pics></div>
    </section>

    <section>
      <h3>${s.secBasic}</h3>
      <div class="row two">${inp('title_zh', s.titleZh, v.title_zh, 'maxlength="60" required')}${inp('title_en', s.titleEn, v.title_en, 'maxlength="80"')}</div>
      <div class="row" style="margin-top:12px">
        <label class="field"><span>${s.category}</span><select name="category">${opt('category', UI[state.lang].filters, v.category).replace(/<option value="all"[^>]*>[^<]*<\/option>/, '')}</select></label>
        <label class="field"><span>${s.statusL}</span><select name="status">${opt('status', s.status, v.status)}</select></label>
        ${inp('year', s.yearL, v.year, 'type="number" min="2000" max="2100"')}
        <label class="field"><span>${s.hue}</span><input name="hue" type="color" value="${esc(v.hue || '#ff9a3c')}"></label>
      </div>
    </section>

    <section>
      <h3>${s.secCopy}</h3>
      <div class="row two">${inp('kind_zh', s.kindZh, v.kind_zh, 'maxlength="40"')}${inp('kind_en', s.kindEn, v.kind_en, 'maxlength="60"')}</div>
      <div class="row two" style="margin-top:12px">${area('line_zh', s.lineZh, v.line_zh, 'maxlength="120" style="min-height:72px"')}${area('line_en', s.lineEn, v.line_en, 'maxlength="240" style="min-height:72px"')}</div>
      <div class="row two" style="margin-top:12px">${area('lead_zh', s.leadZh, v.lead_zh, 'maxlength="1200"')}${area('lead_en', s.leadEn, v.lead_en, 'maxlength="2400"')}</div>
      <div class="row two" style="margin-top:12px">
        ${inp('tags_zh', s.tagsZh, (v.tags_zh || []).join(', '))}
        ${inp('tags_en', s.tagsEn, (v.tags_en || []).join(', '))}
      </div>
    </section>

    <section>
      <h3>${s.secFacts}</h3>
      <div class="facts-edit">${facts.map((f, i) => `<div class="row">
        ${inp(`fact_n_${i}`, s.factN, f.n, 'maxlength="12"')}${inp(`fact_zh_${i}`, s.factZh, f.zh, 'maxlength="20"')}${inp(`fact_en_${i}`, s.factEn, f.en, 'maxlength="30"')}
      </div>`).join('')}</div>
    </section>

    <section>
      <h3>${s.secLinks}</h3>
      <div class="row two">${inp('url', s.url, v.url, 'type="url" placeholder="https://"')}${inp('repo', s.repo, v.repo, 'type="url" placeholder="https://"')}</div>
      <div class="row two" style="margin-top:12px">${inp('tech', s.techL, v.tech, 'maxlength="80"')}${inp('host', s.hostL, v.host, 'maxlength="60"')}</div>
      <label class="check" style="margin-top:16px"><input type="checkbox" name="published" ${v.published !== false ? 'checked' : ''}>${s.publish}</label>
    </section>

    <p class="form-msg" data-msg aria-live="polite"></p>
    <div class="form-foot">
      <div class="right">
        <button type="button" class="btn ghost" data-cancel>${s.cancel}</button>
        <button type="submit" class="btn primary">${s.save}</button>
      </div>
    </div>
  </form>`;

  const form = editor.querySelector('form');
  const msg = editor.querySelector('[data-msg]');
  const say = (text, bad) => { msg.textContent = text; msg.classList.toggle('bad', !!bad); };
  let hueTouched = !!idea;
  form.hue.addEventListener('input', () => { hueTouched = true; });

  const drawPics = () => {
    editor.querySelector('[data-pics]').innerHTML = pics.map((p, i) => `<div class="pic">
      <img src="${esc(p.src)}" alt="">
      ${i === 0 ? `<span class="tag">${s.cover}</span>` : ''}
      <span class="ops">${i ? `<button type="button" data-up="${i}" aria-label="${s.moveUp}">←</button>` : ''}<button type="button" data-rm="${i}" aria-label="${s.del}">×</button></span>
    </div>`).join('');
  };
  drawPics();
  editor.querySelector('[data-pics]').addEventListener('click', e => {
    const up = e.target.closest('[data-up]'), rm = e.target.closest('[data-rm]');
    if (up) { const i = +up.dataset.up; [pics[i - 1], pics[i]] = [pics[i], pics[i - 1]]; drawPics(); }
    if (rm) { const [p] = pics.splice(+rm.dataset.rm, 1); if (p.blob) URL.revokeObjectURL(p.src); drawPics(); }
  });

  const addFiles = async files => {
    say('');
    for (const file of files) {
      if (pics.length >= MAX_PICS) { say(s.tooMany, true); break; }
      if (!file.type.startsWith('image/')) { say(s.notImage, true); continue; }
      if (file.size > 20 * 1024 * 1024) { say(s.tooBig, true); continue; }
      const blob = await compressImage(file);
      pics.push({ src: URL.createObjectURL(blob), blob });
      if (pics.length === 1 && !hueTouched) {
        const hue = await hueFromBlob(blob);
        if (hue) form.hue.value = hue;
      }
    }
    drawPics();
  };
  const drop = editor.querySelector('[data-drop]');
  editor.querySelector('[data-files]').addEventListener('change', e => { addFiles([...e.target.files]); e.target.value = ''; });
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); addFiles([...e.dataTransfer.files]); });

  editor.querySelector('[data-json]').addEventListener('change', async e => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    let parsed;
    try { parsed = JSON.parse(await file.text()); } catch { say(s.jsonBad, true); return; }
    const list = (Array.isArray(parsed) ? parsed : [parsed]).filter(x => x && typeof x === 'object' && x.title_zh);
    if (!list.length) { say(s.jsonBad, true); return; }
    if (list.length === 1) { fillForm(form, list[0]); pics = (list[0].images || []).filter(imgSrc).map(src => ({ src })); hueTouched = true; drawPics(); say(s.jsonFilled); return; }
    if (!confirm(s.jsonBatch(list.length))) return;
    const base = nextSort();
    const rows = list.map((x, i) => ({ ...clean(x), sort: base + i * 10 }));
    const { error } = await sb.from('vault_ideas').insert(rows);
    if (error) { say(error.message, true); return; }
    editor.close(); toast(s.jsonDone(rows.length)); await reload();
  });
  editor.querySelector('[data-export]').addEventListener('click', () =>
    download('idea-vault.json', state.ideas.map(x => Object.fromEntries(FIELDS.map(f => [f, x[f]])))));
  editor.querySelector('[data-template]').addEventListener('click', () =>
    download('idea-vault-template.json', [{
      category: '3d', status: 'wip', year: new Date().getFullYear(), hue: '#ff9a3c', published: true,
      url: 'https://example.com', repo: null, images: ['https://example.com/cover.webp'],
      title_zh: '作品名', title_en: 'Project name', kind_zh: '3D 交互场景', kind_en: '3D interactive scene',
      line_zh: '一句话介绍', line_en: 'One-line pitch', lead_zh: '详细介绍', lead_en: 'Longer description',
      tags_zh: ['Three.js'], tags_en: ['Three.js'], facts: [{ n: '3', zh: '个场景', en: 'scenes' }], tech: 'Three.js', host: 'GitHub Pages'
    }]));

  editor.querySelector('[data-cancel]').addEventListener('click', () => editor.close());
  editor.querySelector('.close').addEventListener('click', () => editor.close());
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const row = readForm(form);
    if (!row.title_zh) { say(s.needTitle, true); form.title_zh.focus(); return; }
    if ((row.url && !isHttp(row.url)) || (row.repo && !isHttp(row.repo))) { say(s.badUrl, true); return; }
    const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = s.saving;
    const uploaded = [];
    try {
      const fresh = pics.filter(p => p.blob);
      let n = 0;
      for (const p of pics) {
        if (!p.blob) continue;
        say(s.uploading(++n, fresh.length));
        const ext = p.blob.type === 'image/gif' ? 'gif' : p.blob.type === 'image/jpeg' ? 'jpg' : 'webp';
        const path = `ideas/${crypto.randomUUID()}.${ext}`;
        const { error } = await sb.storage.from(BUCKET).upload(path, p.blob, { contentType: p.blob.type, cacheControl: '31536000' });
        if (error) throw error;
        uploaded.push(path);
        URL.revokeObjectURL(p.src);
        p.src = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
        delete p.blob;
      }
      row.images = pics.map(p => p.src);
      say(s.saving);
      const res = idea
        ? await sb.from('vault_ideas').update(row).eq('id', idea.id)
        : await sb.from('vault_ideas').insert({ ...row, sort: nextSort() });
      if (res.error) throw res.error;
      if (idea) await removeFiles((idea.images || []).filter(src => !row.images.includes(src)));
      editor.close();
      toast(row.published ? s.saved : s.savedDraft);
      await reload();
    } catch (err) {
      if (uploaded.length) await sb.storage.from(BUCKET).remove(uploaded);
      say(err.message || String(err), true);
      btn.disabled = false; btn.textContent = s.save;
    }
  });
  editor.showModal();
}

function fillForm(form, x) {
  for (const f of ['title_zh', 'title_en', 'kind_zh', 'kind_en', 'line_zh', 'line_en', 'lead_zh', 'lead_en', 'url', 'repo', 'tech', 'host', 'year', 'category', 'status']) {
    if (form[f] && x[f] != null) form[f].value = x[f];
  }
  if (/^#[0-9a-f]{6}$/i.test(x.hue || '')) form.hue.value = x.hue;
  form.tags_zh.value = (x.tags_zh || []).join(', ');
  form.tags_en.value = (x.tags_en || []).join(', ');
  form.published.checked = x.published !== false;
  [0, 1, 2].forEach(i => {
    const f = x.facts?.[i] || {};
    form[`fact_n_${i}`].value = f.n || ''; form[`fact_zh_${i}`].value = f.zh || ''; form[`fact_en_${i}`].value = f.en || '';
  });
}

function readForm(form) {
  const val = n => form[n].value.trim();
  const opt = n => val(n) || null;
  const list = n => val(n).split(/[,，、]/).map(x => x.trim()).filter(Boolean).slice(0, 8);
  const year = parseInt(val('year'), 10);
  return {
    title_zh: val('title_zh'), title_en: opt('title_en'),
    category: val('category'), status: val('status'), year: Number.isFinite(year) ? year : null, hue: val('hue'),
    kind_zh: opt('kind_zh'), kind_en: opt('kind_en'), line_zh: opt('line_zh'), line_en: opt('line_en'),
    lead_zh: opt('lead_zh'), lead_en: opt('lead_en'), tags_zh: list('tags_zh'), tags_en: list('tags_en'),
    facts: [0, 1, 2].map(i => ({ n: val(`fact_n_${i}`), zh: val(`fact_zh_${i}`), en: val(`fact_en_${i}`) })).filter(f => f.n),
    url: opt('url'), repo: opt('repo'), tech: opt('tech'), host: opt('host'),
    published: form.published.checked
  };
}

function clean(x) {
  const row = {};
  for (const f of FIELDS) if (f !== 'sort' && x[f] !== undefined) row[f] = x[f];
  row.images = (row.images || []).filter(imgSrc).slice(0, 8);
  return row;
}

const nextSort = () => Math.max(0, ...state.ideas.map(i => i.sort || 0)) + 10;

async function deleteIdea(idea) {
  const s = t();
  if (!confirm(s.confirmDelete(pick(idea, 'title')))) return;
  const { error } = await sb.from('vault_ideas').delete().eq('id', idea.id);
  if (error) { toast(error.message); return; }
  await removeFiles(idea.images || []);
  sheet.close();
  toast(s.deleted);
  await reload();
}

async function removeFiles(urls) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const paths = urls.filter(u => u.includes(marker)).map(u => decodeURIComponent(u.split(marker)[1]));
  if (paths.length) await sb.storage.from(BUCKET).remove(paths);
}

/* ---------------- 工具 ---------------- */

async function compressImage(file) {
  if (file.type === 'image/gif') return file;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const blob = await new Promise(r => canvas.toBlob(r, 'image/webp', .86));
  return blob && blob.type === 'image/webp' ? blob : new Promise(r => canvas.toBlob(r, 'image/jpeg', .86));
}

// 取封面里最鲜艳的颜色作为卡片主色
async function hueFromBlob(blob) {
  try {
    const bmp = await createImageBitmap(blob);
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const ctx = c.getContext('2d'); ctx.drawImage(bmp, 0, 0, 32, 32); bmp.close();
    const d = ctx.getImageData(0, 0, 32, 32).data;
    let r = 0, g = 0, b = 0, w = 0;
    for (let i = 0; i < d.length; i += 4) {
      const max = Math.max(d[i], d[i + 1], d[i + 2]), min = Math.min(d[i], d[i + 1], d[i + 2]);
      const sat = max ? (max - min) / max : 0, weight = sat * sat * (max / 255);
      r += d[i] * weight; g += d[i + 1] * weight; b += d[i + 2] * weight; w += weight;
    }
    if (w < 1) return null;
    return '#' + [r, g, b].map(v => Math.round(v / w).toString(16).padStart(2, '0')).join('');
  } catch { return null; }
}

function download(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let toastTimer;
function toast(text) {
  const el = $('#toast');
  el.classList.remove('is-leaving');
  el.textContent = text; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('is-leaving');
    toastTimer = setTimeout(() => { el.hidden = true; }, 240);
  }, 2560);
}

async function reload() { await loadIdeas(); renderAll(); }

/* ---------------- 事件与启动 ---------------- */

document.addEventListener('click', event => {
  const viewButton = event.target.closest('[data-view-mode]');
  if (viewButton) selectViewMode(viewButton.dataset.viewMode);
  const filter = event.target.closest('[data-filter]');
  if (filter) {
    state.filter = filter.dataset.filter;
    applyFilter();
    const row = filter.parentElement;
    if (row.scrollWidth > row.clientWidth) {
      const bounds = filter.getBoundingClientRect();
      const frame = row.getBoundingClientRect();
      if (bounds.left < frame.left || bounds.right > frame.right) {
        row.scrollBy({ left: bounds.left + bounds.width / 2 - frame.left - frame.width / 2 });
      }
    }
  }
  const card = event.target.closest('.project-card');
  if (card) {
    const idea = state.ideas[Number(card.dataset.index)];
    if (event.target.closest('[data-card-details]')) openSheet(idea, card);
    const bookmark = event.target.closest('[data-bookmark]');
    if (bookmark) toggleBookmark(bookmark, idea);
    const pin = event.target.closest('[data-pin]');
    if (pin) togglePin(pin, idea);
  }
  const act = event.target.closest('[data-act]')?.dataset.act;
  if (act === 'add') openEditor();
  if (act === 'login') openLogin();
  if (act === 'signout') signOut();
});
addEventListener('hashchange', renderAdminBar);
addEventListener('storage', event => {
  if (event.key === 'vault-access-change') {
    let id;
    try { id = JSON.parse(event.newValue)?.id; } catch { return; }
    if (!id) return;
    if (sheet.open && sheet.dataset.workId === id) {
      if (tutorialDlg.open) tutorialDlg.close();
      sheet.close();
    }
    if (memoryAccess.open) dismissMemoryAccess();
    reload();
    return;
  }
  if (event.key === 'vault-theme' || event.key === null) {
    themePreference = store.get('vault-theme');
    renderTheme();
  }
  if ((event.key === VIEW_MODE_STORAGE_KEY || event.key === null) && requestedMode !== 'gallery') {
    const mode = readViewMode();
    history.replaceState({ ...history.state, vaultDisplayMode: mode }, '');
    setViewMode(mode);
  }
  if (event.key !== PIN_STORAGE_KEY && event.key !== null) return;
  pins = readPins();
  updatePinButtons();
  applyPinOrder();
});

function updateSearch() {
  if (search.value.trim()) scrollTo({ top: 0, behavior: 'instant' });
  applyFilter('search');
}
search.addEventListener('input', updateSearch);
$('#search-form').addEventListener('submit', event => {
  event.preventDefault();
  updateSearch();
  search.blur();
  $('#works').scrollIntoView({ block: 'start' });
});
$('#search-clear').addEventListener('click', () => {
  search.value = '';
  updateSearch();
  search.focus();
});
$('#reset-filters').addEventListener('click', () => {
  if (state.source === 'unavailable' && !sb) location.reload();
  else if (state.source === 'unavailable') reload();
  else resetFilters();
});
addEventListener('online', () => { if (state.source === 'unavailable') reload(); });
$('#saved').addEventListener('click', () => {
  savedOnly = !savedOnly;
  search.value = '';
  state.filter = 'all';
  applyFilter();
  $('#works').scrollIntoView({ block: 'start' });
});
themeSwitch.addEventListener('click', () => {
  themePreference = themePreference === 'dark' ? 'light' : 'dark';
  store.set('vault-theme', themePreference);
  changeTheme(themeSwitch, renderTheme);
});
$('#shortcut').textContent = navigator.platform.toLowerCase().includes('mac') ? '⌘ K' : 'Ctrl K';
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
    event.preventDefault();
    search.focus();
    search.select();
  }
});

renderStatic();
grid.innerHTML = '<div class="stage skeleton" aria-hidden="true"></div>'.repeat(3);

const session = sb ? (await sb.auth.getSession()).data.session : null;
await Promise.all([refreshAuth(session), loadIdeas()]);
renderAll();
// Share a published project's sheet by its repository name.
const sharedWork = new URL(location.href).searchParams.get('work');
if (sharedWork && !screenRoomDialog.open) {
  const index = state.ideas.findIndex(idea => idea.repo === 'https://github.com/SugarVei/' + sharedWork);
  if (index >= 0) {
    const card = grid.querySelector('[data-index="' + index + '"]');
    openSheet(state.ideas[index], grid.hidden ? null : card);
    const dialog = requiresCardPassword(state.ideas[index]) ? memoryAccess : sheet;
    dialog.addEventListener('close', () => {
      const url = new URL(location.href);
      url.searchParams.delete('work');
      history.replaceState(history.state, '', url);
    }, { once: true });
  }
}
if (sb) {
  sb.auth.onAuthStateChange((event, session) => {
    if (event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') return;
    // Run database calls outside the auth callback.
    setTimeout(async () => {
      const changedUser = (state.user?.id ?? null) !== (session?.user?.id ?? null);
      if (changedUser) {
        catalogRequest++;
        dismissMemoryAccess(false);
        for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
        state.ideas = [];
        state.isAdmin = false;
        renderAll();
      }
      await refreshAuth(session);
      await reload();
    }, 0);
  });
}
