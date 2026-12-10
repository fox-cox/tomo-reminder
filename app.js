const icons = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chart: '<path d="M4 4v16h16M8 15v-3m5 3V8m5 7V5"/>',
  next: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="#faf4e6"/><circle cx="15" cy="17" r="2" fill="#faf4e6"/>',
  heart: '<path d="M20.8 8.6c0 4.4-8.8 9.8-8.8 9.8S3.2 13 3.2 8.6A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.8 1.6Z"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
const view = document.querySelector('#view');
const nav = document.querySelector('#nav');
const sheet = document.querySelector('#sheet');
document.querySelector('#settings-button').innerHTML = icon('settings');

const reasons = [
  {value:'Cari hiburan', label:'Lagi sedih 🥹 butuh hiburan'},
  {value:'Rehat dari tugas', label:'Rehat duluu dari serangan tugas-tugas 🤯'},
  {value:'Lagi bosan', label:'Gabut and bosen banget nih 🥱'},
  {value:'Cari informasi', label:'Mau cari informasi! 🧐'}
];
const platforms = ['Instagram', 'TikTok', 'X', 'Lainnya'];
const moods = [
  {name:'Lega', expression:'happy', color:'#52723b'},
  {name:'Lelah', expression:'tired', color:'#bb4135'},
  {name:'Biasa', expression:'neutral', color:'#946017'}
];
const minute = 60_000;
const week = 7 * 24 * 60 * minute;
const storageKey = 'tomo-sessions-v1';
let entries = [];
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) entries = saved;
} catch {}
let page = 'home';
let setup = {reason:'', duration:25, platform:'Instagram'};
let session = null;
let mood = '';
let note = '';
let success = '';
let dialogType = '';
let storageWarning = '';

const safe = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);
const title = (label, heading, detail, expression = '') =>
  `<div class="title ${expression ? 'title--mascot' : ''}"><span class="kicker">${label}</span><h2>${heading}</h2><p>${detail}</p>${expression ? mascot(expression,'spot') : ''}</div>`;
const button = (label, action, variant = 'primary', extra = '') => `<button class="${variant}" data-act="${action}" ${extra}>${label}</button>`;
const choice = (label, type, value, selected) => `<button class="choice" data-act="${type}" data-value="${value}" aria-pressed="${selected}">${label}</button>`;

function mascot(expression = 'happy', size = 'hero') {
  return `<span class="tomo-art tomo-art--${size}" aria-hidden="true">
    <span class="mascot mascot--${expression}"><span class="fruit"></span><span class="leaf"></span>
    <i class="brow left"></i><i class="brow right"></i><i class="eye left"></i><i class="eye right"></i>
    <i class="cheek left"></i><i class="cheek right"></i><i class="mouth"></i></span>
  </span>`;
}

function home() {
  return `<div class="hero" role="img" aria-label="Maskot Tomo, tomat yang tersenyum">
    <span class="tag">✦ TEMAN SCROLL-MU</span>
    <span class="spark one">✦</span><span class="spark two">✧</span><span class="spark three">✦</span>
    <div class="ground"></div>
    ${mascot()}
  </div>
  <div class="welcome"><span class="kicker">HAI, AKU TOMO!</span><h2>Yuk, scroll<br>lebih sadar.</h2><p>Ambil jeda kecil, kenali rasamu.</p></div>
  ${button(`Mulai check-in ${icon('next')}`, 'check')}
  <button class="shortcut" data-act="weekly"><span class="tile">${icon('chart')}</span><span><strong>Cermin mingguan</strong><small>Lihat pola scrolling dan emosimu</small></span>${icon('next')}</button>`;
}

function check() {
  return `${title('SEBELUM SCROLL', 'Mau ngapain?', 'Luangkan sebentar untuk mengenali tujuanmu.','neutral')}
  <div class="choices reason-choices" role="group" aria-label="Alasan scrolling">
    ${reasons.map(({label,value}) => choice(label,'reason',value,setup.reason===value)).join('')}
  </div>
  <span class="field-label" id="platform-label">Platform</span>
  <div class="options" role="group" aria-labelledby="platform-label">${platforms.map(platform => choice(platform,'platform',platform,setup.platform===platform)).join('')}</div>
  <span class="field-label" id="duration-label">Ingatkan aku setelah</span>
  <div class="options" role="group" aria-labelledby="duration-label">${[10,15,25,40].map(duration => choice(duration+' mnt','duration',duration,setup.duration===duration)).join('')}</div>
  <div class="stack">${button(`Mulai sesi ${icon('next')}`,'start')}${button('Lewati pertanyaan tujuan','skip','text-button')}</div>`;
}

