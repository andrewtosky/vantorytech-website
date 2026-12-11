"""Full-range sections for line demo pages (Andrew, 7 Dec 2026): show more of the range than the
line checks: safety on the floor, machine health and a plant assistant, all in one system.
Each has its own interactive 3D scene away from the packing line (Andrew: "not still within the line checks").
Used by build.py when a company JSON has "fullRange": true (apply after whole_op).
Optional JSON fields: "frSites" (three site names), "frDowntime" (example $ per hour of downtime),
"frReplace" (list of [old, new] pairs applied to the built page, to swap the default can-line
machines, assistant questions and answers for the prospect's own line, e.g. carton lines).
"""
import re, json

CSS = '''
.feed{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;min-height:132px}
.feed li{display:grid;grid-template-columns:44px 1fr auto;gap:8px;align-items:center;font-size:12.5px;background:var(--midnight-2);border:1px solid var(--line);border-radius:9px;padding:7px 9px;animation:feedin .35s ease}
.feed li time{font:500 11px/1 var(--mono);color:var(--muted)}
.feed li b{font-weight:600;color:var(--text)}
.feed li small{display:block;color:var(--muted);font-size:11.5px}
.tag{font:600 10.5px/1 var(--mono);padding:4px 6px;border-radius:5px;white-space:nowrap}
.tag.ok{background:rgba(61,220,151,.16);color:var(--ok)} .tag.warn{background:rgba(255,181,71,.16);color:var(--warn)} .tag.bad{background:rgba(255,90,78,.18);color:#ff8b82}
@keyframes feedin{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
.try{display:flex;flex-direction:column;gap:6px}
.try-h{margin:0;font:600 11.5px/1 var(--font);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.try-b{display:flex;flex-wrap:wrap;gap:6px}
.try-b button,.asks button{all:unset;cursor:pointer;font:500 12.5px/1.2 var(--font);color:var(--text);border:1px solid rgba(142,166,255,.45);background:rgba(35,80,245,.16);border-radius:999px;padding:8px 12px;transition:background .2s,border-color .2s}
.try-b button:hover,.try-b button:focus-visible,.asks button:hover,.asks button:focus-visible{background:rgba(35,80,245,.35);border-color:var(--cobalt-soft)}
.try-b button[disabled],.asks button[disabled]{opacity:.45;cursor:default}
.mh{display:flex;flex-direction:column;gap:4px}
.mh button{all:unset;cursor:pointer;display:grid;grid-template-columns:1fr 84px 44px;gap:10px;align-items:center;font-size:12.5px;padding:5px 8px;border-radius:8px;border:1px solid transparent}
.mh button:hover,.mh button:focus-visible{background:var(--midnight-2)}
.mh button[aria-pressed="true"]{background:var(--midnight-2);border-color:rgba(142,166,255,.45)}
.mh small{display:block;color:var(--muted);font-size:11px}
.mh .track{display:block;height:8px;border-radius:4px;background:#0E1A30;overflow:hidden}
.mh .fill{display:block;height:100%;border-radius:4px;background:var(--ok);transition:width .5s,background .4s}
.mh .fill.warn{background:var(--warn)} .mh .fill.bad{background:var(--alert)} .mh .v{font:500 12px/1 var(--mono);text-align:right}
.spark{display:block;width:100%;height:74px;background:var(--midnight-2);border:1px solid var(--line);border-radius:10px}
.chat{display:flex;flex-direction:column;gap:8px;background:var(--midnight-2);border:1px solid var(--line);border-radius:12px;padding:10px;min-height:170px;max-height:260px;overflow:auto}
.chat p{margin:0;font-size:13px;line-height:1.5;padding:8px 10px;border-radius:10px;max-width:92%}
.chat .q{align-self:flex-end;background:var(--cobalt);color:#fff}
.chat .a{align-self:flex-start;background:#0E1A30;border:1px solid var(--line)}
.chat .a.typing::after{content:"\\258D";animation:blink 1s steps(1) infinite;color:var(--cobalt-soft)}
.chat .src{display:block;margin-top:6px;font:500 11px/1.4 var(--mono);color:var(--cobalt-soft)}
@keyframes blink{50%{opacity:0}}
.asks{display:flex;flex-wrap:wrap;gap:6px}
'''


