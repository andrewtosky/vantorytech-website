(function(){
'use strict';
var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var fmt = function(n){ return '$' + Math.round(n).toLocaleString('en-AU'); };
var num = function(n){ return Math.round(n).toLocaleString('en-AU'); };
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function smooth(t){ return t * t * (3 - 2 * t); }
var $ = function(id){ return document.getElementById(id); };

/* ---------- scroll stops ---------- */
var sections = Array.prototype.slice.call(document.querySelectorAll('.stop'));
var panels = sections.map(function(s){ return s.querySelector('.panel'); });
var railBtns = Array.prototype.slice.call(document.querySelectorAll('.rail button'));
var LAST = sections.length - 1;
var anchors = [];
function measure(){
  var vh = innerHeight;
  anchors = sections.map(function(s, i){
    var top = s.getBoundingClientRect().top + scrollY;
    if (i === 0) return 0;
    if (i === LAST) return Math.max(0, Math.min(top + vh * 0.15, document.documentElement.scrollHeight - vh));
    return top + s.offsetHeight * 0.5 - vh * 0.5;
  });
}
function stopFloat(){
  var y = scrollY, n = anchors.length;
  if (y <= anchors[0]) return 0;
  for (var i = 0; i < n - 1; i++){
    if (y < anchors[i + 1]){
      var t = (y - anchors[i]) / (anchors[i + 1] - anchors[i]);
      return i + smooth(clamp((t - 0.18) / 0.64, 0, 1));
    }
  }
  return n - 1;
}
railBtns.forEach(function(b){
  b.addEventListener('click', function(){ scrollTo({ top: anchors[+b.getAttribute('data-go')], behavior: reduced ? 'auto' : 'smooth' }); });
});
var counted = {};
function countUp(i){
  if (counted[i] || reduced) return;
  counted[i] = true;
  var el = panels[i] && panels[i].querySelector('.num');
  if (!el) return;
  var to = +el.getAttribute('data-to'), t0 = performance.now();
  (function step(now){
    var k = clamp((now - t0) / 900, 0, 1);
    el.textContent = fmt(to * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}
function barsHTML(parts, money){
  var max = Math.max.apply(null, parts.map(function(p){ return p[1]; })) || 1;
  return parts.map(function(p){
    return '<div class="row"><span>' + p[0] + '</span><span class="track"><span class="fill" style="width:' + (p[1] / max * 100).toFixed(1) + '%"></span></span><span class="val">' + (money ? fmt(p[1]) : num(p[1])) + '</span></div>';
  }).join('');
}

/* ---------- estimate range + tighten form ---------- */
function val(id){ var v = parseFloat($(id).value); return isFinite(v) && v > 0 ? v : 0; }
function roi(){
  var packs = val('c-packs') * val('c-days');
  function calc(qc, esc, rec, pen, dtk, sk){
    return [
      ['QC time', val('c-hours') * 52 * val('c-rate') * qc],
      ['Recall risk', val('c-recalls') / 5 * val('c-recall') * 0.8 * rec],
      ['Customer credits', val('c-penalty') * pen],
      ['Faulty cartons', packs * esc * val('c-escape')],
      ['Machine downtime', val('c-dthours') * 12 * val('c-dtcost') * dtk],
      ['Safety incidents', val('c-inj') * val('c-injcost') * sk]
    ];
  }
  var lo = calc(0.4, 0.0002, 0.5, 0.6, 0.15, 0.2), hi = calc(0.6, 0.0004, 1, 0.8, 0.3, 0.4);
  function sum(p){ return p.reduce(function(s, x){ return s + x[1]; }, 0); }
  function r(n){ return n >= 10000 ? Math.round(n / 1000) * 1000 : Math.round(n / 100) * 100; }
  $('r-range').textContent = fmt(r(sum(lo))) + ' to ' + fmt(r(sum(hi)));
  $('r-bars').innerHTML = barsHTML(hi.map(function(p, i){ return [p[0], (p[1] + lo[i][1]) / 2]; }), true);
}
['c-packs','c-days','c-hours','c-rate','c-recall','c-recalls','c-penalty','c-escape','c-dthours','c-dtcost','c-inj','c-injcost'].forEach(function(id){
  $(id).addEventListener('input', function(){ var g = document.querySelector('[data-g="' + id + '"]'); if (g) g.hidden = true; roi(); });
});
$('roi').addEventListener('submit', function(e){ e.preventDefault(); });
roi();
$('tighten').addEventListener('submit', function(e){
  e.preventDefault();
  var st = $('t-status'); st.className = 'status';
  if (!$('t-name').value.trim()){ st.className = 'status err'; st.textContent = 'Please add your name.'; $('t-name').focus(); return; }
  if (!$('t-email').value.trim() || !$('t-email').checkValidity()){ st.className = 'status err'; st.textContent = 'Please enter a valid work email, like name@company.com.'; $('t-email').focus(); return; }
  if (!$('t-consent').checked){ st.className = 'status err'; st.textContent = 'Please tick the box to agree to our Privacy Policy.'; $('t-consent').focus(); return; }
  var first = $('t-name').value.trim().split(' ')[0];
  var st2 = st, btn = this.querySelector('button[type="submit"]');
  var data = new FormData();
  data.append('token', 'vantory-site-2026');
  data.append('subject', 'Demo page enquiry: PFD Food Services');
  data.append('from_name', 'Vantory demo page');
  data.append('page', 'for/pfd-foods-gvgvst');
  data.append('name', $('t-name').value.trim());
  data.append('role', $('t-role').value.trim());
  data.append('email', $('t-email').value.trim());
  data.append('company', $('t-company').value);
  data.append('product', $('t-product').value.trim());
  data.append('checked_today', $('t-checked').value);
  data.append('checks_wanted', Array.prototype.map.call(document.querySelectorAll('input[name="t-check"]:checked'), function(c){ return c.value; }).join(', '));
  ['c-packs','c-days','c-hours','c-rate','c-recall','c-recalls','c-penalty','c-escape'].forEach(function(id){ data.append(id.slice(2), $(id).value); });
  data.append('estimate', $('r-range').textContent);
  btn.disabled = true; st2.className = 'status'; st2.textContent = 'Sending...';
  fetch('https://script.google.com/macros/s/AKfycbzi5j4yWk1y53HibXQxnsSc7mN-UivqlgG_SugqmqijTkWoIpDJs4at8_8Il_UaR8Ui/exec', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.fromEntries(data)) })
    .then(function(r){ return r.json(); })
    .then(function(res){
      if (!res || !res.ok) throw new Error(res && res.message ? res.message : 'not sent');
      st2.className = 'status ok';
      st2.textContent = 'Thanks, ' + first + '. We have your details and will email you a trial plan within one business day.';
    })
    .catch(function(err){
      st2.className = 'status err';
      st2.textContent = 'Sorry, that did not send (' + (err && err.message ? err.message : 'no reply') + '). Please try again, or email enquiries@vantorytech.com.';
    })
    .then(function(){ btn.disabled = false; });
});

/* ---------- shift report ---------- */
var report = { checked: 14820, cats: { 'Cartons closed': 8, 'Labels': 6, 'Best-before dates': 4, 'Foreign objects': 1 } };
function drawReport(){
  var total = 0; for (var k in report.cats) total += report.cats[k];
  $('rp-checked').textContent = num(report.checked);
  $('rp-rejects').textContent = num(total);
  $('rp-rate').textContent = (total / report.checked * 100).toFixed(2) + '%';
  $('rp-bars').innerHTML = barsHTML(Object.keys(report.cats).map(function(k){ return [k, report.cats[k]]; }), false);
}
drawReport();

/* ---------- phase toggle ---------- */
var phase = 1;
function setPhase(p){ phase = p; $('ph1').setAttribute('aria-pressed', p === 1); $('ph2').setAttribute('aria-pressed', p === 2); }
$('ph1').addEventListener('click', function(){ setPhase(1); });
$('ph2').addEventListener('click', function(){ setPhase(2); });

/* ---------- camera inset drawing ---------- */
var shot = $('shot'), sx = shot.getContext('2d');
var CODE_OK = 'BEST BEFORE 08 DEC 27 L3421', CODE_WRONG = 'BEST BEFORE 08 DEC 26 L3421';
function rr(x, y, w, h, r){ sx.beginPath(); sx.moveTo(x + r, y); sx.arcTo(x + w, y, x + w, y + h, r); sx.arcTo(x + w, y + h, x, y + h, r); sx.arcTo(x, y + h, x, y, r); sx.arcTo(x, y, x + w, y, r); sx.closePath(); }
function tagBox(x, y, w, h, bad, text){
  sx.strokeStyle = bad ? '#FF5A4E' : '#3DDC97'; sx.lineWidth = bad ? 4 : 2.5;
  sx.setLineDash(bad ? [] : [8, 6]); sx.strokeRect(x, y, w, h); sx.setLineDash([]);
  if (text){
    sx.font = '600 15px "JetBrains Mono", monospace';
    var tw = sx.measureText(text).width + 12;
    var tx = Math.min(Math.max(x, 4), 264 - tw - 4);
    sx.fillStyle = bad ? '#FF5A4E' : '#1f7a55'; sx.fillRect(tx, y - 22, tw, 20);
    sx.fillStyle = '#fff'; sx.fillText(text, tx + 6, y - 7);
  }
}
function drawShot(it){
  var W = 264, H = 352;
  var g = sx.createRadialGradient(W / 2, H * 0.5, 20, W / 2, H * 0.5, 260);
  g.addColorStop(0, '#2a3346'); g.addColorStop(1, '#0a0e16');
  sx.fillStyle = g; sx.fillRect(0, 0, W, H);
  sx.fillStyle = '#1a2130'; sx.fillRect(0, H - 60, W, 60);
  if (!it) return;
  if (it.kind === 'object'){
    sx.save(); sx.translate(W / 2, H - 90); sx.rotate(-0.3);
    if (it.defect === 'glove'){ sx.fillStyle = '#3b7bff'; rr(-46, -16, 92, 34, 14); sx.fill(); sx.fillStyle = '#2b5fd0'; rr(-46, -16, 30, 34, 10); sx.fill(); }
    else { sx.fillStyle = '#9aa6bb'; sx.beginPath(); sx.arc(0, 0, 26, 0, Math.PI * 2); sx.fill(); sx.fillStyle = '#1a2130'; sx.beginPath(); sx.arc(0, 0, 11, 0, Math.PI * 2); sx.fill(); }
    sx.restore();
    tagBox(W / 2 - 70, H - 140, 140, 92, true, 'FOREIGN OBJECT');
    return;
  }
  var d = it.defect || '', cx = W / 2, top = 140, bot = 296, wt = 236, wb = 224;
  /* carton body */
  sx.fillStyle = '#c7ced8';
  sx.beginPath(); sx.moveTo(cx - wt / 2, top); sx.lineTo(cx + wt / 2, top); sx.lineTo(cx + wb / 2, bot); sx.lineTo(cx - wb / 2, bot); sx.closePath(); sx.fill();
  sx.strokeStyle = 'rgba(0,0,0,.18)'; sx.lineWidth = 2; sx.stroke();
  /* lid */
  if (d === 'lidMissing'){
    sx.fillStyle = '#fbf7ee'; sx.fillRect(cx - wt / 2, top - 6, wt, 12);
    sx.fillStyle = '#efe8d6'; sx.beginPath(); sx.ellipse(cx - 20, top - 2, 40, 6, 0, 0, Math.PI * 2); sx.fill();
  } else {
    sx.save(); sx.translate(cx, top - 6);
    if (d === 'lidSkew'){ sx.translate(10, -10); sx.rotate(-0.16); }
    if (d === 'sealLifted'){ sx.translate(0, -10); }
    sx.fillStyle = '#d9dee6'; rr(-242 / 2, -14, 242, 24, 6); sx.fill();
    sx.fillStyle = 'rgba(255,255,255,.18)'; sx.fillRect(-242 / 2 + 4, -11, 242 - 8, 4);
    sx.restore();
    if (d === 'sealLifted'){ sx.strokeStyle = '#d9d2bd'; sx.lineWidth = 3; sx.beginPath(); sx.moveTo(cx + 30, top - 2); sx.lineTo(cx + 96, top - 14); sx.stroke(); }
  }
  /* label band */
  var ly = 168, lh = 80;
  if (d !== 'labelMissing'){
    sx.save(); sx.translate(cx, ly + lh / 2);
    if (d === 'labelCrooked') sx.rotate(-0.09);
    var wrong = d === 'labelWrong';
    sx.fillStyle = wrong ? '#E3EAF2' : '#FFFFFF';
    var half = (wt + wb) / 4 - 4;
    if (d === 'labelTorn'){ sx.beginPath(); sx.moveTo(-half, -lh / 2); sx.lineTo(half, -lh / 2); sx.lineTo(half, 6); sx.lineTo(40, 18); sx.lineTo(14, 2); sx.lineTo(-10, 24); sx.lineTo(-40, 10); sx.lineTo(-half, 28); sx.closePath(); sx.fill(); }
    else sx.fillRect(-half, -lh / 2, half * 2, lh);
    sx.fillStyle = wrong ? '#24476b' : '#1F3B5C';
    sx.textAlign = 'center';
    sx.font = '600 11px Inter, sans-serif'; sx.fillText(wrong ? 'FROZEN PRAWNS' : 'FROZEN PRAWNS', 0, -20);
    sx.font = '700 19px Inter, sans-serif'; sx.fillText(wrong ? 'COOKED' : 'RAW GREEN', 0, 2);
    sx.font = '600 12px Inter, sans-serif'; sx.fillText('5 kg', 0, 22);
    sx.restore();
  }
  /* code */
  var cy = 274;
  if (d !== 'codeMissing'){
    sx.save(); sx.font = '600 11.5px "JetBrains Mono", monospace'; sx.textAlign = 'center';
    if (d === 'codeSmudged'){ sx.filter = 'blur(2.2px)'; sx.fillStyle = 'rgba(20,20,20,.75)'; sx.fillText('BEST BEF?RE 0? D?C 2? L34??', cx, cy); }
    else { sx.fillStyle = '#121212'; sx.fillText(d === 'codeWrong' ? CODE_WRONG : CODE_OK, cx, cy); }
    sx.restore();
  }
  tagBox(cx - wt / 2 - 12, top - 32, wt + 24, 46, /^(lid|seal)/.test(d), /^(lid|seal)/.test(d) ? 'LID' : null);
  tagBox(cx - 92, ly - 8, 184, lh + 16, /^label/.test(d), /^label/.test(d) ? 'LABEL' : null);
  tagBox(cx - 82, cy - 17, 164, 25, /^code/.test(d), /^code/.test(d) ? 'DATE' : null);
  if (!d){ sx.fillStyle = '#3DDC97'; sx.font = '700 15px "JetBrains Mono", monospace'; sx.textAlign = 'left'; sx.fillText('PASS', 10, 24); }
}
drawShot(null);

var REASONS = {
  lidSkew: ['Flap lifted', 'Cartons closed'],
  lidMissing: ['Carton open', 'Cartons closed'],
  sealLifted: ['Tape missing', 'Cartons closed'],
  labelMissing: ['Label missing', 'Labels'],
  labelCrooked: ['Label crooked: 5° off', 'Labels'],
  labelTorn: ['Label torn', 'Labels'],
  labelWrong: ['Wrong label: Cooked on a Raw Green run', 'Labels'],
  codeSmudged: ['Best-before date unreadable', 'Best-before dates'],
  codeMissing: ['Best-before date missing', 'Best-before dates'],
  codeWrong: ['Wrong year: 25 printed, 26 expected', 'Best-before dates'],
  glove: ['Foreign object: blue glove fragment', 'Foreign objects'],
  washer: ['Foreign object: loose washer', 'Foreign objects']
};
var camChecked = 0;
function capture(it){
  camChecked++; report.checked++;
  drawShot(it);
  var bad = !!it.defect;
  var st = $('cam-status');
  st.textContent = bad ? 'Fail' : 'Pass'; st.className = 'chip ' + (bad ? 'fail' : 'pass');
  $('cam-reason').textContent = bad ? REASONS[it.defect][0] : 'Carton, label and date OK';
  var rd = $('cam-read');
  var code = it.kind === 'object' ? '-' : it.defect === 'codeMissing' ? 'No code found' : it.defect === 'codeSmudged' ? 'Unreadable' : it.defect === 'codeWrong' ? CODE_WRONG : CODE_OK;
  rd.textContent = code; rd.className = /^code/.test(it.defect || '') ? 'bad' : (it.kind === 'object' ? '' : 'good');
  $('cam-count').textContent = num(camChecked);
  if (bad) report.cats[REASONS[it.defect][1]]++;
  if (activeStop === 5) drawReport();
}


/* ---------- full range: panels (work without WebGL too) ---------- */
var FR = { sites: ["Melbourne", "Chullora", "Jandakot"], hooks: {} };
(function(){
  var S = FR.sites;
  var feed = $('sf-feed'), mins = 14 * 60 + 2;
  FR.feed = function(title, where, cls, tag){
    mins += 2 + Math.floor(Math.random() * 3);
    var t = ('0' + Math.floor(mins / 60) % 24).slice(-2) + ':' + ('0' + mins % 60).slice(-2);
    var li = document.createElement('li');
    li.innerHTML = '<time>' + t + '</time><span><b>' + title + '</b><small>' + where + '</small></span><span class="tag ' + cls + '">' + tag + '</span>';
    feed.insertBefore(li, feed.firstChild);
    while (feed.children.length > 3) feed.removeChild(feed.lastChild);
  };
  FR.feed('Hi-vis and glasses OK', 'Shift change, gate 2, ' + S[0], 'ok', 'OK');
  FR.feed('Walkway blocked by pallet', 'Warehouse aisle 3, ' + S[1], 'warn', 'WALKWAY');
  FR.feed('PPE OK, 14 people', 'Packaging hall, ' + S[0], 'ok', 'OK');
  var SF = {
    zone: ['Person inside palletiser zone', 'End of line, ' + S[0], 'bad', 'ZONE'],
    fork: ['Forklift and pedestrian near miss', 'Dispatch, ' + S[0], 'bad', 'ALERT'],
    ppe: ['No hearing protection', 'Dispatch, ' + S[0], 'warn', 'PPE']
  };
  FR.safety = function(k){ var e = SF[k]; FR.feed(e[0], e[1], e[2], e[3]); };
  Array.prototype.forEach.call(document.querySelectorAll('[data-sf]'), function(b){
    b.addEventListener('click', function(){
      var k = b.getAttribute('data-sf');
      if (FR.hooks.safety) FR.hooks.safety(k); else FR.safety(k);
      b.disabled = true; setTimeout(function(){ b.disabled = false; }, 4500);
    });
  });

  /* machines */
  FR.M = [
    { n: 'Ice machine 1', s: S[0], h: 95, why: '' },
    { n: 'Carton taper 2', s: S[0], h: 88, why: 'motor current up 15% over 3 days. Check the drive belt and rollers at the next planned stop.' },
    { n: 'Plate freezer 2', s: S[0], h: 91, why: '' },
    { n: 'Palletiser', s: S[1], h: 89, why: '' },
    { n: 'Refrigeration compressor', s: S[2], h: 93, why: '' },
    { n: 'Dock leveller 4', s: S[1], h: 90, why: '' }
  ];
  FR.M.forEach(function(m){ m.hist = []; for (var i = 0; i < 40; i++) m.hist.push(m.h + Math.sin(i * 0.7) * 1.2 + (Math.random() - 0.5)); });
  FR.sel = 1; FR.ff = 0;
  var mh = $('mh');
  mh.innerHTML = FR.M.map(function(m, i){ return '<button type="button" data-m="' + i + '" aria-pressed="' + (i === FR.sel) + '"><span>' + m.n + '<small>' + m.s + '</small></span><span class="track"><span class="fill" id="mh' + i + '"></span></span><span class="v" id="mv' + i + '"></span></button>'; }).join('');
  var btns = Array.prototype.slice.call(mh.querySelectorAll('button'));
  btns.forEach(function(b){ b.addEventListener('click', function(){ FR.sel = +b.getAttribute('data-m'); btns.forEach(function(x, j){ x.setAttribute('aria-pressed', j === FR.sel); }); drawSpark(); }); });
  var sp = $('mh-spark'), sx = sp.getContext('2d');
  function drawSpark(){
    var m = FR.M[FR.sel], W = sp.width, H = sp.height;
    sx.clearRect(0, 0, W, H);
    sx.strokeStyle = 'rgba(255,181,71,.5)'; sx.setLineDash([8, 8]); sx.lineWidth = 2;
    var y80 = H - (80 - 50) / 50 * (H - 30) - 15; sx.beginPath(); sx.moveTo(0, y80); sx.lineTo(W, y80); sx.stroke(); sx.setLineDash([]);
    sx.fillStyle = '#A9B5D0'; sx.font = '500 22px Inter, sans-serif'; sx.fillText(m.n + ' health, last 40 days', 14, 30);
    sx.fillStyle = 'rgba(255,181,71,.8)'; sx.fillText('warning at 80%', W - 170, y80 - 8);
    sx.beginPath(); sx.lineWidth = 4;
    var last = m.hist[m.hist.length - 1];
    sx.strokeStyle = last < 70 ? '#FF5A4E' : last < 80 ? '#FFB547' : '#3DDC97';
    m.hist.forEach(function(v, i){ var x = i / (m.hist.length - 1) * (W - 20) + 10, y = H - (clamp(v, 50, 100) - 50) / 50 * (H - 30) - 15; if (i) sx.lineTo(x, y); else sx.moveTo(x, y); });
    sx.stroke();
  }
  FR.drawM = function(){
    FR.M.forEach(function(m, i){
      var v = m.hist[m.hist.length - 1];
      var f = $('mh' + i); f.style.width = clamp(v, 0, 100).toFixed(0) + '%'; f.className = 'fill' + (v < 70 ? ' bad' : v < 80 ? ' warn' : '');
      $('mv' + i).textContent = v.toFixed(0) + '%';
    });
    drawSpark();
  };
  FR.tickM = function(){
    FR.M.forEach(function(m, i){
      var base = i === 1 ? m.h - FR.ff * 26 : m.h;
      m.hist.push(base + (Math.random() - 0.5) * 1.6); m.hist.shift();
    });
    var s2 = FR.M[1], v = s2.hist[s2.hist.length - 1], al = $('mh-alert');
    if (v < 80){ al.hidden = false; al.textContent = s2.n + ' at ' + s2.s + ': ' + s2.why; } else al.hidden = true;
    FR.drawM();
  };
  FR.drawM();
  setInterval(function(){ if (!document.hidden && activeStop === 7) FR.tickM(); }, 900);
  var ffb = $('mh-ff');
  ffb.addEventListener('click', function(){
    ffb.disabled = true; FR.sel = 1; btns.forEach(function(x, j){ x.setAttribute('aria-pressed', j === 1); });
    if (FR.ff >= 1){ FR.ff = 0; FR.M[1].hist = FR.M[1].hist.map(function(){ return FR.M[1].h + (Math.random() - 0.5); }); ffb.textContent = 'Fast-forward three weeks'; ffb.disabled = false; FR.drawM(); return; }
    var k = 0;
    (function step(){
      k++; FR.ff = Math.min(1, k / 24);
      var m = FR.M[1]; m.hist.push(m.h - FR.ff * 26 + (Math.random() - 0.5) * 2); m.hist.shift();
      FR.tickM();
      if (k < 24) setTimeout(step, reduced ? 0 : 70); else { ffb.textContent = 'Reset'; ffb.disabled = false; }
    })();
  });

  /* assistant */
  var A = [
    ['Line 3 stopped twice between 1:10 and 2:05am, 34 minutes in total. Both stops were at the carton taper: the line camera flagged 11 lifted flaps in the 20 minutes before the first stop. Maintenance logged a worn drive belt at 2:20am. The same pattern showed up on 14 November.', 'Line 3 camera, taper data, maintenance log', 0],
    ['7 near misses this week across 3 sites, down from 12 last week. 4 were forklift and pedestrian at dispatch, mostly in the 5 to 7am shift change. ' + S[0] + ' had 3. I can send each area lead their clips and a summary.', 'Safety cameras at all 3 sites', 1],
    ['Here are the 9 changeover steps from the carton labeller procedure (revision 4). Steps 4 and 8 need a supervisor sign-off. The last changeover on Line 2 took 42 minutes against a 30-minute target, mostly at step 6 (label and date check).', 'Procedures, Line 2 changeover records', 2],
    ['Night shift handover, Lines 1 to 4: 18,400 cartons checked, 0.11% flagged, mostly crooked labels on Line 2 (labeller adjusted at 11:40pm). One near miss at dispatch, reviewed. Carton taper 2 on watch for motor current. Open job: replace the drive belt at the 6am stop.', 'Line checks, safety alerts, machine health, job list', 3]
  ];
  var chat = $('chat'), asks = Array.prototype.slice.call(document.querySelectorAll('#asks button')), busy = false;
  asks.forEach(function(b){
    b.addEventListener('click', function(){
      if (busy) return; busy = true; b.disabled = true;
      var qi = +b.getAttribute('data-q'), item = A[qi];
      if (FR.hooks.ask) FR.hooks.ask(item[2]);
      var q = document.createElement('p'); q.className = 'q'; q.textContent = b.textContent; chat.appendChild(q);
      var a = document.createElement('p'); a.className = 'a typing'; chat.appendChild(a); chat.scrollTop = chat.scrollHeight;
      var txt = item[0], k = 0;
      function done(){ a.className = 'a'; var s = document.createElement('span'); s.className = 'src'; s.textContent = 'From: ' + item[1]; a.appendChild(s); busy = false; chat.scrollTop = chat.scrollHeight; }
      if (reduced){ a.textContent = txt; done(); return; }
      (function type(){ k += 3; a.textContent = txt.slice(0, k); chat.scrollTop = chat.scrollHeight; if (k < txt.length) setTimeout(type, 16); else done(); })();
    });
  });
})();

/* ---------- 3D scene ---------- */
var canvas = $('scene'), renderer;
var activeStop = 0;
var stepEls = Array.prototype.slice.call(document.querySelectorAll('#steps li'));
var camEl = $('cam');
var scrimEl = $('scrim');
function setActive(i){
  panels.forEach(function(p, j){ if (p) p.classList.toggle('is-active', j === i); });
  railBtns.forEach(function(b, j){ b.classList.toggle('on', j === i); if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  camEl.classList.toggle('off', !(i >= 1 && i <= 5));
  if (i === 5) drawReport();
  countUp(i);
}
try {
  if (!window.THREE) throw new Error('no three');
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.documentElement.classList.add('no-webgl');
  camEl.hidden = true;
  measure();
  var fb = function(){ var a = Math.round(stopFloat()); if (a !== activeStop){ activeStop = a; } setActive(a); };
  addEventListener('scroll', fb, { passive: true });
  addEventListener('resize', function(){ measure(); fb(); });
  fb();
  return;
}
var narrow = innerWidth < 760;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, narrow ? 1.5 : 2));
var scene = new THREE.Scene();
var BG = 0x070d1a;
scene.background = new THREE.Color(BG);
scene.fog = new THREE.FogExp2(BG, 0.011);
var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 300);
scene.add(new THREE.HemisphereLight(0xdfe7ff, 0x0b1424, 1.0));
var sun = new THREE.DirectionalLight(0xffffff, 0.55); sun.position.set(12, 30, 18); scene.add(sun);

var C = { steel: 0xaeb9cc, steelDark: 0x7d8aa3, belt: 0x232d44, floor: 0x0f1a2f, wall: 0x1b2c50, edge: 0x8ea6ff, data: 0x6f9bff, ok: 0x3ddc97, warn: 0xffb547, alert: 0xff5a4e, lemon: 0xf5d54a };
function lam(c, o){ var m = new THREE.MeshLambertMaterial({ color: c }); if (o !== undefined){ m.transparent = true; m.opacity = o; m.depthWrite = o > 0.6; } return m; }
var edgeMat = new THREE.LineBasicMaterial({ color: C.edge, transparent: true, opacity: 0.5 });
var edgeFaint = new THREE.LineBasicMaterial({ color: C.edge, transparent: true, opacity: 0.2 });
function box(w, h, d, mat, x, y, z, edges, parent){
  var g = new THREE.BoxGeometry(w, h, d);
  var m = new THREE.Mesh(g, typeof mat === 'number' ? lam(mat) : mat);
  m.position.set(x, y + h / 2, z);
  if (edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edges === 'faint' ? edgeFaint : edgeMat));
  (parent || scene).add(m); return m;
}
function cyl(r, h, mat, x, y, z, seg, parent){
  var g = new THREE.CylinderGeometry(r, r, h, seg || 24);
  var m = new THREE.Mesh(g, typeof mat === 'number' ? lam(mat) : mat);
  m.position.set(x, y + h / 2, z); (parent || scene).add(m); return m;
}
function radialTex(inner, outer){
  var c = document.createElement('canvas'); c.width = c.height = 64;
  var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/* floor + zones */
var floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), lam(0x0a1222)); floor.rotation.x = -Math.PI / 2; scene.add(floor);
var hall = new THREE.Mesh(new THREE.PlaneGeometry(56, 18), lam(C.floor)); hall.rotation.x = -Math.PI / 2; hall.position.set(-1, 0.01, -2); scene.add(hall);
var grid = new THREE.GridHelper(56, 56, 0x1c2c4d, 0x142240); grid.scale.set(1, 1, 18 / 56); grid.position.set(-1, 0.02, -2); scene.add(grid);
var lane = new THREE.Mesh(new THREE.PlaneGeometry(36, 4.2), lam(0x13213b)); lane.rotation.x = -Math.PI / 2; lane.position.set(-4, 0.025, 0); scene.add(lane);

