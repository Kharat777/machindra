'use strict';
/* FasalDoctor AI — app.js (Production Fixed) */

// ── STATE ─────────────────────────────────────────────────
var LANG  = localStorage.getItem('fd_lang')  || 'hi';
var TOKEN = localStorage.getItem('fd_token') || '';
var USER  = JSON.parse(localStorage.getItem('fd_user') || 'null');
var LAST  = '';

// ── API URL — FIXED for Hostinger subdomain ───────────────
// Simply uses /api/ from root — works on any Hostinger setup
function api(path) {
  var clean = String(path).replace(/^\/+/, '');
  // Use absolute path from site root — always correct on Hostinger
  return '/api/' + clean;
}

// ── HELPERS ───────────────────────────────────────────────
async function postJSON(url, data) {
  try {
    var r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    var text = await r.text();
    try { return JSON.parse(text); }
    catch(e) { return { ok: false, error: 'Server error: ' + text.substring(0, 200) }; }
  } catch(e) { return { ok: false, error: 'Network error: ' + e.message }; }
}

async function getJSON(url) {
  try {
    var r = await fetch(url + (url.includes('?') ? '&' : '?') + '_=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return null;
    var text = await r.text();
    try { return JSON.parse(text); } catch(e) { return null; }
  } catch(e) { return null; }
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, function(c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}

function toast(msg, type) {
  var el = document.createElement('div');
  var colors = { success:'#15803d', error:'#dc2626', info:'#1e40af' };
  el.textContent = msg;
  el.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:' +
    (colors[type]||colors.info) + ';color:#fff;padding:12px 22px;border-radius:10px;font-weight:600;' +
    'font-size:14px;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,.25);max-width:90vw;text-align:center';
  document.body.appendChild(el);
  setTimeout(function(){ el.style.opacity='0'; setTimeout(function(){ el.remove(); },300); }, 3000);
}

// ── TRANSLATIONS ──────────────────────────────────────────
var T = {
  hi: { sub:'आपका फसल डॉक्टर', h1:'फसल बीमारी पहचानें<br><span class="hero-accent">AI से, 30 सेकंड में</span>', hsub:'फोटो upload करें → AI बीमारी पहचाने → Google verified treatment → Hindi में जवाब।', btn:'🔍 AI से पहचानें — FREE', load:'⏳ AI विश्लेषण हो रहा है...', cropReq:'⚠️ कृपया फसल चुनें', probReq:'⚠️ कृपया समस्या बताएं' },
  mr: { sub:'आपला पीक डॉक्टर', h1:'पीक रोग ओळखा<br><span class="hero-accent">AI वापरून, 30 सेकंदात</span>', hsub:'फोटो अपलोड करा → AI रोग ओळखेल → Google verified उपचार → मराठीत उत्तर।', btn:'🔍 AI द्वारे ओळखा — मोफत', load:'⏳ AI विश्लेषण सुरू...', cropReq:'⚠️ कृपया पीक निवडा', probReq:'⚠️ कृपया समस्या लिहा' },
  en: { sub:'Your Crop Doctor', h1:'Detect Crop Disease<br><span class="hero-accent">with AI, in 30 Seconds</span>', hsub:'Upload photo → AI detects disease → Google verified treatment → Answer in English.', btn:'🔍 Detect with AI — FREE', load:'⏳ AI analysis running...', cropReq:'⚠️ Please select crop', probReq:'⚠️ Please describe the problem' }
};
function t(k){ return (T[LANG]||T.hi)[k]||k; }

// ── LANGUAGE ──────────────────────────────────────────────
function setLang(lang) {
  if (!T[lang]) return;
  LANG = lang;
  localStorage.setItem('fd_lang', lang);
  var sel = document.getElementById('langSel'); if(sel) sel.value = lang;
  var fl  = document.getElementById('formLang'); if(fl) fl.value = lang;
  document.documentElement.lang = lang;
  var ls  = document.getElementById('logoSub');  if(ls) ls.textContent = t('sub');
  var h1  = document.getElementById('heroH1');   if(h1) h1.innerHTML = t('h1');
  var hs  = document.getElementById('heroSub');  if(hs) hs.textContent = t('hsub').replace(/<[^>]+>/g,'');
  var bt  = document.getElementById('detectTxt');if(bt) bt.textContent = t('btn');
  loadBlogs();
}

// ── NAV ───────────────────────────────────────────────────
function toggleNav() {
  document.getElementById('navLinks').classList.toggle('open');
}
function closeNav() {
  document.getElementById('navLinks').classList.remove('open');
}
document.addEventListener('click', function(e) {
  var links = document.getElementById('navLinks');
  var ham   = document.getElementById('ham');
  if (links && ham && !links.contains(e.target) && !ham.contains(e.target)) {
    links.classList.remove('open');
  }
});
window.addEventListener('scroll', function() {
  var nav = document.getElementById('nav');
  if (nav) nav.style.boxShadow = scrollY > 8 ? '0 4px 20px rgba(0,0,0,.12)' : '';
});

// ── IMAGE UPLOAD ──────────────────────────────────────────
function triggerUpload() { document.getElementById('imgFile').click(); }
function onImgSelect(inp) {
  if (!inp.files || !inp.files[0]) return;
  var reader = new FileReader();
  reader.onload = function(e) {
    var p = document.getElementById('imgPreview');
    var u = document.getElementById('uploadUI');
    p.src = e.target.result; p.style.display = 'block';
    if (u) u.style.display = 'none';
  };
  reader.readAsDataURL(inp.files[0]);
}
// Drag & drop
document.addEventListener('DOMContentLoaded', function() {
  var zone = document.getElementById('uploadZone');
  if (!zone) return;
  zone.addEventListener('dragover',  function(e){ e.preventDefault(); zone.style.background='#dcfce7'; });
  zone.addEventListener('dragleave', function(){ zone.style.background=''; });
  zone.addEventListener('drop', function(e) {
    e.preventDefault(); zone.style.background = '';
    var file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      var inp = document.getElementById('imgFile');
      var dt  = new DataTransfer(); dt.items.add(file); inp.files = dt.files;
      onImgSelect(inp);
    }
  });
});

// ── QUICK FILL ────────────────────────────────────────────
function quickFill(crop, problem) {
  var sel = document.getElementById('cropSel');
  var txt = document.getElementById('problemTxt');
  if (sel) {
    var key = crop.split('/')[0].trim().toLowerCase();
    var matched = false;
    for (var i = 0; i < sel.options.length; i++) {
      var ov = sel.options[i].value.toLowerCase();
      if (ov.includes(key) || key.includes(ov.split('/')[0].trim())) {
        sel.value = sel.options[i].value; matched = true; break;
      }
    }
    if (!matched && crop) { var o = new Option(crop,crop); sel.add(o); sel.value = crop; }
  }
  if (txt) txt.value = problem;
  var sec = document.getElementById('detect');
  if (sec) sec.scrollIntoView({ behavior:'smooth', block:'start' });
}

// ── VOICE INPUT ───────────────────────────────────────────
function startVoice() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast('Voice: Chrome/Edge + HTTPS पर काम करता है', 'error'); return; }
  var btn = document.getElementById('voiceBtn');
  var rec = new SR();
  rec.lang = {hi:'hi-IN',mr:'mr-IN',en:'en-IN'}[LANG] || 'hi-IN';
  rec.interimResults = false;
  if (btn) { btn.textContent='🔴 सुन रहा हूँ...'; btn.disabled=true; }
  rec.onresult = function(e) {
    var box = document.getElementById('problemTxt');
    if (box) box.value += (box.value ? ' ' : '') + e.results[0][0].transcript;
  };
  rec.onerror = function(){ toast('Mic blocked. Allow microphone.', 'error'); };
  rec.onend   = function(){ if(btn){ btn.textContent='🎙️ बोलकर'; btn.disabled=false; } };
  rec.start();
}