def sections(C, s0):
    sites = C.get('frSites') or ['Site 1', 'Site 2', 'Site 3']
    dt = int(C.get('frDowntime', 20000))
    yearly = dt * 2 * 12
    return '''
  <section class="stop" data-stop="%(a)d" id="safety" aria-labelledby="h-safety">
    <div class="panel">
      <p class="eyebrow"><span class="dot"></span>Safety on the floor</p>
      <h2 id="h-safety">People and forklifts, watched on every shift</h2>
      <p class="lede">The same system reads the CCTV cameras you already have. It spots missing PPE, people inside robot zones and forklift near misses, and alerts the area lead straight away. Nobody is identified by face, and footage stays on site.</p>
      <div class="try">
        <p class="try-h">Try it on the floor</p>
        <div class="try-b">
          <button type="button" data-sf="zone">Walk into the robot zone</button>
          <button type="button" data-sf="fork">Forklift near miss</button>
          <button type="button" data-sf="ppe">Take off hearing protection</button>
        </div>
      </div>
      <ul class="feed" id="sf-feed" aria-live="polite"></ul>
      <div class="save">
        <p class="save-h">Result elsewhere <em>Partner site overseas</em></p>
        <p class="big"><span>40+</span><span class="per">uses found for safety cameras</span></p>
        <p class="calc">After seeing the system running in a working factory, a large consumer health plant overseas identified more than 40 places to use its safety cameras. Vehicles were involved in 42%% of Australian worker deaths in 2024 (<a href="https://data.safeworkaustralia.gov.au/">Safe Work Australia</a>).</p>
      </div>
    </div>
  </section>

  <section class="stop" data-stop="%(b)d" id="machine-health" aria-labelledby="h-mh">
    <div class="panel">
      <p class="eyebrow"><span class="dot"></span>Machine health</p>
      <h2 id="h-mh">A warning before the line stops</h2>
      <p class="lede">It reads the data your machines and controllers already produce, such as vibration, temperature and motor current. When a machine starts to drift, maintenance gets a warning and a likely cause. Pick a machine, or fast-forward three weeks.</p>
      <div class="mh" id="mh" role="group" aria-label="Machines"></div>
      <canvas class="spark" id="mh-spark" width="760" height="148" role="img" aria-label="Health trend for the selected machine"></canvas>
      <div class="try-b"><button type="button" id="mh-ff">Fast-forward three weeks</button></div>
      <p class="alertrow" id="mh-alert" hidden></p>
      <div class="save">
        <p class="save-h">Where it saves money <em>Example</em></p>
        <p class="big"><span class="num" data-to="%(yearly)d">$%(yearly_f)s</span><span class="per">downtime avoided a year</span></p>
        <p class="calc">2 hours of unplanned stops avoided a month &times; 12 months &times; $%(dt_f)s per hour of lost output. Use your own figures below.</p>
      </div>
    </div>
  </section>

  <section class="stop" data-stop="%(c)d" id="assistant" aria-labelledby="h-ai">
    <div class="panel">
      <p class="eyebrow"><span class="dot"></span>Plant assistant</p>
      <h2 id="h-ai">Ask the plant, in plain English</h2>
      <p class="lede">Supervisors type a question and get an answer drawn from shift reports, procedures, maintenance logs and the camera and safety data across %(s1)s, %(s2)s and %(s3)s. Try a question and watch where the answer comes from.</p>
      <div class="chat" id="chat" aria-live="polite"><p class="a">I can see the line checks, safety alerts and machine data for every line and site. What do you need?</p></div>
      <div class="asks" id="asks">
        <button type="button" data-q="0">What stopped Line 3 last night?</button>
        <button type="button" data-q="1">Near misses across all sites this week?</button>
        <button type="button" data-q="2">Changeover steps for the can filler</button>
        <button type="button" data-q="3">Draft tonight's shift handover</button>
      </div>
      <p class="fine">Example questions and answers. It only answers from your own records, and staff see what their role allows. We'll take you through how data is handled during scoping.</p>
    </div>
  </section>
''' % dict(a=s0, b=s0 + 1, c=s0 + 2, s1=sites[0], s2=sites[1], s3=sites[2],
           dt_f='{:,}'.format(dt), yearly=yearly, yearly_f='{:,}'.format(yearly))