/* low see-through walls */
function wall(x0, z0, x1, z1, h){
  var dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz);
  var m = box(L, h, 0.2, lam(C.wall, 0.35), (x0 + x1) / 2, 0, (z0 + z1) / 2, true);
  m.rotation.y = -Math.atan2(dz, dx);
}
wall(-29, -11, 27, -11, 1.5); wall(-29, -11, -29, 7, 1.5); wall(-29, 7, 19, 7, 1.5); wall(27, -11, 27, -3, 1.5);
wall(-18, -11, -18, -5.6, 1.5); wall(-18, -3.4, -18, 7, 1.5);   /* processing room partition with high-care door gap */

/* cheese vats */
var stirrers = [];
[[-23.5, -8.3], [-23.5, -4.4]].forEach(function(p){
  var vat = new THREE.Group(); vat.position.set(p[0], 0, p[1]); scene.add(vat);
  box(6.4, 0.9, 0.14, C.steel, 0, 0.6, -1.25, 'faint', vat); box(6.4, 0.9, 0.14, C.steel, 0, 0.6, 1.25, 'faint', vat);
  box(0.14, 0.9, 2.5, C.steel, -3.2, 0.6, 0, 'faint', vat); box(0.14, 0.9, 2.5, C.steel, 3.2, 0.6, 0, 'faint', vat);
  box(6.4, 0.12, 2.5, C.steelDark, 0, 0.6, 0, false, vat);
  var curd = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.3), lam(0xf7f2e4)); curd.rotation.x = -Math.PI / 2; curd.position.y = 1.25; vat.add(curd);
  [[-2.8, -1.0], [2.8, -1.0], [-2.8, 1.0], [2.8, 1.0]].forEach(function(l){ box(0.12, 0.6, 0.12, C.steelDark, l[0], 0, l[1], false, vat); });
  var st = new THREE.Group(); st.position.set(0, 1.4, 0); vat.add(st);
  box(5.6, 0.08, 0.08, C.steelDark, 0, 0, 0, false, st); box(0.08, 0.6, 0.08, C.steelDark, -2.6, -0.3, 0, false, st); box(0.08, 0.6, 0.08, C.steelDark, 2.6, -0.3, 0, false, st);
  stirrers.push(st);
});
(function(){
  var pts = [[-20.2, 1.2, -4.4], [-19.6, 1.2, -4.4], [-19.6, 2.6, -2.6], [-19.6, 2.6, 0], [-19.6, 2.2, 0]].map(function(p){ return new THREE.Vector3(p[0], p[1], p[2]); });
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 40, 0.1, 8, false), lam(C.steel)));
})();
/* cold room */
var coldRoom = box(6, 3, 5, lam(0x3a6ea8, 0.28), -24.5, 0, 3.6, true);
var coldGlow = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.6), new THREE.MeshBasicMaterial({ color: 0x6fb4ff, transparent: true, opacity: 0.12, depthWrite: false }));
coldGlow.rotation.x = -Math.PI / 2; coldGlow.position.set(-24.5, 0.05, 3.6); scene.add(coldGlow);
/* high-care door + hand wash */
box(1.2, 1.0, 0.6, C.steel, -16.8, 0, -6.5, 'faint');
var doorFrame = box(0.25, 2.4, 0.25, C.steelDark, -18, 0, -5.6); box(0.25, 2.4, 0.25, C.steelDark, -18, 0, -3.4); box(0.25, 0.25, 2.45, C.steelDark, -18, 2.4, -4.5);