// ── AI DETECTION FORM ────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  var form = document.getElementById('detectForm');
  if (!form) return;
  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    var crop    = document.getElementById('cropSel').value;
    var problem = document.getElementById('problemTxt').value.trim();
    if (!crop)    { toast(t('cropReq'), 'error'); return; }
    if (!problem) { toast(t('probReq'), 'error'); return; }

    // Loading UI
    var btn  = document.getElementById('detectBtn');
    var btxt = document.getElementById('detectTxt');
    var bld  = document.getElementById('detectLoad');
    btn.disabled = true;
    btxt.style.display = 'none';
    bld.style.display  = 'inline';
    document.getElementById('resultCard').style.display = 'none';
    document.getElementById('tipsCard').style.display   = 'block';

    var fd = new FormData(form);
    fd.set('lang', LANG);

    var result = null;
    var endpoint = api('ai/analyze.php');
    try {
      console.log('Calling API:', endpoint);
      var r = await fetch(endpoint, {
        method: 'POST',
        headers: TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {},
        body: fd
      });
      console.log('HTTP Status:', r.status);
      var text = await r.text();
      console.log('Response:', text.substring(0, 300));
      try { result = JSON.parse(text); }
      catch(pe) {
        result = { ok: false, error: 'Server returned invalid response.\n\nRaw output:\n' + text.substring(0, 400) + '\n\nCheck Hostinger Error Logs for PHP errors.' };
      }
    } catch(err) {
      result = { ok: false, error: 'Network error: ' + err.message + '\n\nCheck your internet connection and try again.' };
    }

    // Restore button
    btn.disabled = false;
    btxt.style.display = 'inline';
    bld.style.display  = 'none';

    if (!result) result = { ok: false, error: 'No response from server.' };
    showResult(result);
  });
});

