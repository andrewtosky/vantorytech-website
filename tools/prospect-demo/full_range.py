"""Full-range sections for line demo pages (Andrew, 7 Dec 2026): show more of the range than the
line checks: safety on the floor, machine health and a plant assistant, all in one system.
Used by build.py when a company JSON has "fullRange": true (apply after whole_op).
Optional JSON fields: "frSites" (list of site names for the dashboards), "frDowntime" (example $ per hour of downtime).
"""
import re

CSS = '''
.feed{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;min-height:132px}
.feed li{display:grid;grid-template-columns:52px 1fr auto;gap:8px;align-items:center;font-size:12.5px;background:var(--midnight-2);border:1px solid var(--line);border-radius:9px;padding:7px 9px;animation:feedin .35s ease}
.feed li time{font:500 11px/1 var(--mono);color:var(--muted)}
.feed li b{font-weight:600;color:var(--text)}
.feed li small{display:block;color:var(--muted);font-size:11.5px}
.tag{font:600 10.5px/1 var(--mono);padding:4px 6px;border-radius:5px;white-space:nowrap}
.tag.ok{background:rgba(61,220,151,.16);color:var(--ok)} .tag.warn{background:rgba(255,181,71,.16);color:var(--warn)} .tag.bad{background:rgba(255,90,78,.18);color:#ff8b82}
@keyframes feedin{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
.mh{display:flex;flex-direction:column;gap:7px}
.mh .m{display:grid;grid-template-columns:1fr 92px 50px;gap:10px;align-items:center;font-size:12.5px}
.mh .m span small{display:block;color:var(--muted);font-size:11px}
.mh .track{display:block;height:8px;border-radius:4px;background:#0E1A30;overflow:hidden}
.mh .fill{display:block;height:100%;border-radius:4px;background:var(--ok);transition:width .8s,background .4s}
.mh .fill.warn{background:var(--warn)} .mh .v{font:500 12px/1 var(--mono);text-align:right}
.chat{display:flex;flex-direction:column;gap:8px;background:var(--midnight-2);border:1px solid var(--line);border-radius:12px;padding:10px;min-height:190px;max-height:280px;overflow:auto}
.chat p{margin:0;font-size:13px;line-height:1.5;padding:8px 10px;border-radius:10px;max-width:92%}
.chat .q{align-self:flex-end;background:var(--cobalt);color:#fff}
.chat .a{align-self:flex-start;background:#0E1A30;border:1px solid var(--line)}
.chat .a.typing::after{content:"\\258D";animation:blink 1s steps(1) infinite;color:var(--cobalt-soft)}
@keyframes blink{50%{opacity:0}}
.asks{display:flex;flex-wrap:wrap;gap:6px}
.asks button{all:unset;cursor:pointer;font:500 12px/1.2 var(--font);color:var(--text);border:1px solid var(--line);background:var(--midnight-2);border-radius:999px;padding:7px 10px}
.asks button:hover,.asks button:focus-visible{border-color:var(--cobalt-soft)}
.asks button[disabled]{opacity:.45;cursor:default}
'''