/* ---------- the line ---------- */
var BELT_Y = 0.85, X_START = -17.2, X_FILLER = -19.2, X_CAP = -14.2, X_LABEL = -9.6, X_CODE = -5.2, X_CAM = 0, X_TRIG = -0.6, X_REJ = 3.6, X_PACK = 9.6;
var SPEED = 0.85, SPACING = 0.95;
/* conveyor */
box(X_PACK - X_START + 1.4, 0.18, 1.0, C.belt, (X_START + X_PACK) / 2, BELT_Y - 0.18, 0, 'faint');
box(X_PACK - X_START + 1.4, 0.08, 0.08, C.steel, (X_START + X_PACK) / 2, BELT_Y - 0.06, -0.54);
box(X_PACK - X_START + 1.4, 0.08, 0.08, C.steel, (X_START + X_PACK) / 2, BELT_Y - 0.06, 0.54);
for (var lx = X_START; lx <= X_PACK; lx += 2.4){ box(0.08, BELT_Y - 0.18, 0.08, C.steelDark, lx, 0, -0.45); box(0.08, BELT_Y - 0.18, 0.08, C.steelDark, lx, 0, 0.45); }
/* belt stripes to show motion */
var stripeMat = new THREE.MeshBasicMaterial({ color: 0x3a4766 });
var stripes = [];
for (var si = 0; si < 28; si++){ var s = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.9), stripeMat); s.rotation.x = -Math.PI / 2; s.position.set(X_START + si * 1, BELT_Y + 0.002, 0); scene.add(s); stripes.push(s); }