function showResult(data) {
  var card    = document.getElementById('resultCard');
  var body    = document.getElementById('resultBody');
  var detBar  = document.getElementById('detBar');
  var confB   = document.getElementById('confBadge');
  var detName = document.getElementById('detName');
  var detMeta = document.getElementById('detMeta');
  var srcDiv  = document.getElementById('resultSources');
  var srcList = document.getElementById('srcList');
  var tips    = document.getElementById('tipsCard');

  LAST = data.result || data.error || 'No result';
  body.textContent = LAST;

  if (data.detection && data.detection.disease) {
    var conf     = data.detection.confidence || 0;
    var confClr  = conf >= 70 ? '#15803d' : conf >= 50 ? '#d97706' : '#dc2626';
    confB.textContent   = conf + '%';
    confB.style.background = confClr + '33';
    detName.textContent = (data.detection.hindi_name || data.detection.disease).replace(/___/g,' ').replace(/_/g,' ');
    detMeta.textContent = conf + '% confidence' + (data.search_used ? ' · Google ✓' : '') + (data.cache_hit ? ' · Cached' : '');
    detBar.style.display = 'flex';
  } else {
    detBar.style.display = 'none';
    confB.textContent = '';
  }

  if (data.sources && data.sources.length) {
    srcList.innerHTML = data.sources.map(function(s) {
      return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener" class="src-link">' + esc(s.title || s.url) + '</a>';
    }).join('');
    srcDiv.style.display = 'block';
  } else {
    srcDiv.style.display = 'none';
  }

  card.style.display = 'block';
  if (tips) tips.style.display = 'none';
  card.scrollIntoView({ behavior:'smooth', block:'nearest' });
}

function speakResult() {
  if (!LAST) { toast('पहले AI analysis करें', 'error'); return; }
  speechSynthesis.cancel();
  var u = new SpeechSynthesisUtterance(LAST);
  u.lang = {hi:'hi-IN',mr:'mr-IN',en:'en-IN'}[LANG] || 'hi-IN';
  speechSynthesis.speak(u);
}

function copyResult() {
  if (!LAST) return;
  navigator.clipboard.writeText(LAST).then(function(){ toast('📋 Copied!', 'success'); });
}

function resetForm() {
  document.getElementById('detectForm').reset();
  document.getElementById('imgPreview').style.display = 'none';
  var ui = document.getElementById('uploadUI'); if(ui) ui.style.display='block';
  document.getElementById('resultCard').style.display = 'none';
  document.getElementById('tipsCard').style.display   = 'block';
  LAST = '';
}