def sections(C, s0):
    sites = C.get('frSites') or ['Site 1', 'Site 2', 'Site 3']
    site1 = sites[0]
    dt = int(C.get('frDowntime', 20000))
    yearly = dt * 2 * 12
    S = C.get('wholeSites', 'plants')
    return '''
  <section class="stop" data-stop="%(a)d" id="safety" aria-labelledby="h-safety">
    <div class="panel">
      <p class="eyebrow"><span class="dot"></span>Safety on the floor</p>
      <h2 id="h-safety">People and forklifts, watched on every shift</h2>
      <p class="lede">The same system reads the CCTV cameras you already have. It spots missing PPE, people inside exclusion zones and forklift near misses, and alerts the area lead straight away. Nobody is identified by face, and footage stays on site.</p>
      <ul class="feed" id="sf-feed" aria-live="off"></ul>
            <p class="fact">Vehicles were involved in 42%% of Australian worker deaths in 2024. <a href="https://data.safeworkaustralia.gov.au/">Safe Work Australia</a></p>
      <div class="save">
        <p class="save-h">Result elsewhere <em>Partner site overseas</em></p>
        <p class="big"><span>0</span><span class="per">safety violations recorded</span></p>
        <p class="calc">A rubber products maker overseas brought recorded safety violations down to zero with this system. A trial measures the result on your floor.</p>
      </div>
    </div>
  </section>

  <section class="stop" data-stop="%(b)d" id="machine-health" aria-labelledby="h-mh">
    <div class="panel">
      <p class="eyebrow"><span class="dot"></span>Machine health</p>
      <h2 id="h-mh">A warning before the line stops</h2>
      <p class="lede">It reads the data your machines and controllers already produce, such as vibration, temperature, motor current and cycle counts. When a filler, seamer or palletiser starts to drift, maintenance gets a warning and a likely cause before it turns into a breakdown.</p>
      <div class="mh" id="mh"></div>
      <p class="alertrow" id="mh-alert">Seamer 2 at %(site1)s: vibration up 18%% over 3 days. Check the seaming rolls at the next planned stop.</p>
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
      <p class="lede">Supervisors and operators type a question and get an answer drawn from your shift reports, procedures, maintenance logs and the camera and safety data. It also drafts handovers and finds the right procedure. Try a question.</p>
      <div class="chat" id="chat" aria-live="polite"><p class="a">Hi, I can see the line checks, safety alerts and machine data for every line and site. What do you need?</p></div>
      <div class="asks" id="asks">
        <button type="button" data-q="0">What stopped Line 3 last night?</button>
        <button type="button" data-q="1">Near misses across all sites this week?</button>
        <button type="button" data-q="2">Changeover steps for the can filler</button>
        <button type="button" data-q="3">Draft tonight's shift handover</button>
      </div>
      <p class="fine">Example questions and answers. It only answers from your own records, and staff see what their role allows. We'll take you through how data is handled during scoping.</p>
    </div>
  </section>
''' % dict(a=s0, b=s0 + 1, c=s0 + 2, site1=site1, dt_f='{:,}'.format(dt), yearly=yearly, yearly_f='{:,}'.format(yearly))


