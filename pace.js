// Pace, the Agile Ai Mee agent (vMia: virtual micro interactive agent). Rev 1, 2026-11-30.
// Brief (Logan 2026-11-30 07:52Z): "we will create a new mee agent for Agile Ai, create a suggestive visual ai and add it to
//   the jarvis mee page with the same protocols, permissions aesthetics and visual actions".
// Rev 0.1 (2026-11-30, laptop draft): a wireframe concept with a floating sprint card; kept as pace-rev0.js.
// Rev 1: Albert's protocols, ported one for one from Jiro (docs/Mee Agents/Jiro/jiro.js), as every Mee agent since:
//   1. the Mee agent coat (spec 2b): coat in the parent project's colours, notched lapels, shirt and tie in the V, three
//      buttons, breast pocket with trim piping (a pencil and a scale rule where Albert has pens), hip pockets, the parent's
//      logo on the left chest and as a sleeve patch, "PACE · AI agent" badge clipped to the pocket, trim cuffs
//   2. big, identifiable actions (Albert Rev 1.1), each with its own cue in the accent colour
//   3. live strands that grow as she processes (Albert Rev 1.2, after the Jarvis orb): here they are schedule lines rising
//      from under her hard hat; minimal when idle, more, longer and faster with data packets as load rises
//   plus the antenna to the server, sparkles, thinking-dots then icon-and-tick bubble.
// What is Pace's own: a site hard hat (Agile Ai runs building projects), a floating sprint card with three task ticks and a
// blocker beacon (opts.alert), and suggesting: her bubble shows a small Gantt with a tick when she has a proposal.
// House style = the Doxie chibi style. Ground Jarvis midnight #050a12, pale ink, cyan accent, coral second accent.
//
// MeePace.draw(ctx, t, a, opts)   local space: feet at 0,0, head centre 0,-124. t = seconds, a = alpha.
//   opts.coat   default MeePace.coats.ag (the coat in the parent project's colours)
//   opts.left / opts.right   'down' (rest, holds a pencil) 'wave' 'point' 'thumb' 'card' 'plan' 'flag'
//   opts.card   false hides the floating sprint card.   opts.alert true lights the blocker beacon on it
//   opts.bubble false hides the speech bubble.   opts.load 0..1, how much she is processing (schedule lines)
(function (root) {
  var C = { paper: '227,238,244', cyan: '79,216,255', cyanHi: '178,238,255', coral: '255,156,135', amber: '255,184,77',
            green: '93,255,176', blush: '255,150,140', ink: '7,16,24', deep: '5,10,18' };
  var COATS = {
    ag: { name: 'Agile Ai colours', fill: '10,44,62', trim: '79,216,255', badge: true },
    white: { name: 'White coat (record only)', fill: '24,38,52', trim: '227,238,244', badge: false },
    badge: { name: 'White coat + badge (record only)', fill: '24,38,52', trim: '227,238,244', badge: true }
  };
  function rgba(c, a) { return 'rgba(' + c + ',' + a + ')'; }
  function sk(ctx, col, a, w) { ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function fl(ctx, col, a) { ctx.fillStyle = rgba(col, a); ctx.fill(); }
  function ease(t0, dur, t) { var v = Math.max(0, Math.min(1, (t - t0) / dur)); return v * v * (3 - 2 * v); }
  function pop(x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function star(ctx, x, y, r, col, a) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); fl(ctx, col, a); }
  function diamond(ctx, x, y, r, col, a) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); fl(ctx, col, a); sk(ctx, C.paper, a, 1.6); }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
  // the Agile Ai mark, small: three staggered schedule bars (plan, critical, done)
  function logo(ctx, x, y, s, a) { [[-1, -1, 1.5, C.cyan], [-.3, 0, 1.6, C.coral], [-.7, 1, 1.2, C.green]].forEach(function (b) {
      ctx.beginPath(); ctx.moveTo(x + b[0] * s, y + b[1] * s * .8); ctx.lineTo(x + (b[0] + b[2]) * s, y + b[1] * s * .8); sk(ctx, b[3], a, Math.max(1.1, s * .42)); }); }
  function tick(ctx, x, y, r, a, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); fl(ctx, C.deep, a); sk(ctx, col, a, 2.2);
    ctx.beginPath(); ctx.moveTo(x - r * .45, y + r * .02); ctx.lineTo(x - r * .1, y + r * .38); ctx.lineTo(x + r * .5, y - r * .36); sk(ctx, col, a, 2.6); }
  // a small Gantt: n bars growing left to right, the middle one critical; `u` 0..1 is how far the plan is drawn
  function gantt(ctx, x, y, w, a, u) { ctx.save(); ctx.translate(x, y); var h = w * .62;
    rr(ctx, -w / 2, -h / 2, w, h, 3); fl(ctx, C.deep, a * .95); sk(ctx, C.cyan, a, 1.6);
    [[.08, .42, C.cyan], [.3, .46, C.coral], [.56, .34, C.green]].forEach(function (b, i) { var yy = -h / 2 + h * (.26 + i * .25), g = Math.max(0, Math.min(1, u * 3 - i));
      if (g > 0) { ctx.beginPath(); ctx.moveTo(-w / 2 + w * b[0], yy); ctx.lineTo(-w / 2 + w * (b[0] + b[1] * g), yy); sk(ctx, b[2], a, Math.max(1.6, w * .09)); } });
    ctx.restore(); }
  // the sprint card: three task lines, each ticked in turn; the third carries the blocker beacon when alert is on
  function card(ctx, x, y, w, a, t, alert) { ctx.save(); ctx.translate(x, y); var h = w * .74, done = Math.floor((t % 3.2) / .8);
    rr(ctx, -w / 2, -h / 2, w, h, 4); fl(ctx, C.deep, a * .96); sk(ctx, C.cyan, a, 1.8);
    for (var i = 0; i < 3; i++) { var yy = -h / 2 + h * (.26 + i * .25), blocked = alert && i === 2, col = blocked ? C.coral : i < done ? C.green : C.amber;
      ctx.beginPath(); ctx.arc(-w * .34, yy, w * .055, 0, 6.283); if (i < done && !blocked) fl(ctx, col, a); sk(ctx, col, a, 1.4);
      ctx.beginPath(); ctx.moveTo(-w * .2, yy); ctx.lineTo(w * .36, yy); sk(ctx, C.paper, a * (i < done && !blocked ? .4 : .8), 1.5); }
    if (alert) { var p = .5 + .5 * Math.sin(t * 6); ctx.beginPath(); ctx.arc(w * .42, -h / 2 + 2, 3.2, 0, 6.283); fl(ctx, C.coral, a);
      ctx.beginPath(); ctx.arc(w * .42, -h / 2 + 2, 5 + 5 * p, 0, 6.283); sk(ctx, C.coral, a * (1 - p) * .9, 1.6); }
    ctx.restore(); }

  // --- antenna: a straight mast from the hard hat with a milestone diamond for a tip (tip at 3 + sway, -229) -----------------
  function antenna(ctx, x, y, a, t) { var L = 34, sw = Math.sin(t * 2.4) * 2, glow = .55 + .45 * Math.sin(t * 5);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw * .4, y - L * .6, x + sw, y - L); sk(ctx, C.cyan, a, 2.6);
    [.35, .65].forEach(function (u) { ctx.beginPath(); ctx.moveTo(x + sw * u * u - 3, y - L * u); ctx.lineTo(x + sw * u * u + 3, y - L * u); sk(ctx, C.paper, a * .7, 1.4); });
    diamond(ctx, x + sw, y - L - 5, 5, C.cyan, a);
    ctx.beginPath(); ctx.arc(x + sw, y - L - 5, 9 + 3 * glow, 0, 6.283); sk(ctx, C.cyan, a * .45 * glow, 2); }

  // --- the live schedule lines (Albert Rev 1.2 protocol) -------------------------------------------------------------------
  // Each strand is a schedule line that grows from under her hat, ripples like a string, pulses in length and fades to
  // nothing at its tip; load (0..1) adds lines, lengthens and speeds them and sends data packets out along them. At load 0
  // only five short quiet lines show (the minimal state).
  var FIL = (function () { var out = [], seed = 23; function r() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 22; i++) out.push({ g: Math.PI * (1.08 + .84 * r()), len: 16 + 14 * r(), sp: 1.2 + 1.6 * r(), ph: r() * 6.283, curl: (r() - .5) * 1.4, k: r() });
    [1.12, 1.25, 1.37, 1.65, 1.82].forEach(function (g, j) { out[j].g = Math.PI * g; out[j].k = j / 60; });   // clear of the antenna
    return out.sort(function (x, y) { return x.k - y.k; }); })();
  function strands(ctx, a, t, load) {
    var n = Math.round(5 + 17 * load), fast = 1 + 2.2 * load;
    for (var i = 0; i < n && i < FIL.length; i++) { var f = FIL[i];
      var grow = i < 5 ? 1 : Math.min(1, (load * 17 - (i - 5)) * 1.5); if (grow <= 0) continue;
      if (Math.abs(f.g - Math.PI * 1.5) < .1) continue;
      var pulse = .5 + .5 * Math.sin(t * f.sp * fast + f.ph), L = f.len * (.7 + .3 * pulse) * (1 + 1.2 * load) * grow;
      var r0 = 58 + 3 * Math.abs(Math.sin(f.g * 3)), g2 = f.g + f.curl * .08 * Math.sin(t * .9 * fast + f.ph);
      var bx = Math.cos(f.g) * r0, by = -128 + Math.sin(f.g) * r0, ex = Math.cos(g2) * (r0 + L), ey = -128 + Math.sin(g2) * (r0 + L);
      var ux = -(ey - by), uy = ex - bx, ul = Math.sqrt(ux * ux + uy * uy) || 1; ux /= ul; uy /= ul;
      var P = []; for (var q = 0; q <= 14; q++) { var u = q / 14, w = Math.sin(u * 7 - t * 3 * fast + f.ph) * L * .07 * u;
        P.push([bx + (ex - bx) * u + ux * w, by + (ey - by) * u + uy * w]); }
      var col = i % 4 === 3 ? C.coral : C.cyan, gr = ctx.createLinearGradient(bx, by, ex, ey);
      gr.addColorStop(0, rgba(col, a * (i < 5 ? .95 : .8))); gr.addColorStop(.6, rgba(col, a * (.45 + .35 * load))); gr.addColorStop(1, rgba(col, 0));
      ctx.beginPath(); P.forEach(function (p, k) { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
      ctx.strokeStyle = gr; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      if (load > .15 && (i % 2 === 0 || load > .6)) { var v = (t * (.7 + f.sp * .3) * fast + f.k * 5) % 1, pp = P[Math.min(14, Math.floor(v * 14))];
        ctx.beginPath(); ctx.arc(pp[0], pp[1], 1.7, 0, 6.283); fl(ctx, C.cyanHi, a * (1 - v) * Math.min(1, load * 2)); }
    }
  }
  // --- hair and the hard hat -------------------------------------------------------------------------------------------------
  function hair(ctx, a) {   // a bob that shows under the hat, tucked behind the cheeks
    ctx.beginPath(); ctx.moveTo(-44, -134); ctx.quadraticCurveTo(-52, -108, -42, -92); ctx.quadraticCurveTo(-37, -104, -38, -126);
    ctx.moveTo(44, -134); ctx.quadraticCurveTo(52, -108, 42, -92); ctx.quadraticCurveTo(37, -104, 38, -126); fl(ctx, C.paper, a * .16); sk(ctx, C.paper, a, 2.6); }
  function hat(ctx, a, t) {
    ctx.beginPath(); ctx.moveTo(-45, -142); ctx.quadraticCurveTo(-47, -187, 0, -187); ctx.quadraticCurveTo(47, -187, 45, -142); ctx.closePath();
    fl(ctx, C.ink, a); fl(ctx, C.cyan, a * .3); sk(ctx, C.paper, a, 3);
    ctx.beginPath(); ctx.moveTo(-9, -185); ctx.quadraticCurveTo(-11, -164, -9, -146); ctx.moveTo(9, -185); ctx.quadraticCurveTo(11, -164, 9, -146); sk(ctx, C.paper, a * .55, 1.8);   // the ridge
    ctx.beginPath(); ctx.moveTo(-53, -144); ctx.quadraticCurveTo(0, -134, 53, -144); ctx.lineTo(51, -137); ctx.quadraticCurveTo(0, -126, -51, -137); ctx.closePath();
    fl(ctx, C.cyan, a * .95); sk(ctx, C.paper, a, 2.6);                                                                                       // the brim
    ctx.beginPath(); ctx.arc(0, -160, 8.5, 0, 6.283); fl(ctx, C.deep, a); sk(ctx, C.cyan, a, 1.5); logo(ctx, -1.2, -160, 4.2, a); }

  // --- the Mee agent coat (spec 2b), in Agile Ai colours -----------------------------------------------------------------------
  function coatBody(ctx, a, t, coat) {
    var f = coat.fill, tr = coat.trim;
    ctx.beginPath(); ctx.moveTo(-17, -81); ctx.quadraticCurveTo(-24, -60, -38, -21); ctx.quadraticCurveTo(0, -15, 38, -21);
    ctx.quadraticCurveTo(24, -60, 17, -81); ctx.closePath(); fl(ctx, f, a); sk(ctx, C.paper, a, 3);
    // shirt and tie in the V (tie in the accent, as Albert's)
    ctx.beginPath(); ctx.moveTo(-8, -81); ctx.lineTo(0, -56); ctx.lineTo(8, -81); ctx.closePath(); fl(ctx, C.deep, a);
    ctx.beginPath(); ctx.moveTo(-6, -80); ctx.lineTo(0, -73); ctx.lineTo(6, -80); sk(ctx, C.paper, a, 2);
    ctx.beginPath(); ctx.moveTo(0, -73); ctx.lineTo(-2.4, -68); ctx.lineTo(0, -59); ctx.lineTo(2.4, -68); ctx.closePath(); fl(ctx, C.cyan, a * .95);
    // notched lapels
    [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(9 * s, -82); ctx.lineTo(18 * s, -78); ctx.lineTo(15 * s, -71); ctx.lineTo(19 * s, -69);
      ctx.lineTo(2 * s, -50); sk(ctx, tr, a, 2.4); });
    // front edge and three buttons
    ctx.beginPath(); ctx.moveTo(2, -50); ctx.lineTo(3, -19); sk(ctx, C.paper, a * .8, 2);
    [-43, -34, -25].forEach(function (y) { ctx.beginPath(); ctx.arc(7, y, 1.9, 0, 6.283); fl(ctx, C.paper, a * .25); sk(ctx, C.paper, a * .9, 1.3); });
    // the parent's logo on the left chest; breast pocket with trim piping, a pencil and a scale rule (Albert has pens)
    logo(ctx, 15.5, -63, 3.2, a);
    ctx.beginPath(); ctx.moveTo(10, -56); ctx.lineTo(23, -56); ctx.lineTo(24, -46); ctx.lineTo(11, -46); ctx.closePath(); sk(ctx, C.paper, a * .7, 1.6);
    ctx.beginPath(); ctx.moveTo(13.5, -55); ctx.lineTo(12.8, -64); sk(ctx, C.amber, a, 2.2);
    ctx.beginPath(); ctx.moveTo(18, -55); ctx.lineTo(18.6, -63); ctx.lineTo(21, -63); ctx.lineTo(20.6, -55); sk(ctx, C.paper, a, 1.4);
    ctx.beginPath(); ctx.moveTo(10, -56); ctx.lineTo(23, -56); sk(ctx, tr, a, 2);
    // hip pockets
    [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(14 * s, -36); ctx.lineTo(29 * s, -37); sk(ctx, tr, a * .9, 2);
      ctx.beginPath(); ctx.moveTo(14.5 * s, -36); ctx.lineTo(15 * s, -27); ctx.moveTo(29 * s, -37); ctx.lineTo(31 * s, -28); sk(ctx, C.paper, a * .5, 1.4); });
    // ID badge "PACE · AI agent", clipped to the breast pocket (rule 2a)
    if (coat.badge) { ctx.save(); ctx.translate(17, -44); ctx.rotate(.04);
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, -5); sk(ctx, C.paper, a * .8, 1.4);
      ctx.beginPath(); ctx.rect(-13, -5, 27, 12); fl(ctx, C.deep, a); sk(ctx, tr, a, 1.5);
      ctx.beginPath(); ctx.rect(-11, -3, 4.5, 7); fl(ctx, C.paper, a * .25);
      ctx.fillStyle = rgba(C.paper, a); ctx.font = '700 3.2px -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('PACE', -5, 0.6); ctx.font = '500 2.8px -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'; ctx.fillStyle = rgba(C.cyan, a);
      ctx.fillText('AI agent', -5, 4.6); ctx.restore(); }
  }

  // --- arms (Albert Rev 1.1 protocol): big, distinct moves, each with its own cue in the accent -----------------------------
  //   wave   (Hello)              big side-to-side swing, motion arcs and a fading trail of the arm
  //   point  (I suggest)          finger pumps up, a burst of rays and a star at the fingertip
  //   thumb  (Approved)           thumbs-up pops forward with a ring, a round tick badge pops beside it
  //   card   (Working the list)   holds up the sprint card and shakes it straight; its tasks tick off one by one
  //   plan   (Scheduling)         draws the bars of a small Gantt in the air with her pencil, a sparkle when the plan closes
  //   flag   (Here's the plan)    palm lifts and a milestone diamond rises off it and grows
  var POSES = { down: [14, 6], wave: [96, 142], point: [96, 160], thumb: [30, 112], card: [66, 100], plan: [58, 148], flag: [34, 78] };
  function dir(deg, s) { var r = deg * Math.PI / 180; return [s * Math.sin(r), Math.cos(r)]; }
  function angles(pose, t) {
    var p = POSES[pose] || POSES.down, up = p[0], fo = p[1];
    if (pose === 'wave') { up += 6 * Math.sin(t * 7); fo += 38 * Math.sin(t * 7); }
    if (pose === 'point') { var k = Math.pow(Math.max(0, Math.sin(t * 4)), 3); up += 8 * k; fo += 10 * k; }
    if (pose === 'thumb') { var b = pop((t % 1.6) / .35); up += 10 * (1 - b); fo -= 18 * (1 - b); }
    if (pose === 'card') { var j = Math.sin(t * 8) * Math.max(0, 1 - ((t % 3.2) / .6)); up += 5 * j; fo += 16 * j; }
    if (pose === 'plan') { var l = .5 + .5 * Math.sin(t * 2.2); up -= 10 * l; fo += 12 * l; }
    if (pose === 'flag') { fo -= 10 * (.5 + .5 * Math.sin(t * 2.4)); }
    return [up, fo];
  }
  function geom(s, pose, t) {
    var g = angles(pose, t), sh = [17 * s, -76], d1 = dir(g[0], s), d2 = dir(g[1], s);
    var el = [sh[0] + d1[0] * 17, sh[1] + d1[1] * 17], wr = [el[0] + d2[0] * 15, el[1] + d2[1] * 15];
    return { sh: sh, el: el, wr: wr, d1: d1, d2: d2 };
  }
  function pencil(ctx, d, len, a) { var tip = [d[0] * (len + 4), d[1] * (len + 4)];
    ctx.beginPath(); ctx.moveTo(d[0] * 2, d[1] * 2); ctx.lineTo(d[0] * len, d[1] * len); sk(ctx, C.amber, a, 2.6);
    ctx.beginPath(); ctx.moveTo(d[0] * len, d[1] * len); ctx.lineTo(tip[0], tip[1]); sk(ctx, C.paper, a, 1.6); return tip; }
  function hand(ctx, kind, x, y, d, s, a, t, alert) {
    var n = [-d[1], d[0]], ang = Math.atan2(d[1], d[0]);
    ctx.save(); ctx.translate(x, y);
    if (kind === 'wave' || kind === 'flag') {
      if (kind === 'flag') { var u = (t % 2.4) / 2.4, rise = pop(Math.min(1, u * 1.6)), fade = a * Math.min(1, 2.2 - u * 2);      // the milestone rises off the palm and grows
        diamond(ctx, 3 * s, -16 - 18 * rise, 7 + 6 * rise, C.cyan, fade);
        ctx.beginPath(); ctx.moveTo(3 * s - 3, -16 - 18 * rise); ctx.lineTo(3 * s - .6, -13.4 - 18 * rise); ctx.lineTo(3 * s + 3.6, -19 - 18 * rise); sk(ctx, C.deep, fade, 2.2);
        [[-14, -22], [15, -28], [-2, -46]].forEach(function (p, k) { var tw = Math.max(0, Math.sin(t * 5 + k * 2)); star(ctx, p[0] * s, p[1] - 8 * rise, 1.5 + 2.5 * tw, C.cyan, a * tw); }); }
      ctx.beginPath(); ctx.arc(0, 0, 6.4, 0, 6.283); fl(ctx, C.ink, a); sk(ctx, C.paper, a, 2.6);
      ctx.beginPath(); for (var i = -1.5; i <= 1.5; i++) { var g = ang + i * .34, bx = Math.cos(g) * 5.8, by = Math.sin(g) * 5.8;
        ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(g) * 5.4, by + Math.sin(g) * 5.4); } sk(ctx, C.paper, a, 2.6);
      var tg = ang - s * 1.35; ctx.beginPath(); ctx.moveTo(Math.cos(tg) * 5.8, Math.sin(tg) * 5.8); ctx.lineTo(Math.cos(tg) * 10.5, Math.sin(tg) * 10.5); sk(ctx, C.paper, a, 2.6);
      if (kind === 'wave') { var sw = Math.cos(t * 7);
        [0, 1, 2].forEach(function (q) { ctx.beginPath(); ctx.arc(0, 0, 15 + q * 5, ang - .7, ang + .7); sk(ctx, C.cyan, a * (.85 - q * .25) * Math.abs(sw), 2.2 - q * .4); }); }
    } else {
      if (kind === 'card') {   // the sprint card held up: its tasks tick off, then a round tick pops beside it
        card(ctx, d[0] * 20 + 6 * s, d[1] * 20 - 6, 34, a, t, alert);
        var cyc = (t % 3.2) / 3.2; if (cyc > .78 && !alert) { var tp = pop((cyc - .78) / .12); tick(ctx, d[0] * 20 + 28 * s, d[1] * 20 - 22, 7 * tp, a, C.green); } }
      if (kind === 'plan' || kind === 'rest') {
        var tip = pencil(ctx, d, kind === 'rest' ? 13 : 20, a);
        if (kind === 'plan') { var u2 = (t % 2.8) / 2.2; gantt(ctx, tip[0] + 16 * s, tip[1] - 6, 30, a, Math.min(1, u2));
          if (u2 > 1) star(ctx, tip[0] + 30 * s, tip[1] - 18, 2 + 12 * (u2 - 1), C.cyan, a); } }
      var sc = kind === 'thumb' ? 1 + .18 * Math.max(0, 1 - ((t % 1.6) / .5)) : 1; ctx.scale(sc, sc);
      ctx.beginPath(); ctx.arc(0, 0, 6.2, 0, 6.283); fl(ctx, C.ink, a); sk(ctx, C.paper, a, 2.6);
      ctx.beginPath(); for (var k = -1; k <= 1; k++) { ctx.moveTo(d[0] * 1.5 + n[0] * k * 2.4, d[1] * 1.5 + n[1] * k * 2.4); ctx.lineTo(d[0] * 5 + n[0] * k * 2.4, d[1] * 5 + n[1] * k * 2.4); }
      sk(ctx, C.paper, a * .7, 1.3);
      if (kind === 'point') { ctx.beginPath(); ctx.moveTo(d[0] * 4.5, d[1] * 4.5); ctx.lineTo(d[0] * 15, d[1] * 15); sk(ctx, C.paper, a, 3);
        var k2 = Math.pow(Math.max(0, Math.sin(t * 4)), 3), tipx = d[0] * 22, tipy = d[1] * 22;
        for (var r = 0; r < 8; r++) { var gg = r * Math.PI / 4 + .2; ctx.beginPath(); ctx.moveTo(tipx + Math.cos(gg) * (5 + 3 * k2), tipy + Math.sin(gg) * (5 + 3 * k2));
          ctx.lineTo(tipx + Math.cos(gg) * (9 + 11 * k2), tipy + Math.sin(gg) * (9 + 11 * k2)); sk(ctx, alert ? C.coral : C.cyan, a * (.35 + .65 * k2), 2.4); }
        star(ctx, tipx, tipy, 3.5 + 3 * k2, C.paper, a); }
      if (kind === 'thumb') { ctx.beginPath(); ctx.moveTo(-1.5 * s, -5); ctx.lineTo(-1.5 * s, -14); sk(ctx, C.paper, a, 3.6);
        ctx.beginPath(); ctx.arc(-1.5 * s, -14, 1.6, 0, 6.283); fl(ctx, C.paper, a);
        var bp = pop(((t % 1.6) - .15) / .3); if (bp > 0) tick(ctx, 16 * s, -14, 7 * bp, a, C.green);
        if ((t % 1.6) < .5) { var ring = (t % 1.6) / .5; ctx.beginPath(); ctx.arc(-1.5 * s, -10, 8 + 14 * ring, 0, 6.283); sk(ctx, C.green, a * (1 - ring) * .7, 1.8); } }
    }
    ctx.restore();
  }
  function arm(ctx, s, pose, a, t, coat, alert) {
    if (pose === 'wave') [.16, .08].forEach(function (dt, k) { var gh = geom(s, pose, t - dt);   // fading arm trail
      ctx.beginPath(); ctx.moveTo(gh.sh[0], gh.sh[1]); ctx.lineTo(gh.el[0], gh.el[1]); ctx.lineTo(gh.wr[0] + gh.d2[0] * 5, gh.wr[1] + gh.d2[1] * 5);
      sk(ctx, C.cyan, a * (k ? .3 : .15), 12); });
    var g = geom(s, pose, t), d1 = g.d1, d2 = g.d2, sh = g.sh, el = g.el, wr = g.wr;
    ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(el[0], el[1]); ctx.lineTo(wr[0], wr[1]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = rgba(C.paper, a); ctx.lineWidth = 18; ctx.stroke();
    ctx.strokeStyle = rgba(coat.fill, a); ctx.lineWidth = 12.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(el[0] - d1[0] * 3, el[1] - d1[1] * 3); ctx.lineTo(el[0] + d2[0] * 3, el[1] + d2[1] * 3); sk(ctx, C.paper, a * .35, 1.2);
    var n2 = [-d2[1], d2[0]], cf = [wr[0] - d2[0] * 3.5, wr[1] - d2[1] * 3.5];
    ctx.beginPath(); ctx.moveTo(cf[0] + n2[0] * 6, cf[1] + n2[1] * 6); ctx.lineTo(cf[0] - n2[0] * 6, cf[1] - n2[1] * 6); sk(ctx, coat.trim, a, 2.8);
    if (coat.badge && s < 0) { var pm = [sh[0] + d1[0] * 8, sh[1] + d1[1] * 8]; ctx.beginPath(); ctx.arc(pm[0], pm[1], 4.6, 0, 6.283); fl(ctx, C.deep, a); sk(ctx, coat.trim, a, 1.3);
      logo(ctx, pm[0] - .6, pm[1], 2.1, a); }
    hand(ctx, pose === 'down' ? 'rest' : pose, wr[0] + d2[0] * 4.5, wr[1] + d2[1] * 4.5, d2, s, a, t, alert);
  }

  function mee(ctx, t, a, opts) {
    opts = opts || {}; var coat = opts.coat || COATS.ag, alert = opts.alert === true;
    var blink = (t % 3.6) > 3.44 || (t > .2 && t < .34);
    var right = opts.right || (t > .5 && t < 2.6 ? 'wave' : 'plan'), left = opts.left || 'down';
    var load = opts.load != null ? opts.load : (opts.bubble !== false && t > 1.6 && t < 2.3 ? .8 : .1);
    ctx.beginPath(); ctx.ellipse(0, 2, 32, 6, 0, 0, 6.283); sk(ctx, C.paper, a * .25, 2);
    ctx.beginPath(); ctx.moveTo(-9, -24); ctx.lineTo(-9, -8); ctx.moveTo(9, -24); ctx.lineTo(9, -8); sk(ctx, C.paper, a, 3);
    ctx.beginPath(); ctx.ellipse(-12, -5, 9, 4.5, 0, 0, 6.283); ctx.moveTo(21, -5); ctx.ellipse(12, -5, 9, 4.5, 0, 0, 6.283); sk(ctx, C.amber, a, 2.5);   // site boots
    coatBody(ctx, a, t, coat);
    strands(ctx, a, t, load);
    hair(ctx, a);
    ctx.beginPath(); ctx.arc(0, -124, 44, 0, 6.283); fl(ctx, C.ink, a); sk(ctx, C.paper, a, 3);
    ctx.beginPath(); [[-24, -136, -20, -127], [-8, -134, -5, -126], [8, -134, 5, -126], [24, -136, 20, -127]].forEach(function (f) { ctx.moveTo(f[0], f[1]); ctx.quadraticCurveTo(f[0] + 2, f[1] + 6, f[2], f[3]); }); sk(ctx, C.paper, a * .7, 1.8);   // fringe
    antenna(ctx, 3, -186, a, t);
    hat(ctx, a, t);
    [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(11 * s, -118); ctx.quadraticCurveTo(18 * s, -123, 25 * s, -119.5); sk(ctx, C.paper, a, 2.6); });
    [-1, 1].forEach(function (s) { var ex = 18 * s, ey = -103;
      if (blink) { ctx.beginPath(); ctx.moveTo(ex - 8, ey); ctx.quadraticCurveTo(ex, ey - 8, ex + 8, ey); sk(ctx, C.paper, a, 3); }
      else { ctx.beginPath(); ctx.ellipse(ex, ey, 8.5, 11, 0, 0, 6.283); fl(ctx, C.deep, a); sk(ctx, C.paper, a, 2.4);
        ctx.beginPath(); ctx.ellipse(ex, ey + 2.5, 6.2, 7.2, 0, 0, 6.283); fl(ctx, C.cyan, a * .95);
        ctx.beginPath(); ctx.ellipse(ex, ey + 3.5, 3, 3.6, 0, 0, 6.283); fl(ctx, '8,70,100', a * .8);
        ctx.beginPath(); ctx.arc(ex - 2.8, ey - 4, 3.2, 0, 6.283); fl(ctx, C.paper, a); ctx.beginPath(); ctx.arc(ex + 2.8, ey + 4.8, 1.5, 0, 6.283); fl(ctx, C.paper, a); }
      ctx.beginPath(); ctx.moveTo(ex + 7 * s, ey - 9); ctx.lineTo(ex + 11 * s, ey - 12); sk(ctx, C.paper, a * .9, 1.8);
      ctx.beginPath(); ctx.ellipse(30 * s, -86, 6.5, 3.6, 0, 0, 6.283); fl(ctx, C.blush, a * .4);
      ctx.beginPath(); for (var q = -1; q <= 1; q++) { ctx.moveTo(30 * s + q * 4 - 2, -84); ctx.lineTo(30 * s + q * 4 + 2, -89); } sk(ctx, C.blush, a * .9, 1.4); });
    ctx.beginPath(); ctx.arc(0, -92, 1.6, 0, 6.283); fl(ctx, C.paper, a * .8);
    ctx.beginPath(); ctx.arc(-3, -85, 3, 0, Math.PI); ctx.moveTo(6, -85); ctx.arc(3, -85, 3, 0, Math.PI); sk(ctx, C.paper, a, 2);
    arm(ctx, -1, left, a, t, coat, alert); arm(ctx, 1, right, a, t, coat, alert);
    if (opts.card !== false && left !== 'card' && right !== 'card') {   // her prop: the sprint card floats at her shoulder, tied to her by a dashed data line
      var bob = Math.sin(t * 1.6) * 3; card(ctx, -92, -158 + bob, 40, a, t, alert);
      ctx.save(); ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(-70, -156 + bob); ctx.lineTo(-52, -141); sk(ctx, C.cyan, a * .6, 1.4); ctx.restore(); }
    [[-74, -196, 0], [70, -40, 1.3], [-70, -24, 2.1], [72, -190, 3]].forEach(function (p, i) { var tw = Math.max(0, Math.sin(t * 2.6 + p[2]));
      star(ctx, p[0], p[1], 4 + 4 * tw, i % 2 ? C.paper : C.cyan, a * tw); });
    var b = opts.bubble === false ? 0 : ease(1.6, .35, t); if (b > 0) { var dots = t < 2.3; ctx.save(); ctx.translate(96, -236); ctx.scale(b, b);
      ctx.beginPath(); ctx.moveTo(-32, -20); ctx.lineTo(32, -20); ctx.quadraticCurveTo(40, -20, 40, -12); ctx.lineTo(40, 12); ctx.quadraticCurveTo(40, 20, 32, 20); ctx.lineTo(-14, 20); ctx.lineTo(-26, 34); ctx.lineTo(-22, 20); ctx.lineTo(-32, 20); ctx.quadraticCurveTo(-40, 20, -40, 12); ctx.lineTo(-40, -12); ctx.quadraticCurveTo(-40, -20, -32, -20); fl(ctx, C.deep, a * .92); sk(ctx, C.paper, a, 2.5);
      if (dots) { for (var d = 0; d < 3; d++) { ctx.beginPath(); ctx.arc(-12 + d * 12, 0, 3.2, 0, 6.283); fl(ctx, C.paper, a * (.35 + .65 * (Math.floor(t * 6) % 3 === d))); } }
      else { gantt(ctx, -12, 0, 30, a, 1); ctx.beginPath(); ctx.moveTo(14, 1); ctx.lineTo(20, 8); ctx.lineTo(31, -8); sk(ctx, alert ? C.coral : C.green, a, 3.5); }
      ctx.restore(); }
  }
  root.MeePace = { draw: mee, palette: C, coats: COATS, poses: Object.keys(POSES), accentKey: 'cyan', logo: logo, card: card, gantt: gantt, antennaTip: [3, -229] };
})(this);