/* carton filler: hopper over a filling head */
var filler = new THREE.Group(); filler.position.set(X_FILLER, 0, 0); scene.add(filler);
box(2.4, 1.0, 1.6, C.steelDark, 0, 0, 0, true, filler);
var hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.35, 1.1, 24, 1, true), new THREE.MeshLambertMaterial({ color: C.steel, side: THREE.DoubleSide }));
hopper.position.set(0, 2.25, 0); filler.add(hopper);
var hopperTop = new THREE.Mesh(new THREE.CircleGeometry(0.92, 24), lam(0xf7f2e4)); hopperTop.rotation.x = -Math.PI / 2; hopperTop.position.set(0, 2.7, 0); filler.add(hopperTop);
cyl(0.12, 0.5, C.steel, 0, 1.2, 0, 12, filler);
var carousel = new THREE.Group(); filler.add(carousel);
for (var tsi = 0; tsi < 4; tsi++){ cyl(0.26, 0.06, C.steel, 0, 2.95 + tsi * 0.07, -1.4 + tsi * 0.0, 16, carousel); }
/* lidder: lid magazine over the belt */
box(1.6, 1.2, 1.4, C.steel, X_CAP, 0, -1.25, true);
box(0.5, 0.25, 1.9, C.steel, X_CAP, 2.15, -0.5, 'faint');
var capHead = new THREE.Group(); capHead.position.set(X_CAP, 1.55, 0); scene.add(capHead);
for (var lz = 0; lz < 6; lz++){ var lidc = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.05, 20), lam(new THREE.Color('#d9dee6').getHex())); lidc.position.y = lz * 0.07; capHead.add(lidc); }
/* labeller */
box(2.2, 1.3, 1.3, C.steel, X_LABEL, 0, -1.25, true);
var reel1 = cyl(0.45, 0.16, lam(0xf6efc6), X_LABEL - 0.5, 1.3, -1.25, 24);
var reel2 = cyl(0.3, 0.16, lam(0xf6efc6), X_LABEL + 0.55, 1.3, -1.25, 24);
/* date coder */
box(0.5, 1.6, 0.5, C.steelDark, X_CODE, 0, -1.0);
box(0.9, 0.5, 0.6, C.steel, X_CODE, 1.6, -1.0, 'faint');
box(0.2, 0.2, 0.6, C.steelDark, X_CODE, 1.25, -0.55);
var codeFlash = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(150,190,255,1)', 'rgba(150,190,255,0)'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
codeFlash.position.set(X_CODE, BELT_Y + 0.5, -0.25); codeFlash.scale.set(0.8, 0.8, 1); scene.add(codeFlash);
/* camera station: hood + light + trigger + tower light */
var hood = new THREE.Group(); hood.position.set(X_CAM, 0, 0); scene.add(hood);
box(0.12, 1.3, 0.12, C.steel, -0.55, BELT_Y, -0.6, false, hood); box(0.12, 1.3, 0.12, C.steel, 0.55, BELT_Y, -0.6, false, hood);
box(0.12, 1.3, 0.12, C.steel, -0.55, BELT_Y, 0.6, false, hood); box(0.12, 1.3, 0.12, C.steel, 0.55, BELT_Y, 0.6, false, hood);
box(1.3, 0.3, 1.4, lam(0x1a2a4d), 0, BELT_Y + 1.3, 0, true, hood);
var camBody = box(0.35, 0.3, 0.45, lam(0x2350f5), 0, BELT_Y + 1.6, 0, false, hood);
var ringMat = new THREE.MeshBasicMaterial({ color: 0xbfd0ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
var ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.48, 32), ringMat); ring.rotation.x = Math.PI / 2; ring.position.set(0, BELT_Y + 1.29, 0); hood.add(ring);
var camLight = new THREE.PointLight(0xcfe0ff, 0.3, 4); camLight.position.set(0, BELT_Y + 1.1, 0); hood.add(camLight);
var beamMat = new THREE.MeshBasicMaterial({ color: 0x8ea6ff, transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
var beam = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.2, 24, 1, true), beamMat); beam.position.set(0, BELT_Y + 0.65, 0); hood.add(beam);
box(0.18, 0.5, 0.12, C.steelDark, X_TRIG, BELT_Y - 0.1, 0.62);
var laserMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.35 });
var laser = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 1.2), laserMat); laser.position.set(X_TRIG, BELT_Y + 0.25, 0); scene.add(laser);
var tower = new THREE.Group(); tower.position.set(1.0, 0, -0.85); scene.add(tower);
cyl(0.05, 2.1, C.steelDark, 0, 0, 0, 8, tower);
var lampMats = [0x3ddc97, 0xffb547, 0xff5a4e].map(function(c, i){ var m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.25 }); cyl(0.13, 0.22, m, 0, 2.1 + i * 0.24, 0, 16, tower); return m; });
/* edge AI unit + line screen */
var unit = box(0.9, 1.5, 0.7, lam(0x101c38), 2.4, 0, -2.3, true);
var unitLeds = [];
for (var ul = 0; ul < 4; ul++){ var led = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.05), new THREE.MeshBasicMaterial({ color: C.data, transparent: true, opacity: 0.8 })); led.position.set(0, 0.3 - ul * 0.18, 0.36); unit.add(led); unitLeds.push(led); }
var scrCanvas = document.createElement('canvas'); scrCanvas.width = 512; scrCanvas.height = 300;
var scrCtx = scrCanvas.getContext('2d'), scrTex = new THREE.CanvasTexture(scrCanvas);
box(0.08, 1.6, 0.08, C.steelDark, -1.6, 0, -1.7);
var screen = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.88), new THREE.MeshBasicMaterial({ map: scrTex })); screen.position.set(-1.6, 2.0, -1.62); scene.add(screen);
box(1.6, 0.98, 0.06, lam(0x1a2130), -1.6, 1.51, -1.68);
var lastFailTxt = '';
function drawScreen(){
  var c = scrCtx; c.fillStyle = '#0b1424'; c.fillRect(0, 0, 512, 300);
  c.fillStyle = '#8ea6ff'; c.font = '600 22px Inter, sans-serif'; c.fillText('LINE 1  ·  CHANGEOVER SET 05:30', 24, 42);
  c.fillStyle = '#eef1f6'; c.font = '700 34px Inter, sans-serif'; c.fillText('Raw green prawns, frozen 5 kg carton', 24, 92);
  c.font = '600 28px "JetBrains Mono", monospace'; c.fillText(CODE_OK, 24, 138);
  c.fillStyle = '#a9b5d0'; c.font = '500 24px Inter, sans-serif';
  var total = 0; for (var k in report.cats) total += report.cats[k];
  c.fillText('Checked ' + num(report.checked) + '   Flagged ' + total, 24, 190);
  c.fillStyle = lastFailTxt ? '#ff5a4e' : '#3ddc97'; c.beginPath(); c.arc(36, 246, 10, 0, 7); c.fill();
  c.fillStyle = '#eef1f6'; c.font = '600 24px Inter, sans-serif'; c.fillText(lastFailTxt || 'All checks passing', 58, 254);
  scrTex.needsUpdate = true;
}
drawScreen();
/* reject: air nozzle, chute, bin; QC hold table */
box(0.25, 0.25, 0.35, C.steelDark, X_REJ, BELT_Y + 0.1, -0.75);
var puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(220,235,255,.9)', 'rgba(220,235,255,0)'), transparent: true, opacity: 0, depthWrite: false }));
puff.position.set(X_REJ, BELT_Y + 0.4, -0.4); puff.scale.set(0.9, 0.9, 1); scene.add(puff);
var chute = box(0.9, 0.08, 1.0, C.steel, X_REJ, BELT_Y - 0.4, 1.05); chute.rotation.x = 0.45;
var bin = box(1.3, 0.6, 1.1, lam(0x5a2a3a), X_REJ, 0, 2.0, true);
var holdTable = box(1.8, 0.85, 0.9, C.steel, X_REJ + 0.4, 0, -2.0, 'faint');
/* case packer, pallet, truck */
box(2.0, 2.0, 2.2, C.steel, X_PACK + 0.9, 0, 0, true);
box(4.4, 0.6, 1.0, C.belt, X_PACK + 4.0, 0.25, 0, 'faint');
var PALLET_X = 15.6;
var palletGroup = new THREE.Group(); palletGroup.position.set(PALLET_X, 0, 0); scene.add(palletGroup);
box(2.2, 0.16, 1.8, lam(0x8a6a44), 0, 0, 0, false, palletGroup);
var truck = new THREE.Group(); truck.position.set(23.5, 0, 0); scene.add(truck);
box(6, 2.6, 2.6, lam(0xd9dee8, 0.4), 0, 0.6, 0, true, truck);
box(1.8, 2.0, 2.4, lam(0x2350f5), 4.0, 0.4, 0, true, truck);
box(0.6, 0.6, 1.6, lam(0x9fb3d6), -3.2, 2.6, 0, false, truck);
[[-2, 1.3], [-2, -1.3], [3.8, 1.3], [3.8, -1.3]].forEach(function(w){ var c = cyl(0.45, 0.3, lam(0x111827), truck.position.x + w[0], 0.45, w[1], 16); c.rotation.x = Math.PI / 2; c.position.y = 0.45; });

/* people */
function person(x, z, ry){
  var g = new THREE.Group(); g.position.set(x, 0.02, z); g.rotation.y = ry || 0;
  var body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 1.1, 12), lam(0xf2f4f8)); body.position.y = 0.88; g.add(body);
  var legs = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.36, 8), lam(0x2a3654)); legs.position.y = 0.18; g.add(legs);
  var head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), lam(0xd9b59a)); head.position.y = 1.62; g.add(head);
  var net = new THREE.Mesh(new THREE.SphereGeometry(0.215, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam(0xffffff)); net.position.y = 1.64; g.add(net);
  scene.add(g); return g;
}
var opScreen = person(-2.4, -2.5, 0.6);
var opHold = person(X_REJ + 0.4, -3.0, 0);
var opDoor = person(-16.6, -4.5, -1.2);

/* ---------- cartons ---------- */
var tubMat = lam(0xc7ced8);
var lidMat = lam(new THREE.Color('#d9dee6').getHex());
var curdMat = lam(0xe8846b);
var labelMat = new THREE.MeshLambertMaterial({ color: new THREE.Color('#FFFFFF').getHex(), side: THREE.DoubleSide });
var labelWrongMat = new THREE.MeshLambertMaterial({ color: new THREE.Color('#E3EAF2').getHex(), side: THREE.DoubleSide });
var codeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
var codeSmudgeMat = new THREE.MeshBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.45 });
var SW = 0.62, SH = 0.2, SD = 0.3, TH = SH;
var gTub = new THREE.BoxGeometry(SW, SH, SD); gTub.translate(0, SH / 2, 0);
var gCurd = new THREE.PlaneGeometry(SW - 0.04, SD - 0.04);
var gLid = new THREE.BoxGeometry(SW + 0.02, 0.05, SD + 0.02);
var gLabel = new THREE.PlaneGeometry(SW * 0.62, SD * 0.62); var gLabelTorn = new THREE.PlaneGeometry(SW * 0.34, SD * 0.62);
var gCode = new THREE.PlaneGeometry(SW * 0.5, 0.03);
var flagGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(Math.max(SW, 0.5) + 0.14, SH + 0.32, SD + 0.24));
function makeBottle(){
  var g = new THREE.Group();
  g.add(new THREE.Mesh(gTub, tubMat));
  var liquid = new THREE.Mesh(gCurd, curdMat); liquid.rotation.x = -Math.PI / 2; liquid.position.y = SH + 0.002; g.add(liquid);
  var cap = new THREE.Mesh(gLid, lidMat); cap.position.y = TH + 0.02; g.add(cap);
  var lg = new THREE.Group(); lg.position.set(-SW * 0.08, SH + 0.03, -SD * 0.04); lg.rotation.x = -Math.PI / 2; g.add(lg);
  var label = new THREE.Mesh(gLabel, labelMat); lg.add(label);
  var code = new THREE.Mesh(gCode, codeMat); code.rotation.x = -Math.PI / 2; code.position.set(-SW * 0.08, SH + 0.031, SD * 0.4); g.add(code);
  var flag = new THREE.LineSegments(flagGeo, new THREE.LineBasicMaterial({ color: C.alert, transparent: true, opacity: 0 })); flag.position.y = SH / 2; g.add(flag);
  scene.add(g);
  return { kind: 'bottle', g: g, liquid: liquid, cap: cap, label: label, code: code, flag: flag, x: 0, defect: null, checked: false, out: null, t: 0 };
}
var gGlove = new THREE.BoxGeometry(0.42, 0.05, 0.2), gWasher = new THREE.TorusGeometry(0.09, 0.035, 8, 16);
function makeObject(){
  var g = new THREE.Group();
  var glove = new THREE.Mesh(gGlove, lam(0x3b7bff)); glove.rotation.y = 0.5; g.add(glove);
  var washer = new THREE.Mesh(gWasher, lam(0x9aa6bb)); washer.rotation.x = Math.PI / 2; g.add(washer);
  var flag = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.6, 0.35, 0.5)), new THREE.LineBasicMaterial({ color: C.alert, transparent: true, opacity: 0 })); flag.position.y = 0.12; g.add(flag);
  g.visible = false; scene.add(g);
  return { kind: 'object', g: g, glove: glove, washer: washer, flag: flag, x: 0, defect: null, checked: false, out: null, t: 0, live: false };
}
var POOLS = {
  1: ['lidSkew', 'lidMissing', 'sealLifted'],
  2: ['labelWrong', 'labelCrooked', 'labelTorn', 'labelMissing'],
  3: ['codeWrong', 'codeSmudged', 'codeMissing'],
  any: ['lidSkew', 'labelCrooked', 'labelWrong', 'codeSmudged', 'codeWrong', 'sealLifted', 'labelTorn', 'lidMissing']
};
var poolIdx = 0;
function pick(stop){ var pool = POOLS[stop] || POOLS.any; poolIdx = (poolIdx + 1) % 997; return pool[poolIdx % pool.length]; }
function roll(stop){ return Math.random() < (stop >= 1 && stop <= 3 ? 0.22 : 0.1) ? pick(stop) : null; }
function dress(b){
  var d = b.defect || '';
  b.cap.rotation.z = d === 'lidSkew' ? 0.35 : 0; b.cap.position.x = d === 'lidSkew' ? 0.06 : 0;
  b.cap.position.y = TH + (d === 'lidSkew' ? 0.07 : d === 'sealLifted' ? 0.06 : 0.02);
  b.cap.rotation.x = d === 'sealLifted' ? 0.12 : 0;
  b.label.material = d === 'labelWrong' ? labelWrongMat : labelMat;
  b.label.geometry = d === 'labelTorn' ? gLabelTorn : gLabel;
  b.label.rotation.z = d === 'labelCrooked' ? 0.16 : 0;
  b.code.material = d === 'codeSmudged' ? codeSmudgeMat : codeMat;
}
var bottles = [];
var nB = Math.ceil((X_PACK - X_START) / SPACING) + 1;
for (var bi = 0; bi < nB; bi++){ var b = makeBottle(); b.x = X_START + bi * SPACING; b.defect = b.x < X_CAM ? roll(0) : null; b.checked = b.x >= X_CAM; dress(b); bottles.push(b); }
var objects = [makeObject(), makeObject()];
function resetBottle(b){
  var minX = Infinity;
  bottles.forEach(function(o){ if (!o.out && o !== b) minX = Math.min(minX, o.x); });
  b.x = Math.min(X_START, minX - SPACING);
  b.defect = roll(activeStop); b.checked = false; b.out = null; b.t = 0;
  b.g.visible = true; b.g.rotation.set(0, 0, 0); b.flag.material.opacity = 0;
  dress(b);
}
function reroll(stop){
  /* restock defects for bottles not yet at the camera so the active check shows up soon */
  var upstream = bottles.filter(function(b){ return !b.out && b.x < X_CAM; }).sort(function(a, b){ return b.x - a.x; });
  upstream.forEach(function(b, i){
    if (stop >= 1 && stop <= 3) b.defect = (i === 2 || i === 7 || i === 12) ? pick(stop) : (Math.random() < 0.08 ? pick(stop) : null);
    else b.defect = (i % 9 === 4) ? pick(0) : null;
    dress(b);
  });
  if (stop === 4) launchObject(0, 1);
}
function launchObject(k, gapIndex){
  var o = objects[k]; if (o.live) return;
  var upstream = bottles.filter(function(b){ return !b.out && b.x < X_CAM - 1; }).sort(function(a, b){ return b.x - a.x; });
  var ref = upstream[gapIndex] || upstream[0]; if (!ref) return;
  o.x = ref.x + SPACING / 2; o.defect = Math.random() < 0.5 ? 'glove' : 'washer';
  o.glove.visible = o.defect === 'glove'; o.washer.visible = o.defect === 'washer';
  o.checked = false; o.out = null; o.t = 0; o.live = true; o.g.visible = true; o.g.rotation.set(0, 0, 0); o.flag.material.opacity = 0;
}

