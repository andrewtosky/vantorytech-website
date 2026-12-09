"""Work-standards opening scene (Andrew, 9 Dec 2026, PFD): when a prospect's main need is checking
that staff do the work to standard, the first stop shows people at work being checked (hygiene and
PPE at the room door, packing at the tables, product out of the chiller, pallets wrapped) instead of
the product line. Line checks follow as "Also included". Apply after full_range (uses its helpers).
JSON: "workStd": true, optional "wsLabels" to override the label texts (see DEFAULT below).
"""
import json

DEFAULT = {
    'door_ok': 'Hands washed · gloves, apron and hairnet on',
    'door_bad': 'Apron missing · team leader prompted',
    'table_ok': 'Packing to spec · step 4 of 5 done',
    'table_bad': 'Carton under weight · re-check prompted',
    'chill_ok': 'Product out of the chiller · %d min',
    'chill_bad': 'Out of the chiller %d min · prompt sent',
    'pallet_ok': 'Pallet wrapped and labelled',
    'pallet_bad': 'Pallet not wrapped · fix before loading',
    'cctv': 'CCTV you already have',
    'area': 'Seafood room · report by area, not by person',
}

JS = r'''
/* ---------- work standards: people at work, checked to standard (stop 0) ---------- */
var wsFirst = scene.children.length;
var WS = new THREE.Vector3(0, 0, -34), WT = __WSTEXT__;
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
'''

def apply(s, C):
    t = dict(DEFAULT); t.update(C.get('wsLabels', {}))
    js = JS.replace('__WSTEXT__', json.dumps(t, ensure_ascii=False))
    assert 'function frame(){' in s and 'frUpdate(dt, time, speed);' in s
    s = s.replace('function frame(){', js + '\nfunction frame(){', 1)
    s = s.replace('  frUpdate(dt, time, speed);\n', '  frUpdate(dt, time, speed);\n  wsUpdate(dt, time);\n', 1)
    old = "  { p: [6, 17, 25], t: [-4, 0, -1] },"
    assert old in s
    s = s.replace(old, "  { p: [7, 13, -15], t: [2, 1, -35] },", 1)
    # line station labels belong to the line, not the opening scene
    s = s.replace("].map(function(s){ var l = mkLabel([0], 'station');", "].map(function(s){ var l = mkLabel([], 'station');", 1)
    return s