// ── WEATHER (Open-Meteo — FREE, no API key) ───────────────
async function loadWeather() {
  var city = (document.getElementById('cityInp').value || '').trim();
  if (!city) { toast('जिले का नाम डालें', 'error'); return; }
  var load = document.getElementById('wLoad');
  var res  = document.getElementById('wResult');
  var err  = document.getElementById('wErr');
  load.style.display='block'; res.style.display='none'; err.style.display='none';

  var geo = await getJSON('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(city) + '&count=1&language=en&format=json');
  if (!geo || !geo.results || !geo.results.length) {
    load.style.display='none'; err.style.display='block';
    err.textContent = '"' + city + '" नहीं मिला। दूसरा नाम try करें।'; return;
  }
  var loc = geo.results[0];
  var wx  = await getJSON('https://api.open-meteo.com/v1/forecast?latitude=' + loc.latitude + '&longitude=' + loc.longitude + '&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,uv_index_max&forecast_days=3&timezone=Asia%2FKolkata');
  load.style.display='none';
  if (!wx || !wx.current) { err.style.display='block'; err.textContent='Weather data unavailable. Try again.'; return; }
  var c=wx.current, d=wx.daily;
  var tip='';
  if(c.relative_humidity_2m>80&&c.temperature_2m>25) tip='⚠️ High humidity — fungal disease risk. Preventive spray करें।';
  else if(c.precipitation>5) tip='🌧️ Rain today — spray avoid करें। Drainage check करें।';
  else if(c.temperature_2m>38) tip='🌡️ Heat stress risk — शाम को सिंचाई करें।';
  else if(c.wind_speed_10m>20) tip='💨 High wind — pesticide spray avoid करें।';
  else tip='✅ Conditions moderate. Regular monitoring करें।';
  var wicons={0:'☀️',1:'⛅',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌦️',61:'🌧️',63:'🌧️',65:'🌧️',71:'❄️',80:'🌦️',95:'⛈️'};
  var wdescs={0:'साफ आसमान',1:'Partly Cloudy',2:'Overcast',3:'Cloudy',45:'Fog',48:'Fog',51:'Drizzle',61:'Rain',63:'Heavy Rain',65:'Very Heavy Rain',71:'Snow',80:'Rain Showers',95:'Thunderstorm'};
  var ic=wicons[c.weather_code]||'🌡️', dc=wdescs[c.weather_code]||'Weather';
  res.innerHTML='<div class="w-card main"><div class="w-city">📍 '+esc(loc.name)+', '+esc(loc.country||'India')+'</div><div class="w-temp">'+c.temperature_2m+'°C</div><div class="w-desc">'+ic+' '+esc(dc)+'</div><div class="w-extra">💧 '+c.relative_humidity_2m+'% humidity<br>💨 '+c.wind_speed_10m+' km/h wind<br>🌧️ '+c.precipitation+'mm rain</div><div class="w-agri">'+tip+'</div></div>'+
  '<div class="w-card"><div class="w-lbl">UV Index</div><div class="w-val">'+(d.uv_index_max?d.uv_index_max[0]:'N/A')+'</div><div class="w-unit">'+(d.uv_index_max&&d.uv_index_max[0]>7?'Very High':'Moderate')+'</div></div>'+
  '<div class="w-card"><div class="w-lbl">Max / Min Today</div><div class="w-val">'+d.temperature_2m_max[0]+'°</div><div class="w-unit">Min: '+d.temperature_2m_min[0]+'°C</div></div>'+
  '<div class="w-card"><div class="w-lbl">Tomorrow</div><div class="w-val">'+d.temperature_2m_max[1]+'°C</div><div class="w-unit">'+d.precipitation_sum[1]+'mm rain expected</div></div>';
  res.style.display='grid';
}
document.addEventListener('DOMContentLoaded', function() {
  var ci = document.getElementById('cityInp');
  if (ci) ci.addEventListener('keydown', function(e){ if(e.key==='Enter'){e.preventDefault();loadWeather();} });
});

// ── MANDI PRICES ─────────────────────────────────────────
async function loadMandi() {
  var state = document.getElementById('mandiState').value;
  var crop  = document.getElementById('mandiCrop').value;
  var load  = document.getElementById('mandiLoad');
  var res   = document.getElementById('mandiResult');
  var err   = document.getElementById('mandiErr');
  load.style.display='block'; res.style.display='none'; err.style.display='none';
  var data = await getJSON(api('mandi.php?state='+encodeURIComponent(state)+'&commodity='+encodeURIComponent(crop)));
  load.style.display='none';
  if (!data || !data.ok || !data.records || !data.records.length) {
    err.style.display='block';
    err.innerHTML='<b>'+esc(state)+' में '+esc(crop)+' का data नहीं मिला।</b><br><small>Weekend पर update नहीं होता। DATAGOV_API_KEY config.php में add करें live data के लिए।</small>';
    return;
  }
  var note = data.source==='sample_data' ? '<div style="background:#fef9c3;border:1px solid #fde047;border-radius:8px;padding:10px;margin-bottom:12px;font-size:13px">⚠️ Sample data दिख रहा है। Live data के लिए config.php में DATAGOV_API_KEY add करें (<a href="https://data.gov.in" target="_blank">data.gov.in</a>)</div>' : '';
  var rows = data.records.map(function(r){ return '<tr><td>'+esc(r.Market||'-')+'</td><td>'+esc(r.District||'-')+'</td><td>'+esc(r.Variety||'Common')+'</td><td class="p-min">₹'+esc(r.Min_Price||'-')+'</td><td class="p-modal">₹'+esc(r.Modal_Price||'-')+'</td><td class="p-max">₹'+esc(r.Max_Price||'-')+'</td><td>'+esc(r.Arrival_Date||'-')+'</td></tr>'; }).join('');
  res.innerHTML=note+'<table class="mandi-tbl"><thead><tr><th>मंडी</th><th>जिला</th><th>किस्म</th><th>Min ₹/क्विं</th><th>Modal ₹/क्विं</th><th>Max ₹/क्विं</th><th>Date</th></tr></thead><tbody>'+rows+'</tbody></table>';
  res.style.display='block';
}

// ── OTP LOGIN ────────────────────────────────────────────
function openLogin() {
  if (USER) { if(confirm('Logout करें?')) logout(); return; }
  document.getElementById('loginModal').classList.add('open');
  document.body.style.overflow='hidden';
}
function closeLogin() {
  document.getElementById('loginModal').classList.remove('open');
  document.body.style.overflow='';
}
async function sendOtp() {
  var phone = (document.getElementById('oPhone').value||'').replace(/\D/g,'');
  var msgEl = document.getElementById('authMsg');
  var hint  = document.getElementById('otpHint');
  var btn   = document.getElementById('sendOtpBtn');
  if (phone.length<10) { msgEl.style.color='#dc2626'; msgEl.textContent='❌ Valid 10-digit number required'; return; }
  btn.disabled=true; btn.textContent='⏳ Sending...'; msgEl.textContent='';
  var j = await postJSON(api('users/send-otp.php'), { phone: phone });
  btn.disabled=false; btn.textContent='📲 OTP भेजें';
  if (j.ok) {
    document.getElementById('otpSection').style.display='block';
    document.getElementById('oOtp').focus();
    if (j.sms && j.sms.test_otp) {
      hint.innerHTML='✅ Testing Mode — OTP: <b style="font-size:22px;letter-spacing:6px;color:#15803d">'+j.sms.test_otp+'</b>';
    } else { hint.style.color='#15803d'; hint.textContent='✅ OTP sent!'; }
    msgEl.textContent='';
  } else { msgEl.style.color='#dc2626'; msgEl.textContent='❌ '+(j.error||'Failed. Check DB in config.php'); }
}
document.addEventListener('DOMContentLoaded', function() {
  var otpForm = document.getElementById('otpForm');
  if (!otpForm) return;
  otpForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    var msgEl = document.getElementById('authMsg');
    var otp   = (document.getElementById('oOtp').value||'').trim();
    if (!otp||otp.length<4) { document.getElementById('otpHint').textContent='❌ OTP enter करें'; return; }
    msgEl.style.color='#6b7280'; msgEl.textContent='⏳ Verifying...';
    var data = {
      name:     document.getElementById('oName').value||'Farmer',
      phone:    (document.getElementById('oPhone').value||'').replace(/\D/g,''),
      otp:      otp,
      district: document.getElementById('oDistrict').value||'',
      crop:     document.getElementById('oCrop').value||'',
      lang:     LANG
    };
    var j = await postJSON(api('users/verify-otp.php'), data);
    if (j.ok && j.token) {
      TOKEN=j.token; USER=j.user||data;
      localStorage.setItem('fd_token',TOKEN); localStorage.setItem('fd_user',JSON.stringify(USER));
      msgEl.style.color='#15803d'; msgEl.textContent='✅ Login successful!';
      updateStrip(); setTimeout(closeLogin, 900);
    } else { msgEl.style.color='#dc2626'; msgEl.textContent='❌ '+(j.error||'Invalid OTP. Try again.'); }
  });
});
function updateStrip() {
  var strip=document.getElementById('userStrip'), txt=document.getElementById('userStripTxt');
  if(!strip||!txt) return;
  if(USER&&TOKEN){ txt.textContent='👤 '+(USER.name||'Farmer')+' · Logged In'; strip.style.display='flex'; }
  else strip.style.display='none';
}
function logout() {
  TOKEN=''; USER=null;
  localStorage.removeItem('fd_token'); localStorage.removeItem('fd_user');
  updateStrip(); toast('Logged out', 'success');
}