PANEL_JS = r'''
/* ---------- full range: panels (work without WebGL too) ---------- */
var FR = { sites: __SITES__, hooks: {} };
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
    { n: 'Can filler 1', s: S[0], h: 95, why: '' },
    { n: 'Seamer 2', s: S[0], h: 88, why: 'vibration up 18% over 3 days. Check the seaming rolls at the next planned stop.' },
    { n: 'Tunnel pasteuriser', s: S[0], h: 91, why: '' },
    { n: 'Palletiser', s: S[1], h: 89, why: '' },
    { n: 'Refrigeration compressor', s: S[2], h: 93, why: '' },
    { n: 'Brewhouse CIP pump', s: S[1], h: 90, why: '' }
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
  setInterval(function(){ if (!document.hidden && activeStop === __SB__) FR.tickM(); }, 900);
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
    ['Line 3 stopped twice between 1:10 and 2:05am, 34 minutes in total. Both stops were at the seamer: the line camera flagged 11 ends not seated in the 20 minutes before the first stop. Maintenance logged a worn seaming roll at 2:20am. The same pattern showed up on 14 November.', 'Line 3 camera, seamer data, maintenance log', 0],
    ['7 near misses this week across 3 sites, down from 12 last week. 4 were forklift and pedestrian at dispatch, mostly in the 5 to 7am shift change. ' + S[0] + ' had 3. I can send each area lead their clips and a summary.', 'Safety cameras at all 3 sites', 1],
    ['Here are the 9 changeover steps from the can filler procedure (revision 4). Steps 4 and 8 need a supervisor sign-off. The last changeover on Line 2 took 42 minutes against a 30-minute target, mostly at step 6 (valve clean).', 'Procedures, Line 2 changeover records', 2],
    ['Night shift handover, Lines 1 to 4: 1.94 million cans checked, 0.11% flagged, mostly crooked labels on Line 2 (labeller adjusted at 11:40pm). One near miss at dispatch, reviewed. Seamer 2 on watch for vibration. Open job: replace the seaming roll at the 6am stop.', 'Line checks, safety alerts, machine health, job list', 3]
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
'''

SCENE_JS = r'''
/* ---------- full range: 3D scenes away from the line ---------- */
var frFirst = scene.children.length;
var FRZ = { safety: new THREE.Vector3(0, 0, 26), machines: new THREE.Vector3(-34, 0, 26), room: new THREE.Vector3(34, 0, 26) };
var frStops = { sa: __SA__, sb: __SB__, sc: __SC__ };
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
var FOCUS = [[0, 'Line 3 camera and seamer data, ' + FR.sites[0]], [-1, 'Safety cameras, all 3 sites'], [1, 'Procedures and changeover records'], [-1, 'Line checks, safety, machines and jobs']];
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
    var rows = i === 0 ? [['Line checks', '0.11% flagged', 'ok'], ['Safety', '3 near misses this week', 'warn'], ['Machines', s1 < 80 ? 'Seamer 2 warning' : 'All healthy', s1 < 80 ? 'warn' : 'ok'], ['Line 3', 'Running', 'ok']]
      : i === 1 ? [['Line checks', '0.08% flagged', 'ok'], ['Safety', '2 near misses this week', 'warn'], ['Machines', 'All healthy', 'ok'], ['Brewhouse', 'CIP running', 'ok']]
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
'''