/* cases */
var packed = 0, palletCount = 0, palletState = 'fill', palletT = 0;
var caseGeo = new THREE.BoxGeometry(0.95, 0.5, 0.75), caseMat = lam(0xc9a46a);
var cases = [];
function spawnCase(){
  var m = new THREE.Mesh(caseGeo, caseMat); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(caseGeo), edgeFaint));
  m.position.set(X_PACK + 2.0, 0.85 + 0.25, 0); scene.add(m);
  var slot = palletCount++; cases.push({ m: m, slot: slot, t: 0 });
}
function slotPos(s){ var layer = Math.floor(s / 4), i = s % 4; return new THREE.Vector3((i % 2 ? 0.5 : -0.5), 0.16 + 0.25 + layer * 0.5, (i < 2 ? -0.4 : 0.4)); }

/* ---------- labels ---------- */
var labelRoot = $('labels');
function mkLabel(stops, cls){ var el = document.createElement('div'); el.className = 'tag3d ' + (cls || ''); el.innerHTML = '<i></i><span></span>'; labelRoot.appendChild(el); return { el: el, txt: el.lastChild, stops: stops, pos: new THREE.Vector3(), state: cls || '', text: '', w: 0 }; }
function setLabel(l, state, text){ if (l.state !== state){ l.el.className = 'tag3d ' + state; l.state = state; } if (l.text !== text){ l.txt.textContent = text; l.text = text; l.w = 0; } }
var stationLabels = [
  ['Seafood processing room', -23.5, 2.2], ['Pack-off table', X_FILLER, 3.4], ['Carton taper', X_CAP, 2.8], ['Labeller', X_LABEL, 2.4], ['Carton labeller', X_CODE, 2.6], ['Camera check', X_CAM, 3.0], ['Case packer', X_PACK + 0.9, 2.6], ['Cold store and dispatch', 21.5, 3.6]
].map(function(s){ var l = mkLabel([], 'station'); setLabel(l, 'station', s[0]); l.pos.set(s[1], s[2], 0); return l; });
var det = mkLabel([1, 2, 3, 4]);
var phaseLab = mkLabel([3, 4]);
phaseLab.pos.set(X_REJ, 2.4, 1.2);
var unitLab = mkLabel([5]); setLabel(unitLab, '', 'On-site AI unit · footage stays on site'); unitLab.pos.set(2.4, 2.1, -2.3);
var scrLab = mkLabel([5]); setLabel(scrLab, '', 'Line screen · product and best-before set at changeover'); scrLab.pos.set(-1.6, 2.75, -1.62);
var trialLab = mkLabel([9]); setLabel(trialLab, 'ok', 'Camera station · bolts on in half a day'); trialLab.pos.set(X_CAM, 3.2, 0);
var trialLab2 = mkLabel([9]); setLabel(trialLab2, '', 'Phase 1: alerts only, nothing stops the line'); trialLab2.pos.set(X_REJ, 1.9, 1.2);
var laterLabs = [];

/* ---------- camera rig ---------- */
var shots = [
  { p: [7, 13, -15], t: [2, 1, -35] },
  { p: [3.2, 4.2, 6.6], t: [-4.2, 1.0, 0] },
  { p: [-4.0, 4.0, 6.8], t: [-4.6, 1.0, 0] },
  { p: [2.6, 3.3, 4.6], t: [-0.4, 1.3, -0.2] },
  { p: [0.6, 6.8, 5.6], t: [0.2, 0.8, 0] },
  { p: [5.5, 5.6, 6.8], t: [0.2, 1.2, -1.3] },
  { p: [5, 17, 47], t: [-3, 0, 25] },
  { p: [-29, 15, 47], t: [-38, 1, 25] },
  { p: [38.5, 9, 50], t: [32, 3, 23] },
  { p: [9.5, 6.8, 9.5], t: [1.4, 1.0, 0] },
    { p: [16, 21, 24], t: [0, 0, -1] }
].map(function(s){ return { p: new THREE.Vector3().fromArray(s.p), t: new THREE.Vector3().fromArray(s.t) }; });
var camPos = shots[0].p.clone(), camTgt = shots[0].t.clone(), wantPos = new THREE.Vector3(), wantTgt = new THREE.Vector3();
function resize(){
  var w = innerWidth, h = innerHeight;
  narrow = w < 760;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = narrow ? 56 : 40;
  if (narrow) camera.setViewOffset(w, h, 0, -h * 0.12, w, h);
  else camera.setViewOffset(w, h, -w * 0.16, h * 0.04, w, h);
  camera.updateProjectionMatrix();
  measure();
}
addEventListener('resize', resize);
resize();

/* ---------- loop ---------- */
var clock = new THREE.Clock(), time = 0, act = [], lastActive = -1, towerRed = 0, captureFlash = 0, scrTimer = 0, lastFlagged = null, objTimer = 6;
var proj = new THREE.Vector3(), tmp = new THREE.Vector3();
var blockers = [];
function placeLabel(l, a){
  if (a < 0.02){ l.el.style.opacity = '0'; return; }
  proj.copy(l.pos).project(camera);
  if (proj.z > 1 || Math.abs(proj.x) > 1.3 || Math.abs(proj.y) > 1.3){ l.el.style.opacity = '0'; return; }
  var x = (proj.x * 0.5 + 0.5) * innerWidth, y = (-proj.y * 0.5 + 0.5) * innerHeight;
  var hw = (l.w || (l.w = l.el.offsetWidth)) / 2 + 10;
  x = hw * 2 > innerWidth ? innerWidth / 2 : clamp(x, hw, innerWidth - hw);
  for (var bi = 0; bi < blockers.length; bi++){ var r = blockers[bi]; if (x + hw - 10 > r.left && x - hw + 10 < r.right && y > r.top && y - 26 < r.bottom){ l.el.style.opacity = '0'; return; } }
  l.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-100%)';
  l.el.style.opacity = a.toFixed(2);
}
function labelAct(l){ var m = 0; l.stops.forEach(function(s){ m = Math.max(m, act[s] || 0); }); return m; }

function moveItem(it, dt, speed){
  if (!it.out){
    it.x += SPEED * speed * dt;
    if (!it.checked && it.x >= X_CAM){
      it.checked = true; capture(it); captureFlash = 1;
      if (it.defect){ towerRed = 2.2; lastFlagged = it; lastFailTxt = REASONS[it.defect][0]; drawScreen(); it.flag.material.color.setHex(C.alert); it.flag.material.opacity = 1; }
      else { it.flag.material.color.setHex(C.ok); it.flag.material.opacity = 0.9; it.t = -0.35; }
    }
    if (it.checked && !it.defect && it.t < 0){ it.t += dt; if (it.t >= 0){ it.flag.material.opacity = 0; } }
    if (it.defect && it.checked && it.x >= X_REJ){ it.out = phase === 2 ? 'jet' : 'hand'; it.t = 0; it.ox = it.x; if (phase === 2) puff.material.opacity = 1; }
    it.g.position.set(it.x, BELT_Y, it.kind === 'object' ? 0.28 : 0);
    if (it.kind === 'object') it.g.position.y = BELT_Y + 0.03;
    return;
  }
  it.t += dt * speed;
  if (it.out === 'jet'){
    var k = Math.min(it.t / 0.9, 1);
    it.g.position.set(it.ox + 0.1 * k, BELT_Y - Math.max(0, k - 0.35) * 1.2, 0.3 + k * 1.7);
    it.g.rotation.x = k * 1.2;
    if (it.t > 1.6){ it.g.visible = false; it.out = 'done'; }
  } else if (it.out === 'hand'){
    var h = Math.min(it.t / 1.1, 1), lift = Math.sin(h * Math.PI) * 0.5;
    it.g.position.set(it.ox + 0.4 * h, BELT_Y + lift, -2.0 * smooth(h));
    if (h >= 1) it.g.position.y = 0.85;
    if (it.t > 3.2){ it.g.visible = false; it.out = 'done'; }
  }
}


/* ---------- full range: 3D scenes away from the line ---------- */
var frFirst = scene.children.length;
var FRZ = { safety: new THREE.Vector3(0, 0, 26), machines: new THREE.Vector3(-34, 0, 26), room: new THREE.Vector3(34, 0, 26) };
var frStops = { sa: 6, sb: 7, sc: 8 };
function frPad(cx, cz, w, d){
  var p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lam(C.floor)); p.rotation.x = -Math.PI / 2; p.position.set(cx, 0.01, cz); scene.add(p);
  var g = new THREE.GridHelper(w, w, 0x1c2c4d, 0x142240); g.scale.set(1, 1, d / w); g.position.set(cx, 0.02, cz); scene.add(g);
}
function frFlat(w, d, color, op, x, z, y){ var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y || 0.03, z); scene.add(m); return m; }
function frRing(r0, r1, color, x, z){ var m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 48), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.04, z); scene.add(m); return m; }
function frPerson(x, z, vest){
  var g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  cyl(0.11, 0.8, 0x2a3550, -0.12, 0, 0, 8, g); cyl(0.11, 0.8, 0x2a3550, 0.12, 0, 0, 8, g);
  var body = cyl(0.3, 0.75, vest, 0, 0.8, 0, 12, g);
  var head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 10), lam(0xe8c9a8)); head.position.y = 1.78; g.add(head);
  var muff = new THREE.Group(); muff.position.y = 1.8; g.add(muff);
  box(0.06, 0.16, 0.16, 0xf5d54a, -0.23, -0.08, 0, false, muff); box(0.06, 0.16, 0.16, 0xf5d54a, 0.23, -0.08, 0, false, muff);
  box(0.5, 0.05, 0.06, 0xf5d54a, 0, 0.16, 0, false, muff);
  g.muff = muff; return g;
}
function frCanvasScreen(w, h, cw, ch){
  var c = document.createElement('canvas'); c.width = cw; c.height = ch;
  var t = new THREE.CanvasTexture(c);
  var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  return { c: c, x: c.getContext('2d'), t: t, m: m };
}

