import {
  CHINESE_CARDS,
  COORDS,
  GUIDE_PLACES,
  ITINERARY_DAYS,
  TRIP_META,
} from '../data/yantaiTripData';

/**
 * Generates a 100% standalone, zero-dependency single HTML file containing:
 * - Full 4N5D itinerary with confirmed flight/hotel & Didi 6-seater guide
 * - Live Yantai Open-Meteo weather with January fallback
 * - Interactive SVG route map + direct Amap (Gaode Map) navigation/marker links
 * - Curated Korean-favorite restaurants, snacks, shopping malls, and indoor spa guide
 * - Fullscreen high-contrast Chinese cards with zh-CN speech playback & copy
 * - localStorage visited checkmarks
 */
export function buildStandaloneHtmlString(): string {
  const payload = JSON.stringify({
    meta: TRIP_META,
    coords: COORDS,
    days: ITINERARY_DAYS,
    guides: GUIDE_PLACES,
    cards: CHINESE_CARDS,
  }).replace(/<\/script>/gi, '<\\/script>');

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>옌타이 4박 5일 효도여행 가이드 (2027.01.09–01.13)</title>
<style>
  :root {
    --canvas: #F8F7F4;
    --surface: #FFFFFF;
    --subtle: #F1EFEA;
    --line: #E6E2DA;
    --ink: #1D1B18;
    --muted: #5E5A54;
    --wine: #8B2635;
    --wine-dark: #731E2B;
    --ocean: #1F4E5F;
    --ocean-dark: #173C49;
  }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif;
    background: var(--canvas);
    color: var(--ink);
    line-height: 1.5;
    padding-bottom: 84px;
  }
  .tnum { font-variant-numeric: tabular-nums; }
  header {
    position: sticky; top: 0; z-index: 30;
    background: rgba(248, 247, 244, 0.94);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--line);
    padding: 12px 16px;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
  }
  .brand { font-size: 16px; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; }
  .header-btn {
    border: 1px solid var(--line); background: var(--surface); color: var(--ink);
    padding: 8px 12px; border-radius: 10px; font-size: 12px; font-weight: 600;
    min-height: 40px; cursor: pointer; white-space: nowrap;
  }
  main { max-width: 720px; margin: 0 auto; padding: 14px 16px 24px; display: flex; flex-direction: column; gap: 14px; }
  .card { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 16px; }
  .kicker { font-size: 12px; color: var(--muted); display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .kicker strong { color: var(--ocean); }
  .kicker .wine { color: var(--wine); font-weight: 700; }
  .temp-row { display: flex; align-items: baseline; gap: 12px; margin-top: 6px; }
  .temp-big { font-size: 28px; font-weight: 700; }
  .divider { border: 0; border-top: 1px solid var(--subtle); margin: 12px 0; }
  .day-tabs { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
  .day-btn {
    border: 1px solid var(--line); background: var(--surface); color: var(--muted);
    border-radius: 12px; padding: 8px 4px; min-height: 50px; cursor: pointer;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
    font-size: 12px; font-weight: 600;
  }
  .day-btn small { font-size: 10px; font-weight: 500; opacity: 0.85; }
  .day-btn.active { background: var(--wine); border-color: var(--wine); color: #fff; }
  .stop-card {
    background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 15px;
    display: flex; flex-direction: column; gap: 8px;
  }
  .stop-card.main { border-color: #D2B5B9; background: #FFFCFC; }
  .stop-title { font-size: 16px; font-weight: 700; margin: 0; }
  .stop-zh { font-size: 12px; color: var(--muted); word-break: break-all; }
  .tip-box { background: var(--canvas); border-radius: 12px; padding: 10px 12px; font-size: 13px; color: #2E2B27; }
  .tip-box b { color: var(--wine); }
  .didi-row { font-size: 12px; color: var(--ocean); font-weight: 600; }
  .btn-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    min-height: 44px; padding: 0 13px; border-radius: 11px; font-size: 12px; font-weight: 600;
    text-decoration: none; cursor: pointer; border: 0; flex: 1; min-width: 115px; white-space: nowrap;
  }
  .btn-wine { background: var(--wine); color: #fff; }
  .btn-ocean { background: var(--ocean); color: #fff; }
  .btn-soft { background: var(--subtle); color: var(--ink); }
  .btn-done { background: rgba(31, 78, 95, 0.14); color: var(--ocean); }
  .filter-bar { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; }
  .filter-btn {
    border: 1px solid var(--line); background: var(--surface); color: var(--muted);
    padding: 0 14px; min-height: 40px; border-radius: 10px; font-size: 13px; font-weight: 600;
    white-space: nowrap; cursor: pointer;
  }
  .filter-btn.active { background: var(--ink); border-color: var(--ink); color: #fff; }
  .map-wrap { background: #F5F2EB; border-radius: 14px; overflow: hidden; border: 1px solid var(--line); }
  svg { width: 100%; height: auto; display: block; }
  .bottom-nav {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 40;
    background: rgba(255, 255, 255, 0.96); backdrop-filter: blur(10px);
    border-top: 1px solid var(--line);
    display: grid; grid-template-columns: repeat(4, 1fr);
    padding-bottom: max(6px, env(safe-area-inset-bottom));
  }
  .nav-btn {
    border: 0; background: transparent; color: var(--muted);
    min-height: 56px; display: flex; flex-direction: column; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 600; gap: 3px; cursor: pointer;
  }
  .nav-btn.active { color: var(--wine); }
  .modal-bg {
    position: fixed; inset: 0; z-index: 60; background: #141311; color: #fff;
    display: none; flex-direction: column; justify-content: space-between; padding: 20px;
  }
  .modal-bg.open { display: flex; }
  .cn-huge { font-size: clamp(32px, 8.5vw, 54px); font-weight: 700; line-height: 1.3; text-align: center; word-break: keep-all; }
  .cn-sub { font-size: clamp(18px, 4.8vw, 28px); color: #F5D9AE; text-align: center; margin-top: 16px; }
  .toast {
    position: fixed; bottom: 76px; left: 50%; transform: translateX(-50%); z-index: 70;
    background: #1D1B18; color: #fff; padding: 10px 16px; border-radius: 12px;
    font-size: 13px; font-weight: 500; opacity: 0; pointer-events: none; transition: opacity 0.2s;
    white-space: nowrap;
  }
  .toast.show { opacity: 1; }
  .list-ul { margin: 4px 0 0; padding-left: 16px; font-size: 13px; color: #2E2B27; }
  .list-ul li { margin-bottom: 4px; }
</style>
</head>
<body>
<header>
  <div class="brand">옌타이 효도여행 2027</div>
  <button class="header-btn" onclick="openBookingInfo()">항공 · 호텔 · 디디</button>
</header>

<main id="app"></main>

<nav class="bottom-nav" aria-label="하단 메뉴">
  <button class="nav-btn active" data-tab="schedule" onclick="setTab('schedule')"><span>📅</span><span>일정</span></button>
  <button class="nav-btn" data-tab="map" onclick="setTab('map')"><span>🗺️</span><span>동선지도</span></button>
  <button class="nav-btn" data-tab="guide" onclick="setTab('guide')"><span>🍜</span><span>맛집·쇼핑</span></button>
  <button class="nav-btn" data-tab="cards" onclick="setTab('cards')"><span>💬</span><span>중국어카드</span></button>
</nav>

<div id="cnModal" class="modal-bg" role="dialog" aria-modal="true">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
    <div id="cnModalTitle" style="font-size:14px;color:rgba(255,255,255,0.8);font-weight:600;"></div>
    <button onclick="closeCnModal()" style="min-width:44px;min-height:44px;border:0;border-radius:10px;background:rgba(255,255,255,0.16);color:#fff;font-size:18px;cursor:pointer;">✕</button>
  </div>
  <div style="margin:auto 0;padding:16px 0;">
    <div style="text-align:center;font-size:12px;color:rgba(255,255,255,0.6);margin-bottom:14px;">택시 기사님 · 식당 직원분께 화면을 보여주세요</div>
    <div id="cnModalMain" class="cn-huge"></div>
    <div id="cnModalSub" class="cn-sub"></div>
    <div id="cnModalKo" style="text-align:center;margin-top:20px;font-size:14px;color:rgba(255,255,255,0.85);"></div>
    <div id="cnModalPinyin" style="text-align:center;margin-top:6px;font-size:13px;color:rgba(255,255,255,0.6);"></div>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-bottom:max(8px,env(safe-area-inset-bottom));">
    <button class="btn btn-wine" onclick="speakActiveCard()">중국어 음성 듣기</button>
    <button class="btn" style="background:#fff;color:#1D1B18;" onclick="copyActiveCard()">중국어 복사</button>
  </div>
</div>

<div id="toast" class="toast"></div>

<script>
const DATA = ${payload};
const state = {
  tab: 'schedule',
  day: 1,
  guideFilter: 'all',
  cardFilter: 'all',
  mapScope: null,
  visited: JSON.parse(localStorage.getItem('yantai_hyodo_visited_html') || '[]'),
  activeCard: null,
  weather: {
    temp: 0, apparent: -4, wind: 18, hum: 62,
    cond: '1월 평년 · 구름 조금',
    advice: '옌타이 1월은 바닷바람이 차갑습니다. 장모님 목도리·모자·핫팩을 챙기고 디디 차량 도착 후 로비에서 나가세요.',
    source: '평년 기준'
  }
};

function amapMarker(c, name) {
  return 'https://uri.amap.com/marker?position=' + c.lng + ',' + c.lat + '&name=' + encodeURIComponent(name) + '&coordinate=gaode&callnative=1&src=yantai_hyodo';
}
function amapNav(to, toName, from, fromName) {
  let u = 'https://uri.amap.com/navigation?to=' + to.lng + ',' + to.lat + ',' + encodeURIComponent(toName) + '&mode=car&policy=1&coordinate=gaode&callnative=1&src=yantai_hyodo';
  if (from && fromName) u += '&from=' + from.lng + ',' + from.lat + ',' + encodeURIComponent(fromName);
  return u;
}
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__tt);
  window.__tt = setTimeout(() => el.classList.remove('show'), 2200);
}
function copyText(txt, label) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(txt).then(() => showToast((label || '텍스트') + ' 복사 완료')).catch(() => fallbackCopy(txt, label));
  } else fallbackCopy(txt, label);
}
function fallbackCopy(txt, label) {
  const ta = document.createElement('textarea');
  ta.value = txt; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); showToast((label || '텍스트') + ' 복사 완료'); } catch(e){}
  document.body.removeChild(ta);
}
function toggleVisited(id) {
  const i = state.visited.indexOf(id);
  if (i >= 0) state.visited.splice(i, 1); else state.visited.push(id);
  localStorage.setItem('yantai_hyodo_visited_html', JSON.stringify(state.visited));
  render();
}
function setTab(t) {
  state.tab = t;
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}
function setDay(d) { state.day = d; state.mapScope = null; render(); }
function openCnCard(id) {
  const c = DATA.cards.find(x => x.id === id) || DATA.cards[0];
  state.activeCard = c;
  document.getElementById('cnModalTitle').textContent = c.groupLabel + ' · ' + c.titleKo;
  document.getElementById('cnModalMain').textContent = c.zhMain;
  document.getElementById('cnModalSub').textContent = c.zhSub || '';
  document.getElementById('cnModalKo').textContent = c.meaningKo;
  document.getElementById('cnModalPinyin').textContent = '읽는 법: ' + c.pinyinKo;
  document.getElementById('cnModal').classList.add('open');
}
function closeCnModal() { document.getElementById('cnModal').classList.remove('open'); }
function speakActiveCard() {
  if (!state.activeCard || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(state.activeCard.zhSub ? state.activeCard.zhMain + '。' + state.activeCard.zhSub : state.activeCard.zhMain);
  u.lang = 'zh-CN'; u.rate = 0.88;
  window.speechSynthesis.speak(u);
}
function copyActiveCard() {
  if (!state.activeCard) return;
  copyText(state.activeCard.zhSub ? state.activeCard.zhMain + '\\n' + state.activeCard.zhSub : state.activeCard.zhMain, '중국어 문구');
}
function openBookingInfo() {
  const m = DATA.meta;
  showToast('숙소: ' + m.hotel.nameZh + ' (지부구 즈추루 147호)');
  openCnCard('card-hotel');
}
function wmoKo(c) {
  if (c === 0) return '맑음';
  if (c <= 2) return '구름 조금';
  if (c === 3) return '흐림';
  if (c <= 48) return '안개';
  if (c <= 67) return '비';
  if (c <= 86) return '눈';
  return '흐림';
}
function loadWeather() {
  fetch('https://api.open-meteo.com/v1/forecast?latitude=37.536&longitude=121.391&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=Asia%2FShanghai')
    .then(r => r.json())
    .then(j => {
      if (!j || !j.current) return;
      const cur = j.current;
      const t = Math.round(cur.temperature_2m), a = Math.round(cur.apparent_temperature), w = Math.round(cur.wind_speed_10m);
      const now = new Date();
      state.weather = {
        temp: t, apparent: a, wind: w, hum: Math.round(cur.relative_humidity_2m),
        cond: wmoKo(cur.weather_code),
        advice: a <= -2 || w >= 22
          ? '해풍으로 체감 추위가 강합니다. 장모님 목도리·모자·핫팩을 챙기시고 디디 도착 후 로비에서 나가세요.'
          : t <= 5
            ? '겨울 추위가 이어집니다. 실내 난방과 바깥 온도 차가 크므로 입고 벗기 편한 겉옷을 겹쳐 입으세요.'
            : '선선하고 활동하기 좋은 날씨입니다. 겉옷을 챙겨 여유 있게 이동하세요.',
        source: '실시간 ' + String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0')
      };
      render();
    }).catch(() => {});
}

function renderSvgMap(dayPlan) {
  const hasAir = dayPlan.stops.some(s => s.coord.lng < 121.2);
  const scope = state.mapScope || (hasAir ? 'region' : 'city');
  const b = scope === 'city'
    ? { minLng: 121.352, maxLng: 121.468, minLat: 37.510, maxLat: 37.558 }
    : { minLng: 120.96, maxLng: 121.48, minLat: 37.495, maxLat: 37.685 };
  const W = 540, H = 300, px = 38, py = 36;
  const proj = (c) => ({
    x: px + ((c.lng - b.minLng) / (b.maxLng - b.minLng)) * (W - px * 2),
    y: H - py - ((c.lat - b.minLat) / (b.maxLat - b.minLat)) * (H - py * 2)
  });
  const pts = dayPlan.stops.map(s => { const p = proj(s.coord); return p.x.toFixed(1)+','+p.y.toFixed(1); }).join(' ');
  const sea = scope === 'city'
    ? 'M 0 64 Q 140 78, 260 52 T 420 44 T 540 76 L 540 0 L 0 0 Z'
    : 'M 0 54 Q 120 40, 260 116 T 455 182 T 540 165 L 540 0 L 0 0 Z';
  const pins = dayPlan.stops.map((s, idx) => {
    const p = proj(s.coord);
    const fill = s.isMainSpot ? '#8B2635' : (s.category === 'hotel' ? '#1F4E5F' : '#3F3C36');
    const lbl = s.titleKo.length > 12 ? s.titleKo.slice(0,11)+'…' : s.titleKo;
    const anchor = p.x > W - 100 ? 'end' : (p.x < 95 ? 'start' : 'middle');
    const dy = p.y < 80 ? 24 : -18;
    return '<g transform="translate('+p.x.toFixed(1)+','+p.y.toFixed(1)+')">'
      + '<circle r="'+(s.isMainSpot?13:11)+'" fill="'+fill+'" stroke="#fff" stroke-width="2.5"/>'
      + '<text text-anchor="middle" dy="0.35em" fill="#fff" font-size="10.5" font-weight="700">'+(idx+1)+'</text>'
      + '<text y="'+dy+'" text-anchor="'+anchor+'" fill="#1D1B18" font-size="11" font-weight="700" stroke="#F5F2EB" stroke-width="3.5" paint-order="stroke">'+lbl+'</text></g>';
  }).join('');
  return '<div class="map-wrap"><div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#fff;border-bottom:1px solid #E6E2DA;">'
    + '<span style="font-size:12px;font-weight:700;color:#1F4E5F;">Day '+dayPlan.day+' 동선 지도 (고덕 GCJ-02)</span>'
    + '<div style="display:flex;gap:4px;">'
    + '<button onclick="state.mapScope=\\'city\\';render()" style="border:0;padding:6px 10px;border-radius:8px;font-size:11px;font-weight:600;cursor:pointer;background:'+(scope==='city'?'#1D1B18':'#F1EFEA')+';color:'+(scope==='city'?'#fff':'#5E5A54')+';">시내 확대</button>'
    + '<button onclick="state.mapScope=\\'region\\';render()" style="border:0;padding:6px 10px;border-radius:8px;font-size:11px;font-weight:600;cursor:pointer;background:'+(scope==='region'?'#1D1B18':'#F1EFEA')+';color:'+(scope==='region'?'#fff':'#5E5A54')+';">공항 포함</button>'
    + '</div></div>'
    + '<svg viewBox="0 0 '+W+' '+H+'"><path d="'+sea+'" fill="#DCE8EC"/><text x="310" y="30" fill="#476D7C" font-size="11" font-weight="600">황해 · 옌타이만</text>'
    + '<polyline points="'+pts+'" fill="none" stroke="#8B2635" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>'+pins+'</svg></div>';
}

function render() {
  const root = document.getElementById('app');
  const dayPlan = DATA.days.find(d => d.day === state.day) || DATA.days[0];
  let html = '';

  // Weather + Booking Summary on Schedule Tab
  if (state.tab === 'schedule') {
    const w = state.weather;
    html += '<section class="card">'
      + '<div class="kicker"><strong>옌타이 실시간 날씨</strong><span>·</span><span class="tnum">'+w.source+'</span></div>'
      + '<div class="temp-row"><span class="temp-big tnum">'+w.temp+'°C</span><span class="tnum" style="font-size:14px;"><b>'+w.cond+'</b> · 체감 '+w.apparent+'° · 풍속 '+w.wind+'km/h</span></div>'
      + '<hr class="divider"/><div style="font-size:13px;"><b style="color:#8B2635;">장모님 복장 팁:</b> '+w.advice+'</div>'
      + '</section>';

    html += '<section class="card" style="padding:13px 16px;">'
      + '<div class="kicker tnum"><strong>확정 항공·숙소</strong><span>·</span><span>MU550 (1/9 11:55) / MU267 (1/13 12:35)</span></div>'
      + '<div style="font-size:14px;font-weight:700;margin-top:4px;">'+DATA.meta.hotel.nameKo+' ('+DATA.meta.hotel.nameZh+')</div>'
      + '<div style="font-size:12px;color:#5E5A54;margin-top:2px;">'+DATA.meta.hotel.addressZh+' · 객실 2개 4박 · 디디 6인승(六座商务) 기준</div>'
      + '</section>';

    html += '<div class="day-tabs">' + DATA.days.map(d =>
      '<button class="day-btn '+(d.day===state.day?'active':'')+'" onclick="setDay('+d.day+')"><span>Day '+d.day+'</span><small>'+d.shortDate+'</small></button>'
    ).join('') + '</div>';

    html += '<div class="card" style="padding:14px 16px;">'
      + '<div class="kicker"><span class="wine">'+dayPlan.dateLabel+' '+dayPlan.weekday+'</span><span>·</span><span>'+dayPlan.indoorRatio+'</span><span>·</span><span>도보 '+dayPlan.walkingLevel+'</span></div>'
      + '<div style="font-size:17px;font-weight:700;margin-top:4px;">'+dayPlan.themeTitle+'</div>'
      + '<div style="font-size:13px;color:#5E5A54;margin-top:4px;">'+dayPlan.daySummary+'</div></div>';

    dayPlan.stops.forEach((s, idx) => {
      const prev = idx > 0 ? dayPlan.stops[idx - 1] : null;
      const done = state.visited.includes(s.id);
      html += '<article class="stop-card '+(s.isMainSpot?'main':'')+'">'
        + '<div class="kicker tnum"><span class="wine">'+s.time+'</span><span>·</span><span>'+s.categoryLabel+'</span><span>·</span><span>'+s.indoorNote+'</span></div>'
        + '<h3 class="stop-title">'+s.titleKo+'</h3>'
        + '<div class="stop-zh">'+s.titleZh+' · '+s.addressZh+'</div>'
        + (s.didiFromPrev ? '<div class="didi-row tnum">🚗 디디 6인승: '+s.didiFromPrev.duration+' · '+s.didiFromPrev.distance+' · '+s.didiFromPrev.fareCny+' ('+s.didiFromPrev.vehicleNote+')</div>' : '')
        + '<div style="font-size:14px;color:#2E2B27;">'+s.summary+'</div>'
        + (s.mustEatOrBuy ? '<ul class="list-ul">'+s.mustEatOrBuy.map(x => '<li>'+x+'</li>').join('')+'</ul>' : '')
        + '<div class="tip-box"><b>80세 장모님 팁:</b> '+s.seniorTip+'</div>'
        + '<div class="btn-row">'
        + '<a class="btn btn-wine" target="_blank" rel="noopener" href="'+amapNav(s.coord, s.titleZh, prev&&prev.coord, prev&&prev.titleZh)+'">고덕지도 길찾기</a>'
        + '<button class="btn btn-soft" onclick="copyText(\\''+s.titleZh.replace(/'/g,"")+' ('+s.addressZh.replace(/'/g,"")+')\\', \\''+s.titleKo.replace(/'/g,"")+'\\')">중국어 복사</button>'
        + '<button class="btn '+(done?'btn-done':'btn-soft')+'" onclick="toggleVisited(\\''+s.id+'\\')">'+(done?'✓ 방문 완료':'완료 체크')+'</button>'
        + '</div></article>';
    });
  }

  if (state.tab === 'map') {
    html += '<div class="day-tabs">' + DATA.days.map(d =>
      '<button class="day-btn '+(d.day===state.day?'active':'')+'" onclick="setDay('+d.day+')"><span>Day '+d.day+'</span><small>'+d.shortDate+'</small></button>'
    ).join('') + '</div>';
    html += renderSvgMap(dayPlan);
    dayPlan.stops.forEach((s, idx) => {
      const prev = idx > 0 ? dayPlan.stops[idx - 1] : null;
      html += '<div class="card" style="padding:14px;">'
        + '<div class="kicker tnum"><span class="wine">#'+(idx+1)+' · '+s.time+'</span><span>·</span><span>'+s.categoryLabel+'</span></div>'
        + '<div style="font-size:15px;font-weight:700;margin-top:3px;">'+s.titleKo+'</div>'
        + '<div class="stop-zh">'+s.titleZh+' · '+s.addressZh+'</div>'
        + (s.didiFromPrev ? '<div class="didi-row tnum" style="margin-top:4px;">디디 6인승 '+s.didiFromPrev.duration+' · '+s.didiFromPrev.fareCny+'</div>' : '')
        + '<div class="btn-row" style="margin-top:10px;">'
        + '<a class="btn btn-wine" target="_blank" rel="noopener" href="'+amapNav(s.coord, s.titleZh, prev&&prev.coord, prev&&prev.titleZh)+'">고덕 길찾기</a>'
        + '<a class="btn btn-ocean" target="_blank" rel="noopener" href="'+amapMarker(s.coord, s.titleZh)+'">고덕 위치보기</a>'
        + '</div></div>';
    });
  }

  if (state.tab === 'guide') {
    const filters = [['all','전체'],['food','한국인 맛집'],['snack','필수 간식'],['mall','실내 쇼핑몰'],['spa','온천·마사지']];
    html += '<div class="filter-bar">' + filters.map(([k,v]) =>
      '<button class="filter-btn '+(state.guideFilter===k?'active':'')+'" onclick="state.guideFilter=\\''+k+'\\';render()">'+v+'</button>'
    ).join('') + '</div>';
    const items = state.guideFilter === 'all' ? DATA.guides : DATA.guides.filter(g => g.category === state.guideFilter);
    items.forEach(g => {
      html += '<article class="stop-card">'
        + '<div class="kicker"><span class="wine">'+g.categoryLabel+'</span><span>·</span><span>'+g.dayTag+'</span><span>·</span><span>'+g.priceRange+'</span></div>'
        + '<h3 class="stop-title">'+g.nameKo+'</h3>'
        + '<div class="stop-zh">'+g.nameZh+' · '+g.locationKo+'</div>'
        + (g.spiceLevel ? '<div style="font-size:12px;color:#1F4E5F;font-weight:600;">향신료/특징: '+g.spiceLevel+'</div>' : '')
        + '<ul class="list-ul">' + g.signatureItems.map(i => '<li><b>'+i.ko+'</b> ('+i.zh+')'+(i.note?' — '+i.note:'')+'</li>').join('') + '</ul>'
        + '<div class="tip-box"><b>어르신 추천 포인트:</b> '+g.seniorNote+'</div>'
        + '<div class="btn-row">'
        + '<a class="btn btn-wine" target="_blank" rel="noopener" href="'+amapNav(g.coord, g.nameZh)+'">고덕 길찾기</a>'
        + '<button class="btn btn-soft" onclick="copyText(\\''+g.nameZh.replace(/'/g,"")+'\\', \\''+g.nameKo.replace(/'/g,"")+'\\')">중국어 복사</button>'
        + '</div></article>';
    });
  }

  if (state.tab === 'cards') {
    const filters = [['all','전체'],['taxi','목적지·택시'],['restaurant','식당 주문'],['spa','마사지·온천'],['senior','어르신 배려']];
    html += '<div class="filter-bar">' + filters.map(([k,v]) =>
      '<button class="filter-btn '+(state.cardFilter===k?'active':'')+'" onclick="state.cardFilter=\\''+k+'\\';render()">'+v+'</button>'
    ).join('') + '</div>';
    const cards = state.cardFilter === 'all' ? DATA.cards : DATA.cards.filter(c => c.group === state.cardFilter);
    cards.forEach(c => {
      html += '<article class="stop-card" style="cursor:pointer;" onclick="openCnCard(\\''+c.id+'\\')">'
        + '<div class="kicker"><strong>'+c.groupLabel+'</strong><span>·</span><span>누르면 초대형 전체화면</span></div>'
        + '<h3 class="stop-title">'+c.titleKo+'</h3>'
        + '<div style="font-size:20px;font-weight:700;color:#8B2635;line-height:1.35;">'+c.zhMain+'</div>'
        + (c.zhSub ? '<div style="font-size:13px;color:#5E5A54;">'+c.zhSub+'</div>' : '')
        + '<div style="font-size:12px;color:#5E5A54;">읽는 법: '+c.pinyinKo+'</div>'
        + '</article>';
    });
  }

  root.innerHTML = html;
}

render();
loadWeather();
</script>
</body>
</html>`;
}

export function downloadStandaloneHtmlFile(): void {
  const html = buildStandaloneHtmlString();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'yantai-hyodo-2027.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