function playing() {
  return `${title('SESI DEMO', `Lagi scroll di ${session.platform}.`, 'Coba alurnya di feed contoh ini.')}
  <div class="timer">
    ${mascot(session.extended ? 'annoyed' : 'neutral','spot')}
    <div><small>Pengingat jeda</small><strong id="countdown"></strong>
    <small>${session.extended ? 'Sesi diperpanjang 5 menit' : `Target sesi ${session.duration} menit`}</small></div>
  </div>
  <div class="feed"><article><strong>🌱  Teman kampus</strong><p>Sudah sempat lihat langit hari ini?</p></article>
  <article><strong>🍅  Dapur akhir pekan</strong><p>Roti panggang, tomat, dan sedikit garam.</p></article></div>
  <div class="stack">${button('Simulasikan pengingat','simulate')}${button('Akhiri sesi & check-in','finish','secondary')}</div>`;
}

function reflect() {
  return `${title('SESUDAH SCROLL', 'Sekarang rasanya gimana?', 'Pilih perasaan yang paling pas buatmu.')}
  <div class="reflection-art">${mascot('happy','reaction')}<span aria-hidden="true">✦</span></div>
  <div class="moods" role="group" aria-label="Perasaan setelah scrolling">
  ${['Lega','Biasa','Lelah'].map(name=>{
    const item = moods.find(option=>option.name===name);
    return choice(`${mascot(item.expression,'mood')}${item.name}`,'mood',item.name,mood===item.name);
  }).join('')}
  </div>
  <label class="field-label" for="note">Catatan singkat <small>(opsional)</small></label>
  <input id="note" class="note" maxlength="160" value="${safe(note)}" placeholder="Ada yang ingin kamu ingat?">
  <div class="stack" style="margin-top:14px">${button(`Simpan check-in ${icon('heart')}`,'save','primary',mood?'':'disabled')}</div>`;
}

function weekly() {
  const current = entries.filter(entry=>entry.time > Date.now()-week);
  const groups = platforms.map(platform=>{
    const counts = moods.map(item=>({
      ...item,
      count:current.filter(entry=>entry.platform===platform && entry.mood===item.name).length
    }));
    return {platform,counts,total:counts.reduce((sum,item)=>sum+item.count,0)};
  }).filter(group=>group.total);
  const scale = Math.max(1,...groups.map(group=>group.total));
  return `${title('7 HARI TERAKHIR','Cermin mingguan','Lihat perasaanmu setelah scrolling di tiap aplikasi.','happy')}
    ${success ? `<div class="success" role="status">${success}</div>` : ''}
    <div class="panel"><div class="row"><strong>Emosi per aplikasi</strong><span>${current.length} check-in</span></div>
    ${groups.length ? `<div class="recap">${groups.map(group=>`<section class="platform-chart" aria-label="${group.platform}">
      <div class="row"><strong>${group.platform}</strong><span>${group.total} sesi</span></div>
      <div class="bar bar--stack" aria-hidden="true">
        <div class="bar-fill" style="width:${group.total/scale*100}%">
          ${group.counts.filter(item=>item.count).map(item=>`<span style="--bar:${item.color};flex:${item.count}"></span>`).join('')}
        </div>
      </div>
      <ul class="chart-counts">${group.counts.map(item=>`<li><i style="--bar:${item.color}" aria-hidden="true"></i>${item.name} <b>${item.count}</b></li>`).join('')}</ul>
    </section>`).join('')}</div>` : '<p>Selesaikan satu sesi untuk mulai melihat pola perasaanmu.</p>'}</div>
    ${current.length ? `<div class="history"><h3>Sesi terbaru</h3>${current.slice(0,8).map(entry=>`<article><div class="row"><strong>${safe(entry.platform)} · ${safe(entry.mood)}</strong><span>${new Date(entry.time).toLocaleDateString('id-ID',{day:'numeric',month:'short'})}</span></div><small>${safe(entry.reason || 'Tanpa tujuan tercatat')}${entry.note ? ' · '+safe(entry.note) : ''}</small></article>`).join('')}</div>` : `<div class="stack" style="margin-top:14px">${button('Mulai check-in','check')}</div>`}`;
}

const screens = {home,check,playing,reflect,weekly};
function render() {
  view.innerHTML = `<div class="view">${screens[page]()}</div>`;
  view.scrollTop = 0;
  const active = ['playing','reflect'].includes(page) ? 'check' : page;
  nav.innerHTML = [['home','Beranda','home'],['check','Check-in','clock'],['weekly','Mingguan','chart']]
    .map(([action,label,glyph])=>`<button data-act="${action}" ${active===action?'aria-current="page"':''}>${icon(glyph)}${label}</button>`).join('');
  updateTimer();
}

function navigate(target) {
  if (target==='check' && session) target = session.finished ? 'reflect' : 'playing';
  page = target;
  render();
  const heading = view.querySelector('h2');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
  }
}
function updateChoices(action,value) {
  view.querySelectorAll(`[data-act="${action}"]`).forEach(item=>{
    item.setAttribute('aria-pressed',item.dataset.value===value);
  });
}
function start(skip) {
  if (session) return navigate('check');
  const now = Date.now();
  session = {...setup, reason:skip?'':setup.reason, started:now, deadline:now+setup.duration*minute, finished:false};
  success = '';
  navigate('playing');
}