def js(C):
    sites = C.get('frSites') or ['Site 1', 'Site 2', 'Site 3']
    s1 = sites[0]; s2 = sites[1 % len(sites)]; s3 = sites[2 % len(sites)]
    return '''
/* ---------- full range: safety feed, machine health, assistant ---------- */
(function(){
  var EV = [
    ['Forklift and pedestrian near miss', 'Dispatch, %(s1)s', 'bad', 'ALERT'],
    ['No hearing protection', 'Packaging hall, Line 2', 'warn', 'PPE'],
    ['Person inside palletiser zone', 'Line 4 end of line', 'bad', 'ZONE'],
    ['Walkway blocked by pallet', 'Warehouse aisle 3, %(s2)s', 'warn', 'WALKWAY'],
    ['Hi-vis and glasses OK', 'Shift change, gate 2', 'ok', 'OK'],
    ['No safety glasses', 'Chemical store, %(s3)s', 'warn', 'PPE']
  ];
  var feed = $('sf-feed'), n = 0, mins = 14 * 60 + 2;
  function add(){
    var e = EV[n %% EV.length]; n++; mins += 3 + (n %% 4);
    var t = ('0' + Math.floor(mins / 60) %% 24).slice(-2) + ':' + ('0' + mins %% 60).slice(-2);
    var li = document.createElement('li');
    li.innerHTML = '<time>' + t + '</time><span><b>' + e[0] + '</b><small>' + e[1] + '</small></span><span class="tag ' + e[2] + '">' + e[3] + '</span>';
    feed.insertBefore(li, feed.firstChild);
    while (feed.children.length > 3) feed.removeChild(feed.lastChild);
  }
  for (var i = 0; i < 3; i++) add();
  setInterval(function(){ if (!document.hidden && activeStop === %(sa)d) add(); }, 2400);

  var M = [['Can filler 1', '%(s1)s', 96], ['Seamer 2', '%(s1)s', 71], ['Pasteuriser', '%(s1)s', 92], ['Palletiser', '%(s2)s', 89], ['Refrigeration compressor', '%(s3)s', 94], ['Brewhouse CIP pump', '%(s2)s', 90]];
  var mh = $('mh');
  mh.innerHTML = M.map(function(m, i){ return '<div class="m"><span>' + m[0] + '<small>' + m[1] + '</small></span><span class="track"><span class="fill" id="mh' + i + '"></span></span><span class="v" id="mv' + i + '"></span></div>'; }).join('');
  function tick(){
    M.forEach(function(m, i){
      var v = i === 1 ? Math.max(62, m[2] - (Date.now() / 4000 %% 6)) : m[2] + (Math.random() * 2 - 1);
      var f = $('mh' + i); f.style.width = clamp(v, 0, 100).toFixed(0) + '%%'; f.className = 'fill' + (v < 80 ? ' warn' : '');
      $('mv' + i).textContent = v.toFixed(0) + '%%';
    });
  }
  tick(); setInterval(function(){ if (!document.hidden && activeStop === %(sb)d) tick(); }, 1500);

  var A = [
    'Line 3 stopped twice between 1:10 and 2:05am, 34 minutes in total. Both stops were at the seamer: Camera 1 flagged 11 ends not seated in the 20 minutes before the first stop. Maintenance logged a worn seaming roll at 2:20am. The same pattern showed up on 14 November.',
    '7 near misses this week across 3 sites, down from 12 last week. 4 were forklift and pedestrian at dispatch, mostly in the 5 to 7am shift change. %(s1)s had 3. I can send each area lead their clips and a summary.',
    'Here are the 9 changeover steps from the can filler procedure (revision 4). Steps 4 and 8 need a supervisor sign-off. Last changeover on Line 2 took 42 minutes against a 30-minute target, mostly at step 6 (valve clean).',
    'Night shift handover, Line 1 to 4: 1.94 million cans checked, 0.11%% flagged, mostly crooked labels on Line 2 (labeller adjusted at 11:40pm). One near miss at dispatch, reviewed. Seamer 2 on watch for vibration. Open job: replace seaming roll at the 6am stop.'
  ];
  var chat = $('chat'), asks = Array.prototype.slice.call(document.querySelectorAll('#asks button')), busy = false;
  asks.forEach(function(b){
    b.addEventListener('click', function(){
      if (busy) return; busy = true; b.disabled = true;
      var q = document.createElement('p'); q.className = 'q'; q.textContent = b.textContent; chat.appendChild(q);
      var a = document.createElement('p'); a.className = 'a typing'; chat.appendChild(a); chat.scrollTop = chat.scrollHeight;
      var txt = A[+b.getAttribute('data-q')], k = 0;
      if (reduced){ a.textContent = txt; a.className = 'a'; busy = false; chat.scrollTop = chat.scrollHeight; return; }
      (function type(){
        k += 3; a.textContent = txt.slice(0, k); chat.scrollTop = chat.scrollHeight;
        if (k < txt.length) setTimeout(type, 16); else { a.className = 'a'; busy = false; }
      })();
    });
  });
})();
''' % dict(s1=s1, s2=s2, s3=s3, sa=6, sb=7)