/* --- safety floor --- */
var SZ = FRZ.safety;
frPad(SZ.x, SZ.z, 32, 18);
var walk = frFlat(30, 1.6, 0xf5d54a, 0.10, SZ.x, SZ.z - 3);
frFlat(30, 0.08, 0xf5d54a, 0.8, SZ.x, SZ.z - 3.8); frFlat(30, 0.08, 0xf5d54a, 0.8, SZ.x, SZ.z - 2.2);
for (var ri = 0; ri < 4; ri++){
  var rx = SZ.x + 1 + ri * 3.4, rz = SZ.z + 5.5;
  box(0.12, 4, 0.12, C.steelDark, rx - 1.5, 0, rz - 0.6); box(0.12, 4, 0.12, C.steelDark, rx + 1.5, 0, rz - 0.6);
  box(0.12, 4, 0.12, C.steelDark, rx - 1.5, 0, rz + 0.6); box(0.12, 4, 0.12, C.steelDark, rx + 1.5, 0, rz + 0.6);
  for (var lv = 0; lv < 3; lv++){ box(3.1, 0.1, 1.3, 0xff8a3d, rx, lv * 1.3 + 0.3, rz); box(1.3, 0.8, 1.0, lv % 2 ? 0xc8a06a : 0xd8b27a, rx - 0.7, lv * 1.3 + 0.4, rz, 'faint'); box(1.3, 0.8, 1.0, 0xc8a06a, rx + 0.7, lv * 1.3 + 0.4, rz, 'faint'); }
}
/* palletiser robot and its zone */
var robot = new THREE.Group(); robot.position.set(SZ.x - 9, 0, SZ.z + 1.5); scene.add(robot);
cyl(0.6, 0.5, C.steelDark, 0, 0, 0, 20, robot);
var rArm = new THREE.Group(); rArm.position.y = 0.5; robot.add(rArm);
box(0.35, 1.8, 0.35, 0xff8a3d, 0, 0, 0, 'faint', rArm);
var rFore = new THREE.Group(); rFore.position.set(0, 1.8, 0); rArm.add(rFore);
box(1.8, 0.3, 0.3, 0xff8a3d, 0.9, -0.15, 0, 'faint', rFore); box(0.5, 0.4, 0.5, C.steel, 1.8, -0.55, 0, false, rFore);
box(1.2, 0.15, 1.2, 0xc8a06a, SZ.x - 7.2, 0, SZ.z + 1.5); box(1.1, 0.9, 1.1, 0xd8b27a, SZ.x - 7.2, 0.15, SZ.z + 1.5, 'faint');
var zoneRing = frRing(2.6, 2.85, C.ok, robot.position.x, robot.position.z);
var zoneDisc = frFlat(5.2, 5.2, C.ok, 0.06, robot.position.x, robot.position.z);
/* CCTV cameras on poles with view cones */
[[SZ.x - 15, SZ.z - 8, 0.6], [SZ.x + 15, SZ.z - 8, -0.6], [SZ.x - 15, SZ.z + 8, 2.4]].forEach(function(p){
  box(0.12, 4.2, 0.12, C.steelDark, p[0], 0, p[1]);
  var cam = box(0.5, 0.3, 0.3, C.steel, p[0], 4.1, p[1], 'faint'); cam.rotation.y = p[2];
  var cone = new THREE.Mesh(new THREE.ConeGeometry(4.5, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: C.data, transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false }));
  cone.position.set(p[0] + (SZ.x - p[0]) * 0.35, 2.4, p[1] + (SZ.z - p[1]) * 0.35);
  cone.lookAt(SZ.x, 0, SZ.z); cone.rotateX(Math.PI / 2); scene.add(cone);
});
/* forklift */
var fork = new THREE.Group(); scene.add(fork);
box(2.0, 0.9, 1.2, 0xf5d54a, 0, 0.25, 0, 'faint', fork); box(1.0, 0.9, 1.1, 0x2a3550, -0.4, 1.15, 0, 'faint', fork);
box(0.12, 2.6, 1.0, C.steelDark, 1.05, 0.1, 0, false, fork);
box(1.1, 0.08, 0.16, C.steel, 1.6, 0.2, -0.3, false, fork); box(1.1, 0.08, 0.16, C.steel, 1.6, 0.2, 0.3, false, fork);
box(1.0, 0.75, 0.9, 0xd8b27a, 1.6, 0.28, 0, 'faint', fork);
[[-0.6, 0.62], [0.6, 0.62], [-0.6, -0.62], [0.6, -0.62]].forEach(function(w){ var c = cyl(0.28, 0.2, 0x111827, w[0], 0.05, w[1], 14, fork); c.rotation.x = Math.PI / 2; c.position.y = 0.28; });
var forkRing = frRing(2.0, 2.15, C.data, 0, 0); var forkRingOp = 0.35;
/* people */
var walker = frPerson(SZ.x - 12, SZ.z - 3, 0xd7ff3a);
var picker = frPerson(SZ.x + 4, SZ.z + 3.8, 0xd7ff3a);
var robotTech = frPerson(SZ.x - 9, SZ.z - 1.8, 0xff8a3d);
var sfLabs = [mkLabel([frStops.sa]), mkLabel([frStops.sa]), mkLabel([frStops.sa]), mkLabel([frStops.sa])];
var sf = { zoneT: 0, forkT: 0, ppeT: 0, walkX: -12, auto: 9 };
FR.hooks.safety = function(k){ if (k === 'zone') sf.zoneT = 5.5; if (k === 'fork') sf.forkT = 4.5; if (k === 'ppe') sf.ppeT = 6; FR.safety(k); };

/* --- machine hall --- */
var MZ = FRZ.machines;
frPad(MZ.x, MZ.z, 30, 18);
var unitBox = box(1.4, 1.8, 0.8, 0x13203a, MZ.x, 0, MZ.z + 1, true);
var unitGlow = cyl(0.9, 0.02, new THREE.MeshBasicMaterial({ color: C.data, transparent: true, opacity: 0.35 }), MZ.x, 0.03, MZ.z + 1, 32);
var MPOS = [[-9, -3.5], [-3, -3.5], [4, -3.5], [-9, 5], [-1, 5.5], [7, 5]];
var mObjs = MPOS.map(function(p, i){
  var g = new THREE.Group(); g.position.set(MZ.x + p[0], 0, MZ.z + p[1]); scene.add(g);
  if (i === 0){ cyl(1.2, 1.4, C.steel, 0, 0, 0, 28, g); cyl(0.9, 0.6, C.steelDark, 0, 1.4, 0, 28, g); }
  else if (i === 1){ box(1.4, 1.6, 1.4, C.steel, 0, 0, 0, 'faint', g); g.spin = cyl(0.4, 0.4, C.steelDark, 0, 1.6, 0, 12, g); }
  else if (i === 2){ box(5, 1.6, 1.8, C.steel, 0, 0, 0, 'faint', g); for (var t = 0; t < 4; t++) box(0.1, 0.3, 1.8, C.steelDark, -1.8 + t * 1.2, 1.6, 0, false, g); }
  else if (i === 3){ box(2.4, 2.6, 2.4, C.steelDark, 0, 0, 0, 'faint', g); box(1.6, 0.9, 1.6, 0xd8b27a, 0, 0.2, 0, 'faint', g); }
  else if (i === 4){ box(2.6, 1.4, 1.4, C.steel, 0, 0, 0, 'faint', g); var fan = cyl(0.55, 0.12, C.steelDark, 0.6, 1.4, 0, 16, g); g.spin = fan; cyl(0.35, 1.2, C.steelDark, -0.7, 1.4, 0, 16, g); }
  else { cyl(0.8, 2.6, C.steel, 0.6, 0, 0, 24, g); box(0.8, 0.6, 0.6, C.steelDark, -0.6, 0, 0, false, g); }
  var ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 40), new THREE.MeshBasicMaterial({ color: C.ok }));
  ring.position.set(0, 3.6, 0); g.add(ring);
  var halo = frRing(1.9, 2.05, C.ok, g.position.x, g.position.z); halo.material.opacity = 0;
  /* data line to the on-site unit */
  var a = new THREE.Vector3(g.position.x, 0.06, g.position.z), b = new THREE.Vector3(MZ.x, 0.06, MZ.z + 1);
  var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), new THREE.LineBasicMaterial({ color: C.data, transparent: true, opacity: 0.35 })); scene.add(line);
  var dot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: C.data })); scene.add(dot);
  var lab = mkLabel([frStops.sb]);
  return { g: g, ring: ring, halo: halo, a: a, b: b, dot: dot, lab: lab, off: i * 0.17 };
});
var unitLab2 = mkLabel([frStops.sb]); setLabel(unitLab2, '', 'On-site AI unit · reads your existing machine data'); unitLab2.pos.set(MZ.x, 2.6, MZ.z + 1);

/* --- control room --- */
var RZ = FRZ.room;
frPad(RZ.x, RZ.z, 26, 16);
box(9, 0.9, 1.4, 0x1b2c50, RZ.x, 0, RZ.z + 1.5, 'faint');
var seated = frPerson(RZ.x - 1.5, RZ.z + 3, 0x2350f5); seated.muff.visible = false;
var seated2 = frPerson(RZ.x + 2, RZ.z + 3, 0x3a4a6a); seated2.muff.visible = false;
var scr = [];
[[-7.5, 0.55], [0, 0], [7.5, -0.55]].forEach(function(p, i){
  var s = frCanvasScreen(6.6, 4.1, 660, 410); s.m.position.set(RZ.x + p[0], 3.4, RZ.z - 3 + Math.abs(p[0]) * 0.12); s.m.rotation.y = p[1]; scene.add(s.m);
  var frame = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 4.4), new THREE.MeshBasicMaterial({ color: C.data, transparent: true, opacity: 0.15 })); frame.position.copy(s.m.position); frame.rotation.y = p[1]; frame.translateZ(-0.02); scene.add(frame);
  s.frame = frame; s.hl = 0; scr.push(s);
});
var roomLab = mkLabel([frStops.sc]);
var askFocus = -1, askT = 0;
var FOCUS = [[0, 'Line 3 camera and taper data, ' + FR.sites[0]], [-1, 'Safety cameras, all 3 sites'], [1, 'Procedures and changeover records'], [-1, 'Line checks, safety, machines and jobs']];
FR.hooks.ask = function(i){ askFocus = i; askT = 6; };
function drawRoom(){
  var S = FR.sites, s1 = FR.M ? FR.M[1].hist[FR.M[1].hist.length - 1] : 88;
  scr.forEach(function(s, i){
    var x = s.x, W = 660, H = 410;
    x.clearRect(0, 0, W, H);
    x.fillStyle = 'rgba(11,20,36,.94)'; x.fillRect(0, 0, W, H);
    x.strokeStyle = s.hl > 0 ? '#8EA6FF' : '#22324E'; x.lineWidth = s.hl > 0 ? 8 : 3; x.strokeRect(4, 4, W - 8, H - 8);
    x.fillStyle = '#8EA6FF'; x.font = '600 26px Inter, sans-serif'; x.fillText(S[i].toUpperCase(), 30, 52);
    x.fillStyle = '#A9B5D0'; x.font = '500 20px Inter, sans-serif'; x.fillText('Live · all lines', W - 170, 52);
    var rows = i === 0 ? [['Line checks', '0.11% flagged', 'ok'], ['Safety', '3 near misses this week', 'warn'], ['Machines', s1 < 80 ? 'Taper 2 warning' : 'All healthy', s1 < 80 ? 'warn' : 'ok'], ['Line 3', 'Running', 'ok']]
      : i === 1 ? [['Line checks', '0.08% flagged', 'ok'], ['Safety', '2 near misses this week', 'warn'], ['Machines', 'All healthy', 'ok'], ['Seafood room', 'Running', 'ok']]
      : [['Line checks', '0.06% flagged', 'ok'], ['Safety', '2 near misses this week', 'warn'], ['Machines', 'All healthy', 'ok'], ['Cold rooms', 'In range', 'ok']];
    rows.forEach(function(r, j){
      var y = 110 + j * 70;
      x.fillStyle = '#13203A'; x.fillRect(30, y - 34, W - 60, 56);
      x.fillStyle = r[2] === 'ok' ? '#3DDC97' : '#FFB547'; x.beginPath(); x.arc(56, y - 6, 9, 0, 7); x.fill();
      x.fillStyle = '#EEF1F6'; x.font = '600 24px Inter, sans-serif'; x.fillText(r[0], 80, y + 2);
      x.fillStyle = '#A9B5D0'; x.font = '500 22px Inter, sans-serif'; x.fillText(r[1], 300, y + 2);
    });
    s.t.needsUpdate = true;
  });
}
drawRoom();
var roomTimer = 0;
var frObjs = scene.children.slice(frFirst), frShown = true;