def apply(s, C):
    S = C.get('wholeSites', 'plants')
    sites = C.get('frSites') or ['Site 1', 'Site 2', 'Site 3']
    unit = 'can' if C.get('shape') == 'can' else C.get('vocab', {}).get('unit', 'pack')
    s = re.sub(r'<ul class="facts">.*?</ul>', '''<ul class="facts">
        <li><b>One system</b><span>checks, safety, machine health and an assistant</span></li>
        <li><b>Connects</b><span>to the cameras, machines and automation you already have</span></li>
        <li><b>On site</b><span>the AI runs beside your lines and footage stays on site</span></li>
      </ul>''', s, count=1, flags=re.S)
    m = re.search(r'<section class="stop" data-stop="(\d+)" id="trial"', s)
    t = int(m.group(1)); assert t == 6, t
    s = s.replace('data-stop="%d" id="trial"' % t, 'data-stop="%d" id="trial"' % (t + 3))
    s = re.sub(r'(<section class="stop final" data-stop=")(\d+)(")', lambda mm: mm.group(1) + str(int(mm.group(2)) + 3) + mm.group(3), s, count=1)
    i = s.index('  <section class="stop" data-stop="%d" id="trial"' % (t + 3))
    s = s[:i] + sections(C, t).lstrip('\n') + '\n' + s[i:]
    s = s.replace('<li><button type="button" data-go="7"><span>Your estimate</span></button></li>', '<li><button type="button" data-go="10"><span>Your estimate</span></button></li>')
    s = s.replace('<li><button type="button" data-go="6"><span>How a trial runs</span></button></li>',
                  '<li><button type="button" data-go="6"><span>Safety</span></button></li>\n  <li><button type="button" data-go="7"><span>Machine health</span></button></li>\n  <li><button type="button" data-go="8"><span>Plant assistant</span></button></li>\n  <li><button type="button" data-go="9"><span>How a trial runs</span></button></li>')
    assert 'data-go="10"' in s and 'data-go="9"' in s
    old = '  { p: [9.5, 6.8, 9.5], t: [1.4, 1.0, 0] },'
    assert old in s
    s = s.replace(old, '  { p: [5, 17, 47], t: [-3, 0, 25] },\n  { p: [-29, 15, 47], t: [-38, 1, 25] },\n  { p: [38.5, 9, 50], t: [32, 3, 23] },\n' + old, 1)
    s = s.replace("var trialLab = mkLabel([6]);", "var trialLab = mkLabel([9]);").replace("var trialLab2 = mkLabel([6]);", "var trialLab2 = mkLabel([9]);")
    s = s.replace("'Phase 1: no connection to your machines'", "'Phase 1: alerts only, nothing stops the line'")
    assert 'mkLabel([9])' in s
    s = s.replace('map where checks are needed across your %s.' % S, 'map where checks, safety cameras and machine data fit across your %s.' % S)
    s = s.replace('<p class="callout">Our equipment never stops your lines. Every camera across your lines and %s reports into one system' % S,
                  '<p class="callout">Our equipment never stops your lines. Every line check, safety alert and machine warning across your %s reports into one system' % S)
    s = re.sub(r'<h2 id="h-roi">[^<]*</h2>', '<h2 id="h-roi">What one system could be worth to %s</h2>' % C['company'], s, count=1)
    g = lambda i: '<span class="guess" data-g="%s">GUESS</span>' % i
    dt = int(C.get('frDowntime', 20000))
    extra = ('''        <div class="field"><label for="c-dthours">Hours of unplanned stops a month, all lines %s</label><input id="c-dthours" type="number" min="0" step="1" value="10" inputmode="numeric"></div>
        <div class="field"><label for="c-dtcost">Cost of one hour of lost output ($) %s</label><input id="c-dtcost" type="number" min="0" step="1000" value="%d" inputmode="numeric"></div>
        <div class="field"><label for="c-inj">Lost-time injuries a year, all sites %s</label><input id="c-inj" type="number" min="0" step="1" value="6" inputmode="numeric"></div>
        <div class="field"><label for="c-injcost">Cost of one lost-time injury ($) %s</label><input id="c-injcost" type="number" min="0" step="1000" value="40000" inputmode="numeric"></div>
      </form>''' % (g('c-dthours'), g('c-dtcost'), dt, g('c-inj'), g('c-injcost')))
    s = s.replace('inputmode="numeric"></div>\n      </form>', 'inputmode="numeric"></div>\n' + extra, 1)
    units = C.get('vocab', {}).get('units', unit + 's') if C.get('shape') != 'can' else 'cans'
    s = s.replace("      ['Faulty %s', packs * esc * val('c-escape')]\n    ];" % units,
                  "      ['Faulty %s', packs * esc * val('c-escape')],\n      ['Machine downtime', val('c-dthours') * 12 * val('c-dtcost') * dtk],\n      ['Safety incidents', val('c-inj') * val('c-injcost') * sk]\n    ];" % units)
    s = s.replace('function calc(qc, esc, rec, pen){', 'function calc(qc, esc, rec, pen, dtk, sk){')
    s = s.replace('var lo = calc(0.4, 0.0002, 0.5, 0.6), hi = calc(0.6, 0.0004, 1, 0.8);', 'var lo = calc(0.4, 0.0002, 0.5, 0.6, 0.15, 0.2), hi = calc(0.6, 0.0004, 1, 0.8, 0.3, 0.4);')
    s = s.replace("['c-packs','c-days','c-hours','c-rate','c-recall','c-recalls','c-penalty','c-escape'].forEach",
                  "['c-packs','c-days','c-hours','c-rate','c-recall','c-recalls','c-penalty','c-escape','c-dthours','c-dtcost','c-inj','c-injcost'].forEach")
    assert "val('c-dthours')" in s and 'dtk, sk' in s and "'c-injcost']" in s
    s = s.replace('a year, depending on how many faults reach customers today and how often recalls happen',
                  'a year, depending on faults reaching customers, recall risk, unplanned stops and injuries today')
    s = s.replace('with a trial plan for your line, including where the camera goes, dates and indicative costs.',
                  'with a plan across your lines and %s, including where to start, dates and indicative costs.' % S)
    s = s.replace('<label><input type="checkbox" name="t-check" value="Foreign objects">Foreign objects</label>',
                  '<label><input type="checkbox" name="t-check" value="Foreign objects">Foreign objects</label>\n              <label><input type="checkbox" name="t-check" value="Safety on the floor" checked>Safety on the floor</label>\n              <label><input type="checkbox" name="t-check" value="Machine health" checked>Machine health</label>\n              <label><input type="checkbox" name="t-check" value="Plant assistant" checked>Plant assistant</label>')
    s = s.replace('What would you like checked?', 'What would you like to look at?')
    s = s.replace('<a href="https://afgc.org.au/wp-content/uploads/2024/10/AFGC-Victual-Food-Recall-Survey-Report.pdf">AFGC Product Recall Survey Report</a>.</p>',
                  '<a href="https://afgc.org.au/wp-content/uploads/2024/10/AFGC-Victual-Food-Recall-Survey-Report.pdf">AFGC Product Recall Survey Report</a>; <a href="https://data.safeworkaustralia.gov.au/">Safe Work Australia</a>. The safety floor, machine readings, site dashboards and assistant answers are examples, not your data. Safe Work Australia puts the median serious injury claim at $17,500 before lost output.</p>', 1)
    s = s.replace('@media (max-width:760px){\n  .rail{display:none}', CSS + '@media (max-width:760px){\n  .rail{display:none}', 1)
    ids = dict(__SITES__=json.dumps(sites), __SA__=str(t), __SB__=str(t + 1), __SC__=str(t + 2))
    pj, sj = PANEL_JS, SCENE_JS
    for k, v in ids.items():
        pj = pj.replace(k, v); sj = sj.replace(k, v)
    s = s.replace('/* ---------- 3D scene ---------- */', pj + '\n/* ---------- 3D scene ---------- */', 1)
    assert 'function frame(){' in s
    s = s.replace('function frame(){', sj + '\nfunction frame(){', 1)
    old = '  renderer.render(scene, camera);\n  requestAnimationFrame(frame);'
    assert old in s
    s = s.replace(old, '  frUpdate(dt, time, speed);\n' + old, 1)
    for a, b in C.get('frReplace', []):
        assert a in s, 'frReplace text not found: ' + a[:60]
        s = s.replace(a, b)
    assert 'id="assistant"' in s and 'sf-feed' in s and '.chat{' in s
    return s