def apply(s, C):
    S = C.get('wholeSites', 'plants')
    unit = 'can' if C.get('shape') == 'can' else C.get('vocab', {}).get('unit', 'pack')
    # hero facts
    s = re.sub(r'<ul class="facts">.*?</ul>', '''<ul class="facts">
        <li><b>One system</b><span>checks, safety, machine health and an assistant</span></li>
        <li><b>Connects</b><span>to the cameras, machines and automation you already have</span></li>
        <li><b>On site</b><span>the AI runs beside your lines and footage stays on site</span></li>
      </ul>''', s, count=1, flags=re.S)
    # renumber trial and final, insert new sections before the trial
    m = re.search(r'<section class="stop" data-stop="(\d+)" id="trial"', s)
    t = int(m.group(1)); assert t == 6, t
    s = s.replace('data-stop="%d" id="trial"' % t, 'data-stop="%d" id="trial"' % (t + 3))
    s = re.sub(r'(<section class="stop final" data-stop=")(\d+)(")', lambda mm: mm.group(1) + str(int(mm.group(2)) + 3) + mm.group(3), s, count=1)
    i = s.index('  <section class="stop" data-stop="%d" id="trial"' % (t + 3))
    s = s[:i] + sections(C, t).lstrip('\n') + '\n' + s[i:]
    # rail
    s = s.replace('<li><button type="button" data-go="7"><span>Your estimate</span></button></li>', '<li><button type="button" data-go="10"><span>Your estimate</span></button></li>')
    s = s.replace('<li><button type="button" data-go="6"><span>How a trial runs</span></button></li>',
                  '<li><button type="button" data-go="6"><span>Safety</span></button></li>\n  <li><button type="button" data-go="7"><span>Machine health</span></button></li>\n  <li><button type="button" data-go="8"><span>Plant assistant</span></button></li>\n  <li><button type="button" data-go="9"><span>How a trial runs</span></button></li>')
    assert 'data-go="10"' in s and 'data-go="9"' in s
    # camera shots for the three new stops
    old = '  { p: [9.5, 6.8, 9.5], t: [1.4, 1.0, 0] },'
    assert old in s
    s = s.replace(old, '  { p: [1, 13, 19], t: [-3, 0.5, 0] },\n  { p: [-1.6, 3.9, 5.6], t: [-4.4, 1.3, 0] },\n  { p: [-6, 14, 17], t: [-21, 0.5, -1] },\n' + old, 1)
    # 3D labels that belonged to the old trial stop
    s = s.replace("var trialLab = mkLabel([6]);", "var trialLab = mkLabel([9]);").replace("var trialLab2 = mkLabel([6]);", "var trialLab2 = mkLabel([9]);")
    s = s.replace("'Phase 1: no connection to your machines'", "'Phase 1: alerts only, nothing stops the line'")
    assert 'mkLabel([9])' in s
    # trial wording: whole system, not cameras only
    s = s.replace('map where checks are needed across your %s.' % S, 'map where checks, safety cameras and machine data fit across your %s.' % S)
    s = s.replace('<p class="callout">Our equipment never stops your lines. Every camera across your lines and %s reports into one system' % S,
                  '<p class="callout">Our equipment never stops your lines. Every line check, safety alert and machine warning across your %s reports into one system' % S)
    # estimate: add downtime and safety inputs
    s = re.sub(r'<h2 id="h-roi">[^<]*</h2>', '<h2 id="h-roi">What one system could be worth to %s</h2>' % C['company'], s, count=1)
    g = lambda i: '<span class="guess" data-g="%s">GUESS</span>' % i
    dt = int(C.get('frDowntime', 20000))
    extra = ('''        <div class="field"><label for="c-dthours">Hours of unplanned stops a month, all lines %s</label><input id="c-dthours" type="number" min="0" step="1" value="10" inputmode="numeric"></div>
        <div class="field"><label for="c-dtcost">Cost of one hour of lost output ($) %s</label><input id="c-dtcost" type="number" min="0" step="1000" value="%d" inputmode="numeric"></div>
        <div class="field"><label for="c-inj">Lost-time injuries a year, all sites %s</label><input id="c-inj" type="number" min="0" step="1" value="6" inputmode="numeric"></div>
        <div class="field"><label for="c-injcost">Cost of one lost-time injury ($) %s</label><input id="c-injcost" type="number" min="0" step="1000" value="40000" inputmode="numeric"></div>
      </form>''' % (g('c-dthours'), g('c-dtcost'), dt, g('c-inj'), g('c-injcost')))
    s = s.replace('inputmode="numeric"></div>\n      </form>', 'inputmode="numeric"></div>\n' + extra, 1)
    s = s.replace("      ['Faulty %ss', packs * esc * val('c-escape')]\n    ];" % unit,
                  "      ['Faulty %ss', packs * esc * val('c-escape')],\n      ['Machine downtime', val('c-dthours') * 12 * val('c-dtcost') * dtk],\n      ['Safety incidents', val('c-inj') * val('c-injcost') * sk]\n    ];" % unit)
    s = s.replace('function calc(qc, esc, rec, pen){', 'function calc(qc, esc, rec, pen, dtk, sk){')
    s = s.replace('var lo = calc(0.4, 0.0002, 0.5, 0.6), hi = calc(0.6, 0.0004, 1, 0.8);', 'var lo = calc(0.4, 0.0002, 0.5, 0.6, 0.15, 0.2), hi = calc(0.6, 0.0004, 1, 0.8, 0.3, 0.4);')
    s = s.replace("['c-packs','c-days','c-hours','c-rate','c-recall','c-recalls','c-penalty','c-escape'].forEach",
                  "['c-packs','c-days','c-hours','c-rate','c-recall','c-recalls','c-penalty','c-escape','c-dthours','c-dtcost','c-inj','c-injcost'].forEach")
    assert "val('c-dthours')" in s and 'dtk, sk' in s and "'c-injcost']" in s
    s = s.replace('a year, depending on how many faults reach customers today and how often recalls happen',
                  'a year, depending on faults reaching customers, recall risk, unplanned stops and injuries today')
    # tighten form
    s = s.replace('with a trial plan for your line, including where the camera goes, dates and indicative costs.',
                  'with a plan across your lines and %s, including where to start, dates and indicative costs.' % S)
    s = s.replace('<label><input type="checkbox" name="t-check" value="Foreign objects">Foreign objects</label>',
                  '<label><input type="checkbox" name="t-check" value="Foreign objects">Foreign objects</label>\n              <label><input type="checkbox" name="t-check" value="Safety on the floor" checked>Safety on the floor</label>\n              <label><input type="checkbox" name="t-check" value="Machine health" checked>Machine health</label>\n              <label><input type="checkbox" name="t-check" value="Plant assistant" checked>Plant assistant</label>')
    s = s.replace('What would you like checked?', 'What would you like to look at?')
    # sources
    s = s.replace('<a href="https://afgc.org.au/wp-content/uploads/2024/10/AFGC-Victual-Food-Recall-Survey-Report.pdf">AFGC Product Recall Survey Report</a>.</p>',
                  '<a href="https://afgc.org.au/wp-content/uploads/2024/10/AFGC-Victual-Food-Recall-Survey-Report.pdf">AFGC Product Recall Survey Report</a>; <a href="https://data.safeworkaustralia.gov.au/">Safe Work Australia</a>. The safety feed, machine readings and assistant answers are examples, not your data. Safe Work Australia puts the median serious injury claim at $17,500 before lost output.</p>', 1)
    # css and js
    s = s.replace('@media (max-width:760px){\n  .rail{display:none}', CSS + '@media (max-width:760px){\n  .rail{display:none}', 1)
    s = s.replace('/* ---------- 3D scene ---------- */', js(C) + '\n/* ---------- 3D scene ---------- */', 1)
    assert 'id="assistant"' in s and 'sf-feed' in s and '.chat{' in s
    return s