// ── BLOGS ────────────────────────────────────────────────
async function loadBlogs() {
  var grid  = document.getElementById('blogGrid');
  var empty = document.getElementById('blogEmpty');
  if (!grid) return;
  grid.innerHTML='<div class="blog-loading"><div class="spin"></div><p>Blogs लोड हो रहे हैं...</p></div>';
  if(empty) empty.style.display='none';
  var data = await getJSON(api('blog/list.php') + '?lang=' + LANG);
  if (!data || !data.blogs || !data.blogs.length) {
    grid.innerHTML=''; if(empty) empty.style.display='block'; return;
  }
  grid.innerHTML = data.blogs.map(function(b) {
    return '<div class="b-card" onclick="openBlog(\''+esc(b.slug)+'\')">'+(b.image?'<img class="b-img" src="'+esc(b.image)+'" alt="'+esc(b.title)+'" loading="lazy" onerror="this.style.display=\'none\'">':'<div class="b-ph">🌿</div>')+'<div class="b-body"><div class="b-meta"><span class="b-cat">'+esc(b.category||'Blog')+'</span><span class="b-lang">'+esc((b.language||'').toUpperCase())+'</span></div><h3>'+esc(b.title)+'</h3><p>'+esc((b.meta_description||'फसल रोग और उपचार की जानकारी पढ़ें।').substring(0,110))+'...</p><button class="b-read">📖 पढ़ें →</button></div></div>';
  }).join('');
}
async function openBlog(slug) {
  var modal=document.getElementById('blogModal'), body=document.getElementById('blogModalBody');
  if(!modal||!body) return;
  body.innerHTML='<div style="text-align:center;padding:40px"><div class="spin"></div></div>';
  modal.classList.add('open'); document.body.style.overflow='hidden';
  var data = await getJSON(api('blog/get.php') + '?slug=' + encodeURIComponent(slug));
  if (!data||!data.blog) { body.innerHTML='<p style="padding:20px;color:#dc2626">Blog not found.</p>'; return; }
  var b=data.blog;
  body.innerHTML='<div class="b-meta" style="margin-bottom:12px">'+(b.category?'<span class="b-cat">'+esc(b.category)+'</span>':'')+(b.language?'<span class="b-lang">'+esc(b.language.toUpperCase())+'</span>':'')+'</div><h2 style="font-size:22px;font-weight:800;color:#0a2e16;margin-bottom:14px;line-height:1.3">'+esc(b.title)+'</h2>'+(b.image?'<img class="bm-img" src="'+esc(b.image)+'" alt="'+esc(b.title)+'">':'')+'<div class="bm-body">'+(b.content||'').split('\n').filter(function(l){return l.trim();}).map(function(l){return '<p>'+esc(l)+'</p>';}).join('')+'</div>';
}
function closeBlog() {
  document.getElementById('blogModal').classList.remove('open');
  document.body.style.overflow='';
}

// ── CONTACT ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  var form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    var btn=form.querySelector('button[type=submit]'), msg=document.getElementById('contactMsg');
    btn.disabled=true; btn.textContent='⏳ Sending...';
    var data=Object.fromEntries(new FormData(form));
    var j=await postJSON(api('contact.php'), data);
    btn.disabled=false; btn.textContent='📤 भेजें';
    msg.style.color=j.ok?'#15803d':'#dc2626';
    msg.textContent=j.ok?'✅ '+(j.message||'Sent!'):'❌ '+(j.error||'Failed');
    if(j.ok) form.reset();
  });
});

// ── INIT ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  var sel=document.getElementById('langSel'); if(sel) sel.value=LANG;
  setLang(LANG);
  loadBlogs();
  updateStrip();
});