function positionSheet() {
  const bounds = document.querySelector('.screen').getBoundingClientRect();
  sheet.style.setProperty('--sheet-left',bounds.left+'px');
  sheet.style.setProperty('--sheet-bottom',(window.innerHeight-bounds.bottom)+'px');
  sheet.style.setProperty('--sheet-width',bounds.width+'px');
  sheet.style.setProperty('--sheet-height',(bounds.height*.85)+'px');
}
window.addEventListener('resize',positionSheet);
window.addEventListener('scroll',positionSheet,{passive:true});

function openSheet(type, label, heading, message, actions) {
  if (sheet.open) sheet.close();
  dialogType = type;
  sheet.innerHTML = `${type==='reminder' ? `<div class="reminder-art">${mascot('neutral','reaction')}<span aria-hidden="true">✧</span></div>` : ''}<span class="kicker">${label}</span><h2 id="sheet-title">${heading}</h2><p>${message}</p><div class="stack">${actions}</div>`;
  sheet.setAttribute('aria-labelledby','sheet-title');
  positionSheet();
  sheet.showModal();
}
function reminder(simulated = false) {
  if (!session || session.finished || dialogType==='reminder') return;
  const elapsed = Math.max(1,Math.floor((Date.now()-session.started)/minute));
  const message = simulated ? `Simulasi: pengingat sesi ${session.duration} menit muncul di sini.` : `Kamu sudah scrolling selama ${elapsed} menit.`;
  openSheet('reminder','⏱ WAKTUNYA JEDA','Lanjut atau istirahat?',message,
    `${button('Lanjut 5 menit','extend','secondary')}${button('Istirahat & check-in','finish','secondary')}`);
}
function closeSheet() {
  sheet.close();
  dialogType = '';
}
sheet.addEventListener('cancel',event=>{
  event.preventDefault();
  if (dialogType!=='reminder') closeSheet();
});
function updateTimer() {
  if (!session || session.finished) return;
  const remaining = Math.max(0, Math.ceil((session.deadline-Date.now())/1000));
  const countdown = document.querySelector('#countdown');
  if (countdown) countdown.textContent = `${String(Math.floor(remaining/60)).padStart(2,'0')}:${String(remaining%60).padStart(2,'0')}`;
  if (!remaining && !sheet.open) reminder();
}
setInterval(updateTimer,250);
document.addEventListener('visibilitychange',updateTimer);

function save() {
  if (!session?.finished || !mood) return;
  entries.unshift({reason:session.reason, platform:session.platform, mood, note:note.trim(), time:Date.now()});
  try {
    localStorage.setItem(storageKey,JSON.stringify(entries));
    storageWarning = '';
  } catch {
    storageWarning = ' Penyimpanan browser tidak tersedia, jadi catatan hanya ada selama halaman ini terbuka.';
  }
  success = 'Makasih udah cerita!'+storageWarning;
  session = null;
  mood = '';
  note = '';
  setup.reason = '';
  navigate('weekly');
}

document.addEventListener('click',event=>{
  const trigger = event.target.closest('[data-act]');
  if (!trigger) return;
  const {act,value} = trigger.dataset;
  switch (act) {
    case 'home': case 'check': case 'weekly':
      if (page!==act) navigate(act);
      break;
    case 'reason': case 'duration': case 'platform':
      setup[act] = act==='duration' ? Number(value) : value;
      updateChoices(act,value);
      break;
    case 'start': case 'skip':
      start(act==='skip');
      break;
    case 'simulate':
      reminder(true);
      break;
    case 'extend':
      session.deadline = Date.now()+5*minute;
      session.extended = true;
      closeSheet();
      navigate('playing');
      break;
    case 'finish':
      if (!session) break;
      if (sheet.open) closeSheet();
      session.finished = true;
      navigate('reflect');
      break;
    case 'mood':
      mood = value;
      updateChoices(act,value);
      view.querySelector('[data-act="save"]').disabled = false;
      break;
    case 'save':
      save();
      break;
    case 'settings':
      openSheet('settings','DATA TOMO','Privasi & data','Catatan check-in disimpan di browser ini. Kamu bisa menghapusnya kapan saja.',
        `${button('Hapus riwayat','confirm','secondary danger',entries.length?'':'disabled')}${button('Tutup','close','secondary')}`);
      break;
    case 'confirm':
      openSheet('confirm','DATA TOMO','Hapus riwayat?', 'Semua catatan check-in di browser ini akan dihapus.',
        `${button('Ya, hapus riwayat','delete')}${button('Batal','close','secondary')}`);
      break;
    case 'delete':
      try {
        localStorage.removeItem(storageKey);
        entries = [];
        success = '';
        closeSheet();
        render();
      } catch {
        openSheet('error','DATA TOMO','Riwayat belum terhapus', 'Browser tidak mengizinkan Tomo mengakses penyimpanan lokal.',button('Tutup','close','secondary'));
      }
      break;
    case 'close':
      closeSheet();
      updateTimer();
      break;
  }
});
view.addEventListener('input',event=>{
  if (event.target.id==='note') note = event.target.value;
});
render();