function frUpdate(dt, time, speed){
  /* the safety floor, machine hall and control room sit away from the line: only draw them while the camera is travelling to or between them */
  var fNow = stopFloat(), frOn = fNow > frStops.sa - 0.98 && fNow < frStops.sc + 0.98;
  if (frOn !== frShown){ frShown = frOn; frObjs.forEach(function(o){ o.visible = frOn; }); }
  /* safety */
  var aSa = act[frStops.sa] || 0;
  if (aSa > 0.01){
    sf.auto -= dt; if (sf.auto <= 0 && activeStop === frStops.sa){ sf.auto = 14; FR.hooks.safety(['fork', 'zone', 'ppe'][Math.floor(Math.random() * 3)]); }
    rArm.rotation.y = sf.zoneT > 0 ? rArm.rotation.y : Math.sin(time * 0.9) * 1.4;
    rFore.rotation.z = sf.zoneT > 0 ? rFore.rotation.z : Math.sin(time * 1.8) * 0.25;
    /* forklift loop along the walkway, faster pass during a near miss */
    /* idle loop stays clear of the robot zone (x < SZ.x - 6) and the racking; moves and turns are eased so it never jumps */
    var tx = sf.forkT > 0 ? SZ.x - 3 + (4.5 - sf.forkT) * 2.2 : SZ.x + 4 + Math.sin(time * 0.35) * 6.5;
    var tzF = sf.forkT > 0 ? SZ.z - 1.3 : SZ.z + 0.4; /* passes beside the walkway, close to the walker but never through them */
    var e = Math.min(1, dt * 3);
    var px = fork.position.x, pz = fork.position.z;
    if (!fork.userData.init){ px = tx; pz = tzF; fork.userData.init = true; }
    var fx = px + (tx - px) * e, fz = pz + (tzF - pz) * e;
    var vx = fx - px, vz = fz - pz;
    if (Math.abs(vx) + Math.abs(vz) > 0.002){
      var want = Math.atan2(-vz, vx), cur = fork.rotation.y, d = Math.atan2(Math.sin(want - cur), Math.cos(want - cur));
      fork.rotation.y = cur + d * Math.min(1, dt * 4);
    }
    fork.position.set(fx, 0, fz);
    forkRing.position.set(fx, 0.04, fz);
    /* walker crosses on the walkway */
    var wx = sf.forkT > 0 ? SZ.x + 2.5 - (4.5 - sf.forkT) * 0.6 : SZ.x - 12 + ((time * 1.2) % 24);
    walker.position.set(wx, 0, SZ.z - 3); walker.rotation.y = sf.forkT > 0 ? -Math.PI / 2 : Math.PI / 2;
    var near = Math.hypot(fx - wx, fz - (SZ.z - 3)) < 3.6 && sf.forkT > 0;
    forkRing.material.color.setHex(near ? C.alert : C.data); forkRing.material.opacity = near ? 0.95 : 0.35;
    /* robot tech steps into the zone */
    var inZone = sf.zoneT > 0 && sf.zoneT < 4.8;
    var tz = sf.zoneT > 0 ? SZ.z - 1.8 + Math.min(1, (5.5 - sf.zoneT) / 0.8) * 2.4 : SZ.z - 1.8;
    robotTech.position.set(SZ.x - 9 + (sf.zoneT > 0 ? 1.2 : 0), 0, tz);
    zoneRing.material.color.setHex(inZone ? C.alert : C.ok); zoneDisc.material.color.setHex(inZone ? C.alert : C.ok); zoneDisc.material.opacity = inZone ? 0.18 + Math.sin(time * 8) * 0.06 : 0.06;
    /* picker hearing protection */
    picker.muff.visible = !(sf.ppeT > 0);
    picker.rotation.y = Math.sin(time * 0.5) * 0.6;
    sf.zoneT = Math.max(0, sf.zoneT - dt); sf.forkT = Math.max(0, sf.forkT - dt); sf.ppeT = Math.max(0, sf.ppeT - dt);
    setLabel(sfLabs[0], near ? 'alert' : 'ok', near ? 'Near miss: forklift and pedestrian' : 'Forklift · 2 m zone clear'); sfLabs[0].pos.set(fx, 3.1, fz);
    setLabel(sfLabs[1], inZone ? 'alert' : 'ok', inZone ? 'Person in robot zone · alert sent' : 'Robot zone clear'); sfLabs[1].pos.set(robot.position.x, 3.4, robot.position.z);
    setLabel(sfLabs[2], sf.ppeT > 0 ? 'warn' : 'ok', sf.ppeT > 0 ? 'No hearing protection' : 'PPE OK'); sfLabs[2].pos.set(picker.position.x, 2.5, picker.position.z);
    setLabel(sfLabs[3], '', 'CCTV you already have'); sfLabs[3].pos.set(SZ.x - 15, 4.9, SZ.z - 8);
  }
  sfLabs.forEach(function(l){ placeLabel(l, aSa); });

  /* machines */
  var aSb = act[frStops.sb] || 0;
  if (aSb > 0.01){
    mObjs.forEach(function(o, i){
      var m = FR.M[i], v = m.hist[m.hist.length - 1];
      var col = v < 70 ? C.alert : v < 80 ? C.warn : C.ok;
      o.ring.material.color.setHex(col); o.ring.rotation.y += dt * 1.5; o.ring.rotation.x = 0.4;
      var sel = FR.sel === i;
      o.halo.material.color.setHex(col); o.halo.material.opacity = sel ? 0.6 + Math.sin(time * 4) * 0.25 : (v < 80 ? 0.5 : 0);
      if (o.g.spin) o.g.spin.rotation.y += dt * (i === 1 && v < 80 ? 9 + Math.sin(time * 30) * 4 : 6);
      if (i === 1) o.g.position.x = MZ.x + MPOS[1][0] + (v < 80 ? Math.sin(time * 40) * 0.03 : 0);
      var k = (time * 0.5 + o.off) % 1; o.dot.position.copy(o.a).lerp(o.b, k); o.dot.position.y = 0.12;
      var show = sel || v < 80;
      setLabel(o.lab, v < 70 ? 'alert' : v < 80 ? 'warn' : 'ok', m.n + ' · ' + v.toFixed(0) + '%');
      o.lab.pos.set(o.g.position.x, 4.3, o.g.position.z);
      placeLabel(o.lab, show ? aSb : 0);
    });
    unitGlow.material.opacity = 0.25 + Math.sin(time * 3) * 0.12;
  } else mObjs.forEach(function(o){ placeLabel(o.lab, 0); });
  placeLabel(unitLab2, aSb);

  /* control room */
  var aSc = act[frStops.sc] || 0;
  if (aSc > 0.01){
    askT = Math.max(0, askT - dt);
    scr.forEach(function(s, i){
      var on = askT > 0 && (FOCUS[askFocus] ? (FOCUS[askFocus][0] === -1 || FOCUS[askFocus][0] === i) : false);
      s.hl = on ? 1 : 0; s.frame.material.opacity = on ? 0.35 + Math.sin(time * 6) * 0.15 : 0.15;
    });
    roomTimer -= dt; if (roomTimer <= 0){ roomTimer = 0.5; drawRoom(); }
    if (askT > 0 && FOCUS[askFocus]){ setLabel(roomLab, 'ok', 'Answer drawn from: ' + FOCUS[askFocus][1]); }
    else setLabel(roomLab, '', 'One view of every line and site');
    roomLab.pos.set(RZ.x, 6.3, RZ.z - 3);
  }
  placeLabel(roomLab, aSc);
}


/* ---------- work standards: people at work, checked to standard (stop 0) ---------- */
var wsFirst = scene.children.length;
var WS = new THREE.Vector3(0, 0, -34), WT = {"door_ok": "Hands washed · gloves, apron and hairnet on", "door_bad": "Apron missing · team leader prompted", "table_ok": "Packing to spec · step 4 of 5 done", "table_bad": "Carton under weight · re-check prompted", "chill_ok": "Product out of the chiller · %d min", "chill_bad": "Out of the chiller %d min · prompt sent", "pallet_ok": "Pallet wrapped and labelled", "pallet_bad": "Pallet not wrapped · fix before loading", "cctv": "CCTV you already have", "area": "Seafood room · report by area, not by person"};
frPad(WS.x, WS.z, 34, 18);
/* back wall with the room door, hand-wash station and the chiller */
box(34, 3.2, 0.3, 0x15233f, WS.x, 0, WS.z - 8.8, 'faint');
box(2.6, 2.6, 0.32, 0x0c1424, WS.x + 3.5, 0, WS.z - 8.7);
box(1.6, 1.0, 0.7, C.steel, WS.x + 0.6, 0, WS.z - 8.2, 'faint'); box(1.5, 0.12, 0.6, 0x9fc2ff, WS.x + 0.6, 1.0, WS.z - 8.2);
var chiller = box(5, 3.0, 2.4, 0xcfd8e6, WS.x + 10, 0, WS.z - 7.4, 'faint');
var chillDoor = box(2.2, 2.5, 0.08, 0x8fb4e8, WS.x + 10, 0, WS.z - 6.15);
/* two stainless packing tables with staff either side */
var crates = [];
[[-3, -2.2], [-3, 2.4]].forEach(function(t){
  box(9, 0.9, 1.6, C.steel, WS.x + t[0], 0, WS.z + t[1], 'faint');
  for (var i = 0; i < 4; i++){ box(0.9, 0.18, 0.6, 0xe8846b, WS.x + t[0] - 3.3 + i * 2.2, 0.9, WS.z + t[1]); box(0.8, 0.35, 0.55, 0xf4f6fa, WS.x + t[0] - 2.4 + i * 2.2, 0.9, WS.z + t[1], 'faint'); }
});
function wsWorker(x, z, ry){ var p = frPerson(x, z, 0xf4f6fa); p.muff.visible = false; p.rotation.y = ry;
  var net = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam(0xe6ecf5)); net.position.y = 1.8; p.add(net);
  box(0.5, 0.6, 0.05, 0x2350f5, 0, 0.95, 0.31, false, p); return p; }
var staff = [];
[-6.5, -3, 0.5].forEach(function(x){ staff.push(wsWorker(WS.x + x, WS.z - 3.4, 0)); staff.push(wsWorker(WS.x + x + 0.6, WS.z + 3.6, Math.PI)); });
var entrant = wsWorker(WS.x + 5.5, WS.z - 7.2, 0);
var apron = entrant.children[entrant.children.length - 1];
/* crate left out of the chiller beside the pack-off table */
var crate = box(1.0, 0.6, 0.8, 0xe8846b, WS.x + 6, 0, WS.z - 3.5, 'faint');
var crateRing = frRing(0.9, 1.02, C.ok, WS.x + 6, WS.z - 3.5);
/* dock: pallet, wrap and a pallet jack */
var pal = new THREE.Group(); pal.position.set(WS.x + 8, 0, WS.z + 4.5); scene.add(pal);
box(1.4, 0.15, 1.2, 0xc8a06a, 0, 0, 0, false, pal);
for (var py = 0; py < 3; py++) for (var px = 0; px < 2; px++) box(0.62, 0.42, 1.1, 0xf4f6fa, -0.33 + px * 0.66, 0.15 + py * 0.44, 0, 'faint', pal);
var wrap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.45, 1.3), new THREE.MeshBasicMaterial({ color: 0x9fc2ff, transparent: true, opacity: 0.22, depthWrite: false })); wrap.position.y = 0.85; pal.add(wrap);
var palRing = frRing(1.3, 1.42, C.ok, WS.x + 8, WS.z + 4.5);
var docker = frPerson(WS.x + 10, WS.z + 6, 0xd7ff3a); docker.rotation.y = -2.4;
/* CCTV already on the walls, with view cones */
[[WS.x - 9, WS.z - 8.4], [WS.x + 6.5, WS.z - 8.4], [WS.x + 13, WS.z + 6]].forEach(function(p){
  box(0.12, 3.6, 0.12, C.steelDark, p[0], 0, p[1]); box(0.5, 0.3, 0.3, C.steel, p[0], 3.5, p[1], 'faint');
  var cone = new THREE.Mesh(new THREE.ConeGeometry(4, 8, 24, 1, true), new THREE.MeshBasicMaterial({ color: C.data, transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false }));
  cone.position.set(p[0] + (WS.x - p[0]) * 0.3, 2.2, p[1] + (WS.z - p[1]) * 0.3); cone.lookAt(WS.x, 0, WS.z); cone.rotateX(Math.PI / 2); scene.add(cone);
});
var wsObjs = scene.children.slice(wsFirst), wsShown = true;
var wsL = { door: mkLabel([0]), table: mkLabel([0]), chill: mkLabel([0]), pallet: mkLabel([0]), cctv: mkLabel([0]), area: mkLabel([0]) };
var ws = { t: 0, chill: 6, cycle: 0 };
function wsUpdate(dt, time){
  var on = stopFloat() < 0.98;
  if (on !== wsShown){ wsShown = on; wsObjs.forEach(function(o){ o.visible = on; }); }
  var a = act[0] || 0;
  if (a > 0.01){
    ws.t += dt; var ph = ws.t % 24;
    /* entrant: walks to the sink, washes, then through the door; every second loop the apron is missing */
    var miss = Math.floor(ws.t / 24) % 2 === 1;
    apron.visible = !miss;
    var ex = ph < 3 ? 5.5 - ph * 1.63 : ph < 6 ? 0.6 : ph < 9 ? 0.6 + (ph - 6) * 0.97 : 3.5;
    var ez = ph < 9 ? -7.2 : -7.2 - Math.min(1, (ph - 9) / 2) * 1.2;
    entrant.position.set(WS.x + ex, 0, WS.z + ez); entrant.visible = ph < 11.5;
    var doorBad = miss && ph > 8 && ph < 14;
    setLabel(wsL.door, doorBad ? 'warn' : 'ok', doorBad ? WT.door_bad : WT.door_ok); wsL.door.pos.set(WS.x + 2, 3.6, WS.z - 7.6);
    /* packers: small working motion; one carton flagged under weight now and then */
    staff.forEach(function(p, i){ p.children[2].rotation.z = Math.sin(time * 2.2 + i) * 0.08; });
    var tBad = ph > 15 && ph < 20;
    setLabel(wsL.table, tBad ? 'warn' : 'ok', tBad ? WT.table_bad : WT.table_ok); wsL.table.pos.set(WS.x + 0.5, 2.7, WS.z - 2.2);
    /* product out of the chiller: minutes count up, prompt at 20, then a packer returns it */
    var mins = Math.floor(6 + (ph / 24) * 22);
    var cBad = mins >= 20 && ph < 22;
    crate.visible = ph < 22;
    crateRing.material.color.setHex(cBad ? C.alert : C.ok); crateRing.material.opacity = crate.visible ? (cBad ? 0.6 + Math.sin(time * 6) * 0.3 : 0.6) : 0;
    setLabel(wsL.chill, cBad ? 'alert' : 'ok', (cBad ? WT.chill_bad : WT.chill_ok).replace('%d', mins)); wsL.chill.pos.set(WS.x + 6, 2.2, WS.z - 3.5);
    /* pallet: wrapped most of the time, flagged when staged without wrap */
    var pBad = ph > 4 && ph < 10;
    wrap.visible = !pBad;
    palRing.material.color.setHex(pBad ? C.warn : C.ok);
    setLabel(wsL.pallet, pBad ? 'warn' : 'ok', pBad ? WT.pallet_bad : WT.pallet_ok); wsL.pallet.pos.set(WS.x + 8, 2.6, WS.z + 4.5);
    setLabel(wsL.cctv, '', WT.cctv); wsL.cctv.pos.set(WS.x + 6.5, 4.4, WS.z - 8.4);
    setLabel(wsL.area, 'station', WT.area); wsL.area.pos.set(WS.x + 1.5, 2.9, WS.z + 2.4);
  }
  for (var k in wsL) placeLabel(wsL[k], a);
}

function frame(){
  var dt = Math.min(clock.getDelta(), 0.05);
  if (document.hidden){ requestAnimationFrame(frame); return; }
  var speed = reduced ? 0.35 : 1;
  time += dt * speed;
  var f = stopFloat();
  for (var i = 0; i < shots.length; i++) act[i] = clamp(1 - Math.abs(f - i) * 1.6, 0, 1);

  var i0 = Math.floor(f), i1 = Math.min(i0 + 1, shots.length - 1), k = f - i0;
  wantPos.copy(shots[i0].p).lerp(shots[i1].p, k);
  wantTgt.copy(shots[i0].t).lerp(shots[i1].t, k);
  if (i0 === 0 && k < 0.5 && !reduced){ wantPos.x += Math.sin(time * 0.15) * 2.5; wantPos.z += Math.cos(time * 0.15) * 1.5; }
  var damp = reduced ? 1 : 1 - Math.pow(0.0015, dt);
  camPos.lerp(wantPos, damp); camTgt.lerp(wantTgt, damp);
  camera.position.copy(camPos); camera.lookAt(camTgt);

  var active = Math.round(f);
  if (active !== lastActive){ activeStop = active; setActive(active); reroll(active); lastActive = active; }

  /* machines */
      reel1.rotation.y += dt * speed * 2; reel2.rotation.y += dt * speed * 3;
  stripes.forEach(function(s){ s.position.x += SPEED * speed * dt; if (s.position.x > X_PACK) s.position.x -= (X_PACK - X_START + 0.8); });
  unitLeds.forEach(function(l, j){ l.material.opacity = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 7 + j * 1.9)); });
  coldGlow.material.opacity = 0.1 + 0.05 * Math.sin(time * 1.5);
  stirrers.forEach(function(st, j){ st.position.x = Math.sin(time * 0.5 + j * 1.3) * 0.5; });

  /* bottles + objects */
  var codeHit = false, trigHit = false, nextD = Infinity;
  bottles.forEach(function(b){
    moveItem(b, dt, speed);
    if (!b.out){
      b.cap.visible = b.x > X_CAP && b.defect !== 'lidMissing';
      b.label.visible = b.x > X_LABEL && b.defect !== 'labelMissing';
      b.code.visible = b.x > X_CODE && b.defect !== 'codeMissing' && b.label.visible;
      if (Math.abs(b.x - X_CODE) < 0.12) codeHit = true;
      if (b.x > X_TRIG && b.x < X_CAM) trigHit = true;
      if (b.x < X_CAM) nextD = Math.min(nextD, X_CAM - b.x);
      if (b.x > X_PACK){ packed++; if (packed % 12 === 0 && palletState === 'fill' && palletCount < 12) spawnCase(); resetBottle(b); }
    } else if (b.out === 'done'){ resetBottle(b); }
  });
  objects.forEach(function(o){
    if (!o.live) return;
    moveItem(o, dt, speed);
    if (o.out === 'done' || (!o.out && o.x > X_PACK)){ o.live = false; o.g.visible = false; }
  });
  objTimer -= dt * speed;
  if (objTimer <= 0){ objTimer = activeStop === 4 ? 7 : 26; launchObject(objects[0].live ? 1 : 0, 2); }

  /* station effects */
  codeFlash.material.opacity = codeHit ? 0.9 : Math.max(0, codeFlash.material.opacity - dt * 4);
  laserMat.opacity = trigHit ? 0.95 : 0.3;
  captureFlash = Math.max(0, captureFlash - dt * 3);
  ringMat.opacity = 0.3 + captureFlash * 0.7; camLight.intensity = 0.3 + captureFlash * 2.2; beamMat.opacity = 0.06 + captureFlash * 0.18;
  towerRed = Math.max(0, towerRed - dt * speed);
  lampMats[0].opacity = towerRed > 0 ? 0.2 : 0.95;
  lampMats[2].opacity = towerRed > 0 ? (0.6 + 0.4 * Math.sin(time * 14)) : 0.2;
  lampMats[1].opacity = phase === 1 && towerRed > 0 ? 0.8 : 0.2;
  puff.material.opacity = Math.max(0, puff.material.opacity - dt * 2.5);
  if (towerRed <= 0 && lastFailTxt){ lastFailTxt = ''; drawScreen(); }
  scrTimer -= dt; if (scrTimer <= 0){ scrTimer = 1; drawScreen(); }

  /* step tracker */
  if (activeStop === 3){
    var stepOn = nextD < 0.55 ? 1 : (towerRed > 1.6 || captureFlash > 0.35) ? 2 : 3;
    stepEls.forEach(function(el, j){ el.classList.toggle('on', j === stepOn); el.classList.toggle('fail', j === 3 && towerRed > 0); });
  }

  /* cases + pallet */
  cases.forEach(function(c){
    if (c.placed) return;
    c.t += dt * speed;
    if (c.t < 2.2){ c.m.position.x = X_PACK + 2.0 + c.t / 2.2 * 2.6; }
    else {
      var s = slotPos(c.slot), kk = Math.min((c.t - 2.2) / 0.7, 1);
      tmp.set(PALLET_X + s.x, s.y, s.z);
      c.m.position.lerp(tmp, kk);
      if (kk >= 1){ palletGroup.attach(c.m); c.placed = true; }
    }
  });
  if (palletState === 'fill' && palletCount >= 12 && cases.every(function(c){ return c.placed; })){ palletState = 'load'; palletT = 0; }
  if (palletState === 'load'){
    palletT += dt * speed;
    palletGroup.position.x = PALLET_X + smooth(Math.min(palletT / 3, 1)) * 6.5;
    if (palletT > 3.6){
      cases.forEach(function(c){ palletGroup.remove(c.m); });
      cases = []; palletCount = 0; palletGroup.position.x = PALLET_X; palletState = 'fill';
    }
  }

  /* operators */
  opHold.rotation.y = Math.sin(time * 0.6) * 0.3;
  opDoor.position.x = -16.6 + Math.sin(time * 0.4) * 0.3;

  /* labels */
  var heroIntro = sections[0].querySelector('.intro');
  blockers = [ (activeStop === 0 ? heroIntro : panels[activeStop]).getBoundingClientRect() ];
  if (!camEl.classList.contains('off')) blockers.push(camEl.getBoundingClientRect());
  scrimEl.style.opacity = (0.35 + 0.65 * act[0]).toFixed(2);
  stationLabels.forEach(function(l){ placeLabel(l, act[0]); });
  var dA = labelAct(det);
  if (lastFlagged && lastFlagged.g.visible && lastFlagged.out !== 'done' && towerRed > -1 && (lastFlagged.kind === 'object' ? lastFlagged.live : true) && lastFlagged.checked && lastFlagged.defect){
    det.pos.copy(lastFlagged.g.position).setY(lastFlagged.g.position.y + (lastFlagged.kind === 'object' ? 0.7 : 1.0));
    setLabel(det, 'alert', REASONS[lastFlagged.defect][0]);
    if (lastFlagged.out === 'done' || !lastFlagged.g.visible) lastFlagged = null;
  } else {
    det.pos.set(X_CAM, BELT_Y + 2.1, 0);
    setLabel(det, 'ok', 'Carton, label and date OK');
  }
  placeLabel(det, dA);
  setLabel(phaseLab, phase === 2 ? 'ok' : 'warn', phase === 2 ? 'Phase 2: air jet rejects flagged cartons' : 'Phase 1: staff remove flagged cartons');
  placeLabel(phaseLab, labelAct(phaseLab));
  [unitLab, scrLab, trialLab, trialLab2].forEach(function(l){ placeLabel(l, labelAct(l)); });
  
  frUpdate(dt, time, speed);
  wsUpdate(dt, time);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener('load', measure);
})();
