/* Dispatch MVP — static prototype app.
   Single Store object abstracts all persistence (localStorage, keys
   prefixed "dispatch-mvp-") so a later backend (e.g. Firebase) can
   replace the Store without touching UI code.
   SIMULATION WARNING: validation and role checks here run in the
   browser only. A static site cannot truly enforce privacy or
   concurrency — it can only hide things in the UI. Do not treat this
   prototype as proof of server-side enforcement. */
(function () {
"use strict";

var LS_KEY = "dispatch-mvp-state-v1";
// Build token from this script's own ?v= (used for the QR reader file).
var APP_VERSION = (function () { var cs = document.currentScript; var m = cs && /[?&]v=([^&]+)/.exec(cs.src); return m ? m[1] : "dev"; })();
var OUTCOMES = ["Received", "OnTheWay", "NeedsCoordinator", "Interstate", "NotCorrected", "Corrected", "Cancelled"];
// Grant lengths in minutes. No "forever" (UX review C9, 2026-11-30).
var DURATIONS = [15, 30, 60, 1440, 10080];
var DURATION_LABELS = { 15: "15 minutes", 30: "30 minutes", 60: "1 hour", 1440: "1 day", 10080: "1 week" };

function clone(o) { return JSON.parse(JSON.stringify(o)); }
function uid(prefix) { return prefix + "-" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function nowISO() { return new Date().toISOString(); }
function fmtDT(s) { if (!s) return "—"; var d = new Date(s); return d.toLocaleDateString() + " " + d.toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}); }
// Short time for cards and the detail header: "2:20 PM" today,
// "Nov 17 · 2:20 PM" on any other day (a closed call from last week
// used to show only its time, which read as today).
function whenText(s) {
  if (!s) return "";
  var d = new Date(s), now = new Date();
  var t = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (d.toDateString() === now.toDateString()) return t;
  return d.toLocaleDateString([], { month: "short", day: "numeric" }) + " · " + t;
}
// Join ["a", "b", "c"] as "a, b and c" (one item: "a"; two: "a and b").
function joinAnd(items) {
  if (items.length <= 1) return items.join("");
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}
function $(sel) { return document.querySelector(sel); }
// Toasts: success/info hide after ~3.5s; errors (toastErr) stay 8s and
// dismiss on tap, so validation feedback is never missed. The toast
// body is click-through (pointer-events: none in CSS); only buttons
// inside a toast are tappable.
var toastTimer = null;
// Undo after a quick close lasts 20 s (UX review W5, owner's yes
// 2026-11-30; it was 8 s).
var UNDO_MS = 20000;
var toastOutsideHandler = null;
// Shared teardown for every toast kind: clear the timer and drop the
// outside-tap dismiss listener (only the choice toast registers one).
// Toasts live in the top layer while a dialog is open: a native
// <dialog> sits above every z-index, so a toast left in <body> would be
// hidden behind it (e.g. "Backup requested" fired from the call detail
// was invisible). The toast moves into the open dialog, and back to
// <body> when the dialog closes (see the dialog close listener).
function mountToast() {
  var t = $("#toast"), d = $("#dlg");
  var host = (d && d.open) ? d : document.body;
  if (t.parentNode !== host) host.appendChild(t);
  return t;
}
function clearToastState() {
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  if (toastOutsideHandler) { document.removeEventListener("click", toastOutsideHandler, true); toastOutsideHandler = null; }
}
function sheetBackdrop(show, host) {
  var b = $("#sheet-backdrop");
  if (!show) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement("div"); b.id = "sheet-backdrop"; b.setAttribute("aria-hidden", "true"); }
  // Taps on the backdrop do nothing: only a choice or Cancel closes it.
  b.onclick = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
  var t = $("#toast");
  (host || document.body).insertBefore(b, t && t.parentNode === (host || document.body) ? t : null);
}
function hideToast() {
  var t = $("#toast");
  clearToastState();
  sheetBackdrop(false);
  t.hidden = true; t.classList.remove("error", "choices"); t.innerHTML = "";
}
function toast(msg, ms, isErr) {
  var t = mountToast();
  clearToastState(); sheetBackdrop(false);
  t.classList.remove("choices"); t.innerHTML = "";
  // Screen readers hear every toast (UX review A3); errors interrupt.
  t.setAttribute("role", isErr ? "alert" : "status");
  t.textContent = msg; t.classList.toggle("error", !!isErr); t.hidden = false;
  toastTimer = setTimeout(function () { t.hidden = true; t.classList.remove("error"); }, ms || 3500);
}
function toastErr(msg) { toast(msg, 8000, true); }
// Toast with a real action button (e.g. Undo after a Correct close).
// The button is a real <button> inside the toast, not plain text;
// tapping it runs the action. Tapping anywhere else does NOT
// dismiss the toast before its window ends — only tapping the toast
// itself or the timer does.
function toastAction(msg, label, fn, ms) {
  var t = mountToast();
  clearToastState(); sheetBackdrop(false);
  t.classList.remove("choices"); t.innerHTML = "";
  var span = document.createElement("span");
  span.textContent = msg;
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "toast-undo"; btn.textContent = label;
  btn.addEventListener("click", function (ev) { ev.stopPropagation(); fn(); });
  t.appendChild(span); t.appendChild(btn);
  t.classList.remove("error"); t.hidden = false;
  toastTimer = setTimeout(function () { t.hidden = true; }, ms || 8000);
}
// Choice sheet (Correct confirm step, owner decision 2026-11-17; a
// bottom sheet since 2026-11-30): asks the user to pick one of
// several outcomes. Tapping a choice hides it and runs onPick with the
// choice's value. Cancel dismisses with no action. Nothing else does.
function toastChoices(msg, choices, onPick, ms) {
  var t = mountToast();
  clearToastState();
  t.classList.remove("error"); t.classList.add("choices"); t.innerHTML = "";
  var span = document.createElement("span");
  span.textContent = msg;
  t.appendChild(span);
  var row = document.createElement("div");
  row.className = "toast-choices";
  choices.forEach(function (ch) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "toast-choice"; b.textContent = ch.label;
    b.addEventListener("click", function (ev) { ev.stopPropagation(); hideToast(); onPick(ch.value); });
    row.appendChild(b);
  });
  t.appendChild(row);
  // A bottom sheet (UX review H4/H16, owner's yes 2026-11-30): it
  // stays until a choice or Cancel is tapped. No timeout, and a stray
  // tap on the dimmed page behind it does nothing.
  var x = document.createElement("button");
  x.type = "button"; x.className = "toast-x toast-cancel"; x.setAttribute("aria-label", "Cancel, leave the call open"); x.textContent = "Cancel";
  x.addEventListener("click", function (ev) { ev.stopPropagation(); hideToast(); });
  t.appendChild(x);
  t.setAttribute("role", "dialog"); t.setAttribute("aria-label", msg);
  sheetBackdrop(true, t.parentNode);
  t.hidden = false;
  if (ms) toastTimer = setTimeout(hideToast, ms);
  var first = row.querySelector("button"); if (first) first.focus();
}
// Close chosen from the Correct confirm toast: the same closeCall
// path as the close dialog (equipment-out still blocks), then the
// Undo toast as the safety net.
function closeFromToast(callId, outcome) {
  var r = Store.closeCall(callId, outcome);
  if (r.ok) {
    toastAction("Call closed as " + outcomeLabel(outcome) + ".", "Undo", function () {
      var rr = Store.reopenCall(callId);
      if (rr.ok) { render(); toast("Call reopened — it is open again."); }
      else { toastErr(rr.error); render(); }
    }, UNDO_MS);
  } else showError(r.error);
  render();
}
// Respond from a card's inline ETA control (members only): the same
// Store.respond path and parseETA rules as the dialog form. An
// invalid ETA shows an inline error on the card, never a silent
// failure; on success the card re-renders with the member's pill
// and the control gone.
function respondFromCard(callId) {
  var input = document.querySelector('.card-eta[data-call="' + callId + '"]');
  var row = input ? input.closest(".card-respond") : null;
  var errBox = row ? row.querySelector(".card-eta-error") : null;
  var r = Store.respond(callId, input ? input.value : "");
  if (r.ok) {
    toast("You are responding — you can now see the caller’s number and call them back.");
    render();
  } else if (errBox) {
    errBox.textContent = r.error; errBox.hidden = false;
  } else {
    showError(r.error);
  }
}
// Error shown while a dialog is open: the dialog is a native <dialog>
// (top layer — no z-index can put a toast above it), so the error
// renders as an inline line inside the dialog instead. `scope` (a form
// in the dialog) targets that form's own error slot; without it, the
// first error slot in the dialog is used. Falls back to a toast when
// no dialog is open.
function dlgError(msg, scope) {
  var box = null;
  if (scope && scope.querySelector) box = scope.querySelector("#dlg-error");
  if (!box) box = document.querySelector("#dlg #dlg-error");
  if (box) { box.textContent = msg; box.hidden = false; return true; }
  toastErr(msg); return false;
}
function showError(msg, scope) {
  var d = $("#dlg");
  if (d && d.open) return dlgError(msg, scope);
  toastErr(msg);
}
// ETA parsing: accept minutes ("15", "15 min", "15m") or hours+minutes
// ("1h", "1h 30m"); anything else is rejected. Returns the normalised
// string ("15 min", "1h 30m") or null.
function parseETA(input) {
  var s = String(input || "").trim().toLowerCase();
  var m = s.match(/^(?:(\d+)\s*h(?:ours?)?)?\s*(?:(\d+)\s*(?:m(?:in(?:utes?|s)?)?)?)?$/);
  if (!m) return null;
  var h = m[1] ? parseInt(m[1], 10) : 0;
  var min = m[2] ? parseInt(m[2], 10) : 0;
  if (h <= 0 && min <= 0) return null;
  if (h > 0 && min > 0) return h + "h " + min + "m";
  if (h > 0) return h + "h";
  return min + " min";
}

// Required call fields, named exactly when missing so an error can
// never blame a field the user already filled.
// Highway calls (UX review W6/W7, owner's yes 2026-11-30): a call needs
// a location, which can be a street address or a description ("I-81 N
// near exit 170"), or coordinates, or a Maps link. Caller name is
// optional; the callback number stays required.
function hasLocation(data) {
  return !!(data.address || coordsQuery(data.coordinates) || (data.mapsLink && isSafeMapsLink(data.mapsLink)));
}
function missingCallFields(data) {
  var missing = [];
  if (!data.nature) missing.push("Call nature");
  if (!hasLocation(data)) missing.push("Address or location");
  return missing;
}
// What to show where a call's location goes.
function locText(c) {
  if (c.address) return c.address;
  var q = coordsQuery(c.coordinates);
  if (q) return "Coordinates " + q;
  return c.mapsLink ? "Location in the Maps link" : "No location given";
}
function callerText(c) { return c.callerName || "Unknown caller"; }
// No callback number (2026-11-30, owner's yes to idea E2): a caller
// with no phone is stored with an empty callerPhone. A call needs a
// 7-digit callback number unless "No callback number" is ticked.
function hasPhone(c) { return phoneKey(c && c.callerPhone).length >= 7; }
function phoneText(c) { return hasPhone(c) ? c.callerPhone : "No callback number"; }
function phoneError(data) {
  if (data.noCallback) { data.callerPhone = ""; return null; }
  return phoneKey(data.callerPhone).length < 7 ? "Enter a valid callback number (at least 7 digits)." : null;
}
// Same-address warning (2026-11-30, owner's yes to idea E3): open
// calls at the address being typed, matched loosely (case, spaces and
// punctuation ignored).
function addrKey(a) { return String(a || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
function openCallsAt(addr, exceptId) {
  var k = addrKey(addr); if (k.length < 4) return [];
  return Store.state.calls.filter(function (c) { return c.id !== exceptId && c.status === "open" && addrKey(c.address) === k; });
}
function callRequiredError(data) {
  var m = missingCallFields(data);
  if (!m.length) return null;
  if (m.length === 1) return m[0] + " is required.";
  return m[0] + " and " + m[1] + " are required.";
}

function freshSeed() {
  var s = clone(window.DISPATCH_SEED);
  s.currentUserId = "u-disp";
  s.usedKeys = [];
  s.nextIncident = 1045;
  s.dismissedAlerts = [];
  // Seeded alerts carry fixed Nov-17 timestamps in seed.js, but the
  // banner hides "call" alerts older than 24h — so a demo reset days
  // later would open with an empty banner and the suite's banner
  // checks (which expect the seeded alerts visible) would fail.
  // Shift every seeded alert forward so the newest lands on now,
  // preserving their relative spacing.
  var latest = 0;
  (s.alerts || []).forEach(function (a) { var t = new Date(a.at).getTime(); if (isFinite(t) && t > latest) latest = t; });
  if (latest) {
    var shift = Date.now() - latest;
    (s.alerts || []).forEach(function (a) { a.at = new Date(new Date(a.at).getTime() + shift).toISOString(); });
  }
  return s;
}

// Minimal QR code encoder (byte mode, error correction M, versions
// 1-6). Enough for item numbers like "EQ-102". No library, no network.
var QR = (function () {
  // [total codewords, ec codewords per block, number of blocks] for level M
  var SPEC = [null, [26, 10, 1], [44, 16, 1], [70, 26, 1], [100, 18, 2], [134, 24, 2], [172, 16, 4]];
  var ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
  function gmul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z & 0xff; }
  function rsDivisor(deg) {
    var r = []; for (var i = 0; i < deg - 1; i++) r.push(0); r.push(1);
    var root = 1;
    for (i = 0; i < deg; i++) {
      for (var j = 0; j < r.length; j++) { r[j] = gmul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      root = gmul(root, 2);
    }
    return r;
  }
  function rsRemainder(data, div) {
    var r = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ r.shift(); r.push(0);
      div.forEach(function (c, i) { r[i] ^= gmul(c, f); });
    });
    return r;
  }
  function utf8(s) { var out = []; var e = unescape(encodeURIComponent(s)); for (var i = 0; i < e.length; i++) out.push(e.charCodeAt(i)); return out; }
  function encode(text) {
    var bytes = utf8(text), ver = 0;
    for (var v = 1; v < SPEC.length; v++) {
      var sp = SPEC[v], dataCw = sp[0] - sp[1] * sp[2];
      if (4 + 8 + bytes.length * 8 <= dataCw * 8) { ver = v; break; }
    }
    if (!ver) throw new Error("Text too long for a label QR code");
    sp = SPEC[ver]; dataCw = sp[0] - sp[1] * sp[2];
    var bits = [];
    var put = function (val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, 8); bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, dataCw * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    var cw = [];
    for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; cw.push(b); }
    for (var pad = 0xec; cw.length < dataCw; pad ^= 0xec ^ 0x11) cw.push(pad);
    // Split into blocks, add error correction, interleave.
    var nb = sp[2], eccLen = sp[1], raw = sp[0];
    var nShort = nb - raw % nb, shortLen = Math.floor(raw / nb);
    var div = rsDivisor(eccLen), blocks = [], k = 0;
    for (i = 0; i < nb; i++) {
      var dat = cw.slice(k, k + shortLen - eccLen + (i < nShort ? 0 : 1)); k += dat.length;
      var ecc = rsRemainder(dat, div);
      if (i < nShort) dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    var all = [];
    for (i = 0; i < blocks[0].length; i++) for (j = 0; j < blocks.length; j++) {
      if (i !== shortLen - eccLen || j >= nShort) all.push(blocks[j][i]);
    }
    // Matrix with function patterns.
    var size = ver * 4 + 17, mod = [], fn = [];
    for (i = 0; i < size; i++) { mod.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
    var set = function (x, y, d) { mod[y][x] = d; fn[y][x] = true; };
    for (i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    var finder = function (cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
      }
    };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    var al = ALIGN[ver];
    for (i = 0; i < al.length; i++) for (j = 0; j < al.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    var drawFormat = function (mask) {
      var data = (0 << 3) | mask, rem = data; // level M = 00
      for (var n = 0; n < 10; n++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var f = ((data << 10) | rem) ^ 0x5412, g = function (n) { return ((f >>> n) & 1) !== 0; };
      for (n = 0; n <= 5; n++) set(8, n, g(n));
      set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8));
      for (n = 9; n < 15; n++) set(14 - n, 8, g(n));
      for (n = 0; n < 8; n++) set(size - 1 - n, 8, g(n));
      for (n = 8; n < 15; n++) set(8, size - 15 + n, g(n));
      set(8, size - 8, true);
    };
    drawFormat(0);
    // Data, in the zigzag order.
    var bi = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        var x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!fn[y][x] && bi < all.length * 8) { mod[y][x] = ((all[bi >>> 3] >>> (7 - (bi & 7))) & 1) !== 0; bi++; }
      }
    }
    var MASKS = [
      function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; },
      function (x) { return x % 3 === 0; }, function (x, y) { return (x + y) % 3 === 0; },
      function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; },
      function (x, y) { return x * y % 2 + x * y % 3 === 0; },
      function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; },
      function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }
    ];
    var applyMask = function (m) {
      for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) if (!fn[y][x] && MASKS[m](x, y)) mod[y][x] = !mod[y][x];
    };
    var penalty = function () {
      var p = 0, x, y, run, dark = 0;
      var lines = function (get) {
        for (var a = 0; a < size; a++) {
          run = 1;
          for (var b = 1; b < size; b++) {
            if (get(a, b) === get(a, b - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1;
          }
          for (b = 0; b + 6 < size; b++) {
            var pat = [1, 0, 1, 1, 1, 0, 1].every(function (v, i) { return get(a, b + i) === !!v; });
            if (!pat) continue;
            var before = true, after = true;
            for (var q = 1; q <= 4; q++) { if (b - q >= 0 && get(a, b - q)) before = false; if (b + 6 + q < size && get(a, b + 6 + q)) after = false; }
            if (before || after) p += 40;
          }
        }
      };
      lines(function (a, b) { return mod[a][b]; });
      lines(function (a, b) { return mod[b][a]; });
      for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) {
        var c = mod[y][x];
        if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) p += 3;
      }
      for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (mod[y][x]) dark++;
      p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
      return p;
    };
    var best = 0, bestP = Infinity;
    for (var m = 0; m < 8; m++) {
      applyMask(m); drawFormat(m);
      var pv = penalty(); if (pv < bestP) { bestP = pv; best = m; }
      applyMask(m);
    }
    applyMask(best); drawFormat(best);
    return { size: size, modules: mod, version: ver };
  }
  // SVG with a 4-module quiet zone; dark modules as one path.
  function svg(text, label) {
    var q = encode(text), n = q.size + 8, d = "";
    for (var y = 0; y < q.size; y++) for (var x = 0; x < q.size; x++) if (q.modules[y][x]) d += "M" + (x + 4) + " " + (y + 4) + "h1v1h-1z";
    return '<svg class="qr" viewBox="0 0 ' + n + " " + n + '" role="img" aria-label="' + (label || "QR code") + '" shape-rendering="crispEdges"><rect width="' + n + '" height="' + n + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }
  return { encode: encode, svg: svg };
})();

/* ---------------- Store ---------------- */
// Unit codes for the known seed members (seed.js). Used by the
// load-time migration for stored state saved before the unit field
// existed (pass 5): a stored record with NO `unit` property at all
// gets its seed code; a stored empty string (deliberately cleared)
// is left alone, and owner-entered members (other ids) are never
// touched. Returns true when anything changed.
var SEED_UNITS = { "u-coord": "PA-01", "u-disp": "PA-02", "u-m1": "PA-05", "u-m2": "PA-09", "u-m3": "PA-19", "u-m4": "PA-21" };
function backfillSeedUnits(state) {
  var changed = false;
  (state.users || []).forEach(function (u) {
    if (u.unit === undefined && SEED_UNITS[u.id]) { u.unit = SEED_UNITS[u.id]; changed = true; }
  });
  return changed;
}
// Item numbers (2026-11-29): every equipment item carries its own
// number ("tag", e.g. EQ-101), the one on its label / QR code. Stored
// items from before this get their seed number, or the next free one.
function nextEquipTag(list) {
  var max = 800;
  (list || []).forEach(function (e) { var m = /^EQ-(\d+)$/.exec(e.tag || ""); if (m) max = Math.max(max, Number(m[1])); });
  return "EQ-" + (max + 1);
}
function backfillEquipTags(state) {
  var changed = false;
  var seedTags = {};
  ((window.DISPATCH_SEED || {}).equipment || []).forEach(function (e) { seedTags[e.id] = e.tag; });
  var used = {};
  (state.equipment || []).forEach(function (e) { if (e.tag) used[e.tag] = true; });
  (state.equipment || []).forEach(function (e) {
    if (e.tag) return;
    var t = seedTags[e.id] && !used[seedTags[e.id]] ? seedTags[e.id] : nextEquipTag(state.equipment);
    e.tag = t; used[t] = true; changed = true;
  });
  return changed;
}
// "eq-101", "EQ 101", "101" and the item id all find EQ-101.
function normCode(s) { return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
// Phone digits only, for matching repeat and flagged callers.
function phoneKey(p) { return String(p || "").replace(/\D/g, ""); }
// Call timeline (2026-11-29): each call keeps its own list of events
// ({at, by, text}). Calls saved before this get a timeline rebuilt
// from what the record already shows (created, responders, on scene,
// closed), so nothing starts blank.
function deriveCallEvents(c) {
  var ev = [];
  if (c.createdAt) ev.push({ at: c.createdAt, by: null, text: c.status === "draft" ? "Saved as a draft" : "Call put out" + (c.urgent ? " as urgent" : "") });
  (c.responders || []).forEach(function (r) {
    var u = (Store.state && Store.user(r.userId)) || null, n = u ? u.name : "A member";
    if (r.at) ev.push({ at: r.at, by: null, text: r.eta === "—" ? n + " added to the call" : n + " responded, ETA " + r.eta });
    if (r.onSceneAt) ev.push({ at: r.onSceneAt, by: null, text: n + " on scene" });
  });
  if (c.closedAt) ev.push({ at: c.closedAt, by: null, text: "Closed: " + outcomeLabel(c.outcome) });
  ev.sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); });
  return ev;
}
// Loans (2026-11-29, owner's yes): two states, Out and Returned, plus
// whether collateral was collected. Older five-step loans map across.
var LOAN_OLD = { "created": "out", "released": "out", "picked-up": "out", "returned": "returned", "closed": "returned" };
// One place for every load-time repair, used by load, import and seed.
// Maps links (UX review R3, 2026-11-30): only https links on Google or
// Apple Maps hosts are kept. Anything else (a javascript: link, another
// site) is refused on save and dropped on load or import, so Navigate
// can never run code or send a responder somewhere else.
function isSafeMapsLink(u) {
  if (!u) return true;
  var url; try { url = new URL(String(u).trim()); } catch (e) { return false; }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
  var h = url.hostname.toLowerCase();
  if (h === "maps.apple.com" || h === "maps.app.goo.gl" || h === "goo.gl") return h !== "goo.gl" || /^\/maps\//.test(url.pathname);
  // google.com, google.co.uk, google.ca … with /maps, or maps.google.*
  if (/^(www\.)?google\.[a-z.]{2,6}$/.test(h)) return /^\/maps(\/|$|\?)/.test(url.pathname + (url.search ? "?" : ""));
  return /^maps\.google\.[a-z.]{2,6}$/.test(h);
}
var MAPS_LINK_ERROR = "The Maps link must be a Google Maps or Apple Maps link starting with https://. Leave it empty if you don't have one.";
// Navigate goes to the Maps link, then the coordinates, then the address.
function coordsQuery(s) {
  var m = String(s || "").match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if (!m) return "";
  var lat = +m[1], lng = +m[2];
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? lat + "," + lng : "";
}
function navUrl(c) {
  if (c.mapsLink && isSafeMapsLink(c.mapsLink)) return c.mapsLink;
  var q = coordsQuery(c.coordinates) || c.address;
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
}
function migrateState(state) {
  var changed = backfillSeedUnits(state);
  if (backfillEquipTags(state)) changed = true;
  if (!Array.isArray(state.flaggedCallers)) { state.flaggedCallers = []; changed = true; }
  state.flaggedCallers.forEach(function (f) { if (!f.category) { f.category = "other"; changed = true; } });
  if (!Array.isArray(state.flagLog)) { state.flagLog = []; changed = true; }
  if (!Array.isArray(state.callerViews)) { state.callerViews = []; changed = true; }
  // No more "forever" grants (2026-11-30): an old one now runs out a
  // week after it was approved, the longest choice left.
  (state.hiddenRequests || []).forEach(function (r) {
    if (r.status === "approved" && !r.expiresAt) {
      var base = new Date(r.approvedAt || Date.now()); if (!isFinite(base)) base = new Date();
      r.durationMinutes = 7 * 24 * 60; r.expiresAt = new Date(base.getTime() + 7 * 24 * 3600000).toISOString(); changed = true;
    }
  });
  if (!state.addressNotes || typeof state.addressNotes !== "object") { state.addressNotes = {}; changed = true; }
  var prev = Store.state; Store.state = state;
  (state.calls || []).forEach(function (c) {
    if (!Array.isArray(c.events)) { c.events = deriveCallEvents(c); changed = true; }
    if (c.mapsLink && !isSafeMapsLink(c.mapsLink)) { c.mapsLink = ""; changed = true; }
    if (c.vehicleColor === undefined) { c.vehicleColor = ""; changed = true; }
    if (c.plate === undefined) { c.plate = ""; changed = true; }
    if (!Array.isArray(c.lentPending)) { c.lentPending = []; changed = true; }
  });
  Store.state = prev || state;
  (state.loans || []).forEach(function (l) {
    if (LOAN_OLD[l.status]) { l.status = LOAN_OLD[l.status]; changed = true; }
    if (l.collateralCollected === undefined) { l.collateralCollected = false; l.collateralNote = ""; changed = true; }
  });
  return changed;
}
var Store = {
  state: null,
  load: function () {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        this.state = JSON.parse(raw);
        // Normalise state saved before dismissedAlerts existed.
        if (!Array.isArray(this.state.dismissedAlerts)) this.state.dismissedAlerts = [];
        // Repair persisted state: drop backup alerts whose call no
        // longer needs backup (e.g. cleared before this fix shipped).
        var self = this;
        this.state.alerts = (this.state.alerts || []).filter(function (a) {
          if (a.kind !== "backup") return true;
          var c = self.call(a.callId);
          return c && c.status === "open" && c.backupNeeded;
        });
        // Backfill unit codes for seed members whose stored records
        // predate the unit field (pass 5): a stored record with NO
        // `unit` property gets its seed code; a stored empty string
        // (deliberately cleared) is left alone.
        if (migrateState(this.state)) this.save();
        return;
      }
    } catch (e) { /* corrupted storage: fall through to seed */ }
    this.state = freshSeed(); migrateState(this.state);
    this.save();
  },
  // Appearance (Auto / Light / Dark) is a device preference, not demo
  // data: it lives under its own key so Reset / Clear keep it.
  appearance: function () { try { var v = localStorage.getItem(LS_KEY + "-appearance"); return v === "light" || v === "dark" ? v : "auto"; } catch (e) { return "auto"; } },
  setAppearance: function (v) {
    if (v !== "light" && v !== "dark") v = "auto";
    try { if (v === "auto") localStorage.removeItem(LS_KEY + "-appearance"); else localStorage.setItem(LS_KEY + "-appearance", v); } catch (e) { /* storage blocked: applies until reload */ }
    applyAppearance(v);
    return { ok: true, appearance: v };
  },
  save: function () { try { localStorage.setItem(LS_KEY, JSON.stringify(this.state)); } catch (e) { toastErr("Could not save (storage full or blocked)."); } },
  resetToSeed: function () { this.state = freshSeed(); migrateState(this.state); this.save(); },
  // Clear all user-entered data: blank slate (calls, equipment, fleet,
  // addresses, loans, requests, alerts all gone). Users stay so the
  // role switcher still works; call natures reset to the seed list.
  clearMyData: function () {
    var s = this.state;
    s.calls = []; s.equipment = []; s.fleet = []; s.loans = [];
    s.savedAddresses = []; s.excludedAddresses = [];
    s.hiddenRequests = []; s.alerts = []; s.activityLog = [];
    s.flaggedCallers = []; s.flagLog = []; s.callerViews = []; s.addressNotes = {};
    s.dismissedAlerts = [];
    s.usedKeys = []; s.nextIncident = 1001;
    s.callNatures = clone(window.DISPATCH_SEED.callNatures);
    this.save();
  },
  // Export (UX review R4, 2026-11-30): the file holds only what this
  // person may see. Caller name and phone are left out of every call
  // they can't see the caller on, and so are caller flags; members'
  // files also leave out address notes and other members' requests.
  exportJSON: function () {
    var me = this.me(), self = this;
    var out = clone(this.state);
    if (!me) return JSON.stringify(out, null, 2);
    var seen = {}, seenNames = {}, hiddenNames = [], hiddenCalls = {};
    out.calls.forEach(function (c) {
      var orig = self.call(c.id);
      if (orig && self.canSeeCaller(orig, me.id)) { seen[phoneKey(c.callerPhone)] = true; seenNames[c.callerName] = true; return; }
      if (c.callerName) hiddenNames.push(c.callerName);
      hiddenCalls[c.id] = true;
      c.callerName = ""; c.callerPhone = ""; c.callerHidden = true;
    });
    // A hidden caller's name can also sit in a timeline line or the
    // activity log (loans are to the caller); blank it there too.
    var scrub = function (t) { hiddenNames.forEach(function (n) { if (n && !seenNames[n]) t = t.split(n).join("(caller)"); }); return t; };
    out.calls.forEach(function (c) { (c.events || []).forEach(function (e) { e.text = scrub(e.text); }); });
    (out.activityLog || []).forEach(function (l) { l.text = scrub(l.text); });
    (out.loans || []).forEach(function (l) { if (hiddenCalls[l.callId]) l.borrower = ""; });
    out.flaggedCallers = (out.flaggedCallers || []).filter(function (f) { return seen[f.phone]; });
    out.flagLog = (out.flagLog || []).filter(function (f) { return seen[f.phone]; });
    if (me.role === "member") {
      out.callerViews = [];
      out.addressNotes = {};
      out.calls = out.calls.filter(function (c) { return c.status !== "draft"; });
      out.hiddenRequests = (out.hiddenRequests || []).filter(function (r) { return r.requesterId === me.id; });
    }
    return JSON.stringify(out, null, 2);
  },
  importJSON: function (text) {
    var data;
    try { data = JSON.parse(text); } catch (e) { return { ok: false, error: "That file is not valid JSON." }; }
    if (!data || !Array.isArray(data.users) || !Array.isArray(data.calls) || !Array.isArray(data.equipment)) {
      return { ok: false, error: "That file does not look like Dispatch MVP data (missing users, calls or equipment)." };
    }
    if (!data.currentUserId || !data.users.some(function (u) { return u.id === data.currentUserId; })) {
      data.currentUserId = data.users.length ? data.users[0].id : "u-disp";
    }
    data.usedKeys = data.usedKeys || [];
    migrateState(data); // same repairs as Store.load
    this.state = data; this.save();
    return { ok: true };
  },
  log: function (text) { this.state.activityLog.unshift({ at: nowISO(), text: text }); },
  // Add a line to one call's timeline (by = who did it).
  ev: function (c, text, by) {
    if (!c) return;
    if (!Array.isArray(c.events)) c.events = [];
    c.events.push({ at: nowISO(), by: by === undefined ? this.me().id : by, text: text });
  },
  user: function (id) { return this.state.users.find(function (u) { return u.id === id; }); },
  me: function () { return this.user(this.state.currentUserId) || this.state.users[0]; },
  call: function (id) { return this.state.calls.find(function (c) { return c.id === id; }); },
  item: function (id) { return this.state.equipment.find(function (e) { return e.id === id; }); },
  // Find one item by what was typed or scanned: its item number
  // (any case, with or without "EQ-" and spaces) or its id.
  itemByCode: function (code) {
    var n = normCode(code); if (!n) return null;
    return this.state.equipment.find(function (e) {
      var t = normCode(e.tag);
      return t === n || t === "EQ" + n || normCode(e.id) === n;
    }) || null;
  },

  /* ----- permissions (decided rules; UI-enforced only in this prototype) ----- */
  can: function (action) {
    var me = this.me();
    var r = me.role, inv = !!me.inventoryManager;
    switch (action) {
      case "create-call": case "put-out": case "close": case "reopen": case "unassign": case "assign":
      case "approve-hidden": case "backup": return r === "dispatcher" || r === "coordinator";
      // Dispatchers go out on calls too (owner, 2026-11-30).
      case "respond": return r === "member" || r === "coordinator" || r === "dispatcher";
      case "manage-members": case "manage-natures": case "manage-fleet":
      case "manage-addresses": case "reports": case "org-dashboard":
        return r === "coordinator" || r === "super-admin";
      case "manage-inventory": return inv || r === "coordinator" || r === "super-admin";
      case "data-reset": case "data-import": return r === "coordinator" || r === "super-admin";
      default: return false;
    }
  },
  isResponding: function (call, userId) { return call.responders.some(function (x) { return x.userId === userId; }); },
  activeGrant: function (callId, userId) {
    var now = Date.now();
    return this.state.hiddenRequests.find(function (g) {
      return g.callId === callId && g.requesterId === userId && g.status === "approved" &&
        (!g.expiresAt || new Date(g.expiresAt).getTime() > now);
    }) || null;
  },
  // Caller name/phone visible to: dispatcher/coordinator always; a
  // member who responded to the call — open OR closed (OWNER REVERSAL
  // 2026-11-17: supersedes the 2026-11-17 judgment call that hid the
  // caller from past responders on closed calls); anyone else only
  // with an unexpired approved grant. Super admin (admin-only) does
  // NOT see caller details.
  canSeeCaller: function (call, userId) {
    var me = this.user(userId); if (!me) return false;
    if (me.role === "dispatcher" || me.role === "coordinator") return true;
    if (me.role === "member" && this.isResponding(call, userId)) return true;
    if (this.activeGrant(call.id, userId)) return true;
    return false;
  },
  alertTargets: function () { return this.state.users.filter(function (u) { return u.role !== "super-admin"; }); },
  // Fix 4 (v2 test, Finding 4): who a backup request actually alerts —
  // everyone in the chapter except super admin (alertTargets). The call
  // detail names the people; the banner names their roles instead
  // (names don't fit the one-line banner). Both are computed from
  // alertTargets, so the wording can never drift from who is actually
  // alerted.
  backupRecipientNames: function () {
    return this.alertTargets().map(function (u) { return u.name; });
  },
  backupRecipientRoles: function () {
    var roles = [];
    this.alertTargets().forEach(function (u) { if (roles.indexOf(u.role) === -1) roles.push(u.role); });
    return roles;
  },

  /* ----- calls ----- */
  createCall: function (data, idemKey) {
    if (idemKey && this.state.usedKeys.indexOf(idemKey) !== -1) {
      var existing = this.state.calls.find(function (c) { return c.idemKey === idemKey; });
      if (existing) return { ok: true, duplicate: true, call: existing };
    }
    var e1 = callRequiredError(data); if (e1) return { ok: false, error: e1 };
    var pe = phoneError(data); if (pe) return { ok: false, error: pe };
    if (!isSafeMapsLink(data.mapsLink)) return { ok: false, error: MAPS_LINK_ERROR };
    var call = {
      id: uid("c"), incident: "INC-" + (this.state.nextIncident++),
      nature: data.nature, status: data.status || "open",
      address: data.address, crossStreets: data.crossStreets || "", vehicle: data.vehicle || "",
      vehicleColor: data.vehicleColor || "", plate: data.plate || "",
      callerName: data.callerName, callerPhone: data.callerPhone,
      notes: data.notes || "", coordinates: data.coordinates || "", mapsLink: data.mapsLink || "",
      urgent: !!data.urgent, notify: data.notify !== false,
      createdAt: nowISO(), closedAt: null, outcome: null,
      responders: [], backupNeeded: false, equipmentOut: [], lentPending: [], idemKey: idemKey || null, events: []
    };
    this.ev(call, call.status === "draft" ? "Saved as a draft" : "Call put out" + (call.urgent ? " as urgent" : (call.notify ? "" : " without an alert")));
    this.state.calls.unshift(call);
    if (idemKey) this.state.usedKeys.push(idemKey);
    if (data.saveAddress && data.address && this.state.savedAddresses.indexOf(data.address) === -1) this.state.savedAddresses.push(data.address);
    this.log(call.incident + " created by " + this.me().name + (call.status === "draft" ? " (draft)" : ""));
    if (call.status === "open" && call.notify) {
      this.state.alerts.unshift({ id: uid("a"), callId: call.id, kind: "call", urgent: call.urgent,
        text: (call.urgent ? "URGENT call " : "New call ") + call.incident + ": " + call.nature + " at " + locText(call), at: nowISO() });
    }
    this.save();
    return { ok: true, call: call };
  },
  // Nudge (2026-11-30, owner's yes to idea G6): when nobody has
  // responded, a dispatcher or coordinator can send the alert again.
  // In this prototype the alert is recorded like any other; nothing
  // leaves the device.
  resendAlert: function (callId) {
    var c = this.call(callId); if (!c || c.status !== "open") return { ok: false, error: "Only an open call can be alerted." };
    if (!this.can("create-call")) return { ok: false, error: "Only a dispatcher or coordinator can send the alert again." };
    if (c.responders.length) return { ok: false, error: "Someone is already responding to " + c.incident + "." };
    var again = c.notify !== false || !!c.alertAgainAt;
    this.state.alerts.unshift({ id: uid("a"), callId: c.id, kind: "call", urgent: c.urgent,
      text: "Still needs a responder: " + c.incident + ": " + c.nature + " at " + locText(c), at: nowISO() });
    c.alertAgainAt = nowISO(); c.alertAgainCount = (c.alertAgainCount || 0) + 1;
    this.ev(c, again ? "Alert sent again" : "Alert sent");
    this.log(c.incident + (again ? " alert sent again by " : " alert sent by ") + this.me().name); this.save();
    return { ok: true, again: again };
  },
  putOutDraft: function (callId) {
    var c = this.call(callId); if (!c || c.status !== "draft") return { ok: false, error: "That call is not a draft." };
    c.status = "open";
    if (c.notify) this.state.alerts.unshift({ id: uid("a"), callId: c.id, kind: "call", urgent: c.urgent,
      text: "New call " + c.incident + ": " + c.nature + " at " + locText(c), at: nowISO() });
    this.ev(c, "Draft put out");
    this.log(c.incident + " put out by " + this.me().name); this.save();
    return { ok: true };
  },
  deleteDraft: function (callId) {
    var i = this.state.calls.findIndex(function (c) { return c.id === callId && c.status === "draft"; });
    if (i === -1) return { ok: false, error: "Only a draft can be deleted." };
    var inc = this.state.calls[i].incident;
    this.state.calls.splice(i, 1);
    this.log(inc + " draft deleted by " + this.me().name); this.save();
    return { ok: true };
  },
  // Edit a draft in place (same validation as createCall). Status can
  // stay "draft" or move to "open" (put out — sends the normal alert).
  // Never creates a second call.
  updateDraft: function (callId, data, status) {
    var c = this.call(callId);
    if (!c || c.status !== "draft") return { ok: false, error: "Only a draft can be edited." };
    var e2 = callRequiredError(data);
    if (e2) return { ok: false, error: e2 };
    var pe2 = phoneError(data); if (pe2) return { ok: false, error: pe2 };
    if (!isSafeMapsLink(data.mapsLink)) return { ok: false, error: MAPS_LINK_ERROR };
    c.nature = data.nature; c.address = data.address; c.crossStreets = data.crossStreets || ""; c.vehicle = data.vehicle || "";
    c.vehicleColor = data.vehicleColor || ""; c.plate = data.plate || "";
    c.callerName = data.callerName; c.callerPhone = data.callerPhone;
    c.notes = data.notes || ""; c.coordinates = data.coordinates || ""; c.mapsLink = data.mapsLink || "";
    c.urgent = !!data.urgent; c.notify = data.notify !== false;
    if (data.saveAddress && data.address && this.state.savedAddresses.indexOf(data.address) === -1) this.state.savedAddresses.push(data.address);
    if (status === "open") {
      c.status = "open";
      if (c.notify) this.state.alerts.unshift({ id: uid("a"), callId: c.id, kind: "call", urgent: c.urgent,
        text: "New call " + c.incident + ": " + c.nature + " at " + locText(c), at: nowISO() });
      this.ev(c, "Draft edited and put out");
      this.log(c.incident + " edited and put out by " + this.me().name);
    } else {
      this.ev(c, "Draft edited");
      this.log(c.incident + " draft edited by " + this.me().name);
    }
    this.save();
    return { ok: true, call: c };
  },
  // Edit a call that is already out, open or closed (2026-11-29, owner:
  // "make it editable for dispatchers"). Same checks as a new call; the
  // timeline lists what changed. Making an open call urgent sends an
  // urgent alert; other edits alert no one.
  updateCall: function (callId, data) {
    var c = this.call(callId);
    if (!c || (c.status !== "open" && c.status !== "closed")) return { ok: false, error: "Only a call that is out can be edited here." };
    if (!this.can("create-call")) return { ok: false, error: "Only a dispatcher or coordinator can edit a call." };
    var e2 = callRequiredError(data);
    if (e2) return { ok: false, error: e2 };
    var pe3 = phoneError(data); if (pe3) return { ok: false, error: pe3 };
    if (!isSafeMapsLink(data.mapsLink)) return { ok: false, error: MAPS_LINK_ERROR };
    var FIELDS = [["nature", "call nature"], ["address", "address"], ["crossStreets", "cross streets"], ["vehicle", "vehicle"],
      ["vehicleColor", "colour"], ["plate", "plate"], ["callerName", "caller name"], ["callerPhone", "callback number"],
      ["notes", "notes"], ["coordinates", "coordinates"], ["mapsLink", "maps link"]];
    var changed = [];
    FIELDS.forEach(function (f) { var v = data[f[0]] || ""; if ((c[f[0]] || "") !== v) { c[f[0]] = v; changed.push(f[1]); } });
    var wasUrgent = !!c.urgent, nowUrgent = !!data.urgent;
    if (wasUrgent !== nowUrgent) { c.urgent = nowUrgent; changed.push(nowUrgent ? "made urgent" : "no longer urgent"); }
    if (!changed.length) return { ok: true, call: c, unchanged: true };
    if (nowUrgent && !wasUrgent && c.status === "open") {
      this.state.alerts.unshift({ id: uid("a"), callId: c.id, kind: "call", urgent: true,
        text: "Now URGENT: " + c.incident + ": " + c.nature + " at " + locText(c), at: nowISO() });
    }
    if (data.saveAddress && c.address && this.state.savedAddresses.indexOf(c.address) === -1) this.state.savedAddresses.push(c.address);
    var list = changed.join(", ");
    this.ev(c, "Edited: " + list);
    this.log(c.incident + " edited by " + this.me().name + " (" + list + ")"); this.save();
    return { ok: true, call: c, changed: changed };
  },
  respond: function (callId, eta) {
    var c = this.call(callId); if (!c) return { ok: false, error: "Call not found." };
    if (c.status !== "open") return { ok: false, error: "Only an open call can be responded to." };
    var parsed = parseETA(eta);
    if (!parsed) return { ok: false, error: "Enter an ETA like 15 min or 1h 30m." };
    if (this.isResponding(c, this.me().id)) return { ok: false, error: "You are already responding to this call." };
    c.responders.push({ userId: this.me().id, eta: parsed, at: nowISO() });
    this.ev(c, this.me().name + " responded, ETA " + parsed);
    this.log(this.me().name + " responded to " + c.incident + " (ETA " + parsed + ")"); this.save();
    return { ok: true };
  },
  unassign: function (callId, userId) {
    var c = this.call(callId); if (!c) return { ok: false, error: "Call not found." };
    var i = c.responders.findIndex(function (r) { return r.userId === userId; });
    if (i === -1) return { ok: false, error: "That member is not responding to this call." };
    c.responders.splice(i, 1);
    this.ev(c, this.user(userId).name + " taken off the call");
    this.log(this.user(userId).name + " unassigned from " + c.incident + " by " + this.me().name); this.save();
    return { ok: true };
  },
  // On scene (added 2026-11-25, owner asked for it): a responder marks
  // that they have arrived; a dispatcher/coordinator can mark any
  // responder. Undo clears it. UI-enforced only, like every rule here.
  setOnScene: function (callId, userId, on) {
    var c = this.call(callId); if (!c) return { ok: false, error: "Call not found." };
    if (c.status !== "open") return { ok: false, error: "Only an open call can be marked on scene." };
    var r = c.responders.find(function (x) { return x.userId === userId; });
    if (!r) return { ok: false, error: "That member is not responding to this call." };
    if (userId !== this.me().id && !this.can("assign")) return { ok: false, error: "Only the responder or a dispatcher can change on-scene status." };
    var name = this.user(userId).name;
    if (on) {
      if (r.onSceneAt) return { ok: false, error: name + " is already marked on scene." };
      r.onSceneAt = nowISO();
      this.ev(c, name + " on scene");
      this.log(name + " on scene at " + c.incident + (userId === this.me().id ? "" : " (marked by " + this.me().name + ")"));
    } else {
      if (!r.onSceneAt) return { ok: false, error: name + " is not marked on scene." };
      delete r.onSceneAt;
      this.ev(c, name + " no longer on scene");
      this.log(name + " no longer on scene at " + c.incident + " (by " + this.me().name + ")");
    }
    this.save();
    return { ok: true };
  },
  // Dispatcher/coordinator assigns a member to an open call (the card's
  // "Add" segment). No duplicate assignment; ETA is "—" — dispatcher-
  // assigned, ETA unknown. Undo is the existing unassign (dispatcher).
  assign: function (callId, userId) {
    var c = this.call(callId); if (!c) return { ok: false, error: "Call not found." };
    if (c.status !== "open") return { ok: false, error: "Only an open call can have a member assigned." };
    if (!this.can("assign")) return { ok: false, error: "Only a dispatcher or coordinator can assign a member." };
    var u = this.user(userId); if (!u) return { ok: false, error: "Member not found." };
    if (u.role !== "member" && u.role !== "coordinator") return { ok: false, error: "Only members and coordinators can be assigned to a call." };
    if (this.isResponding(c, userId)) return { ok: false, error: u.name + " is already responding to this call." };
    c.responders.push({ userId: userId, eta: "—", at: nowISO() });
    this.ev(c, u.name + " added to the call");
    this.log(u.name + " assigned to " + c.incident + " by " + this.me().name + " (ETA —)"); this.save();
    return { ok: true };
  },
  requestBackup: function (callId) {
    var c = this.call(callId); if (!c || c.status !== "open") return { ok: false, error: "Only an open call can need backup." };
    if (c.backupNeeded) return { ok: false, error: "Backup is already requested on this call." };
    c.backupNeeded = true;
    // Drop any stale backup alert for this call before adding the new one.
    this.state.alerts = this.state.alerts.filter(function (a) { return !(a.kind === "backup" && a.callId === c.id); });
    this.state.alerts.unshift({ id: uid("a"), callId: c.id, kind: "backup", urgent: c.urgent,
      text: "BACKUP NEEDED on " + c.incident + ": " + c.nature + " at " + locText(c), at: nowISO() });
    this.ev(c, "Backup requested");
    this.log("Backup requested on " + c.incident + " by " + this.me().name); this.save();
    return { ok: true };
  },
  clearBackup: function (callId) {
    var c = this.call(callId); if (!c) return { ok: false, error: "Call not found." };
    c.backupNeeded = false;
    // Clearing backup removes the matching alert — the banner must
    // never keep saying BACKUP NEEDED after the call says Not needed.
    this.state.alerts = this.state.alerts.filter(function (a) { return !(a.kind === "backup" && a.callId === callId); });
    if (c.backupNeeded === false) this.ev(c, "Backup no longer needed");
    this.log("Backup cleared on " + c.incident + " by " + this.me().name); this.save();
    return { ok: true };
  },
  closeCall: function (callId, outcome) {
    var c = this.call(callId); if (!c) return { ok: false, error: "Call not found." };
    if (c.status !== "open") return { ok: false, error: "Only an open call can be closed." };
    if (OUTCOMES.indexOf(outcome) === -1) return { ok: false, error: "Pick one of the seven close outcomes." };
    if (c.equipmentOut.length) {
      var names = c.equipmentOut.map(function (id) { var it = Store.item(id); return it ? equipLabel(it) : id; }).join(", ");
      return { ok: false, error: "Equipment must be returned before closing: " + names };
    }
    c.status = "closed"; c.outcome = outcome; c.closedAt = nowISO();
    // Q1 (owner decision 2026-11-23, Option A): stash whether backup
    // was needed so reopenCall can restore it — closing itself still
    // clears the flag and the alerts (D2, pass 5).
    c.backupWasNeeded = c.backupNeeded; c.backupNeeded = false;
    // Lent items (2026-12-05) were picked for this call but never
    // loaned, so closing just drops the list — the items stay in
    // stock. Reopening does not bring the list back.
    c.lentPending = [];
    // Closing clears the call's alerts: its backup alert AND its
    // new-call notification — the banner must never keep surfacing a
    // call that is already closed (D2, pass 5).
    this.state.alerts = this.state.alerts.filter(function (a) { return a.callId !== callId; });
    this.ev(c, "Closed: " + outcomeLabel(outcome));
    this.log(c.incident + " closed as " + outcomeLabel(outcome) + " by " + this.me().name); this.save();
    return { ok: true };
  },
  reopenCall: function (callId) {
    var c = this.call(callId); if (!c || c.status !== "closed") return { ok: false, error: "Only a closed call can be reopened." };
    c.status = "open"; c.outcome = null; c.closedAt = null; // responders, assignments and equipment stay as they were
    // Q1 (owner decision 2026-11-23, Option A): reopening restores the
    // backup request too. closeCall stashed it in backupWasNeeded; the
    // flag is set back and the backup alert is re-created (same shape
    // as requestBackup) so the banner shows it again. The banner only
    // renders a backup alert while its call is open and needs backup,
    // so a closed call still never surfaces there (D2 untouched).
    if (c.backupWasNeeded) {
      c.backupWasNeeded = false;
      c.backupNeeded = true;
      this.state.alerts = this.state.alerts.filter(function (a) { return !(a.kind === "backup" && a.callId === c.id); });
      this.state.alerts.unshift({ id: uid("a"), callId: c.id, kind: "backup", urgent: c.urgent,
        text: "BACKUP NEEDED on " + c.incident + ": " + c.nature + " at " + locText(c), at: nowISO() });
      this.ev(c, "Backup request restored");
      this.log("Backup request restored on " + c.incident + " on reopen by " + this.me().name);
    }
    this.ev(c, "Reopened");
    this.log(c.incident + " reopened by " + this.me().name); this.save();
    return { ok: true };
  },
  // One-tap close as Corrected (the brief's one-tap "correct" option).
  // Same rules as closeCall: equipment out blocks it.
  closeCorrect: function (callId) {
    return this.closeCall(callId, "Corrected");
  },
  requestHidden: function (callId, fields) {
    var c = this.call(callId); if (!c) return { ok: false, error: "Call not found." };
    var existing = this.state.hiddenRequests.find(function (r) { return r.callId === callId && r.requesterId === Store.me().id && r.status === "pending"; });
    if (existing) return { ok: false, error: "You already have a pending request for this call." };
    var req = { id: uid("r"), callId: callId, requesterId: this.me().id, fields: fields, status: "pending",
      durationMinutes: null, approvedBy: null, approvedAt: null, expiresAt: null };
    this.state.hiddenRequests.unshift(req);
    this.log(this.me().name + " requested hidden data (" + fields.join(", ") + ") for " + c.incident); this.save();
    return { ok: true, req: req };
  },
  approveHidden: function (reqId, durationMinutes) {
    var r = this.state.hiddenRequests.find(function (x) { return x.id === reqId; });
    if (!r || r.status !== "pending") return { ok: false, error: "That request is not pending." };
    durationMinutes = parseInt(durationMinutes, 10);
    if (DURATIONS.indexOf(durationMinutes) < 0) return { ok: false, error: "Pick how long the grant lasts." };
    r.status = "approved"; r.approvedBy = this.me().id; r.approvedAt = nowISO();
    r.durationMinutes = durationMinutes;
    r.expiresAt = new Date(Date.now() + durationMinutes * 60000).toISOString();
    var c = this.call(r.callId);
    this.log("Hidden-data request for " + (c ? c.incident : r.callId) + " approved by " + this.me().name +
      " (" + DURATION_LABELS[durationMinutes] + ")");
    // Tell the member who asked (UX review W14): a banner line only
    // they see. It can be dismissed like any other banner line.
    this.state.alerts.unshift({ id: uid("a"), callId: r.callId, kind: "request", userId: r.requesterId, urgent: false,
      // Short enough for the one-line banner on a phone.
      text: "Approved: " + (c ? c.incident : "your") + " caller" +
        ", until " + new Date(r.expiresAt).toLocaleString([], durationMinutes >= 1440 ? { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" } : { hour: "numeric", minute: "2-digit" }),
      at: nowISO() });
    this.save();
    return { ok: true };
  },
  denyHidden: function (reqId) {
    var r = this.state.hiddenRequests.find(function (x) { return x.id === reqId; });
    if (!r || r.status !== "pending") return { ok: false, error: "That request is not pending." };
    r.status = "denied";
    var c = this.call(r.callId);
    this.state.alerts.unshift({ id: uid("a"), callId: r.callId, kind: "request", userId: r.requesterId, urgent: false,
      text: "Denied: " + (c ? c.incident : "your") + " caller request", at: nowISO() });
    this.save(); return { ok: true };
  },

  /* ----- equipment & loans ----- */
  // Return every item out on a call (used by Return and close).
  returnAllEquipment: function (callId) {
    var c = this.call(callId); if (!c) return { ok: false, error: "Call not found." };
    var self = this;
    c.equipmentOut.slice().forEach(function (id) { self.returnEquipment(id); });
    return { ok: true };
  },
  checkoutEquipment: function (itemId, callId) {
    var it = this.item(itemId); var c = this.call(callId);
    if (!it || !c) return { ok: false, error: "Item or call not found." };
    if (it.status !== "in-stock") return { ok: false, error: it.name + " is not in stock (one active checkout per item)." };
    if (c.status !== "open") return { ok: false, error: "Equipment can only be used on an open call." };
    if (it.kind === "loan-only") return { ok: false, error: it.name + " is loan-only — use the loan flow, not a call checkout." };
    it.status = "out-on-call"; it.callId = c.id; it.checkedOutBy = this.me().id;
    c.equipmentOut.push(it.id);
    this.ev(c, equipLabel(it) + " put on the call");
    this.log((it.tag ? it.tag + " " : "") + it.name + " checked out on " + c.incident + " by " + this.me().name); this.save();
    return { ok: true, item: it };
  },
  returnEquipment: function (itemId) {
    var it = this.item(itemId); if (!it) return { ok: false, error: "Item not found." };
    if (it.status === "in-stock") return { ok: false, error: it.name + " is already in stock." };
    var c = it.callId ? this.call(it.callId) : null;
    if (c) { var i = c.equipmentOut.indexOf(it.id); if (i !== -1) c.equipmentOut.splice(i, 1); this.ev(c, equipLabel(it) + " returned"); }
    it.status = "in-stock"; it.callId = null; it.checkedOutBy = null;
    this.log(it.name + " returned by " + this.me().name); this.save();
    return { ok: true };
  },
  // Lent agreement (owner ask 2026-12-05): a loan item picked in the
  // equipment picker waits on the call (lentPending) until its loan
  // is created from the Lent agreement form on the call sheet. The
  // item itself stays in stock while it waits.
  lendPending: function (callId, itemId) {
    var c = this.call(callId); if (!c) return { ok: false, error: "Call not found." };
    if (c.status !== "open") return { ok: false, error: "Lent items can only be added to an open call." };
    var it = this.item(itemId); if (!it) return { ok: false, error: "Item not found." };
    if (!Array.isArray(c.lentPending)) c.lentPending = [];
    if (c.lentPending.indexOf(it.id) !== -1) return { ok: false, error: equipLabel(it) + " is already waiting to be lent on this call — finish its Lent agreement instead." };
    if (it.kind !== "loan-only") return { ok: false, error: equipLabel(it) + " is call equipment — use Add to put it on this call." };
    if (it.status !== "in-stock") return { ok: false, error: equipLabel(it) + (it.status === "out-on-loan" ? " is out on loan." : " is not in stock.") };
    c.lentPending.push(it.id);
    this.ev(c, equipLabel(it) + " picked to lend to the caller");
    this.log(equipLabel(it) + " picked to lend on " + c.incident + " by " + this.me().name); this.save();
    return { ok: true, item: it };
  },
  removeLentPending: function (callId, itemId) {
    var c = this.call(callId); if (!c) return { ok: false, error: "Call not found." };
    var i = (c.lentPending || []).indexOf(itemId);
    if (i === -1) return { ok: false, error: "That item is not waiting to be lent on this call." };
    var it = this.item(itemId);
    c.lentPending.splice(i, 1);
    this.ev(c, (it ? equipLabel(it) : "A loan item") + " taken off the lent list");
    this.log((it ? equipLabel(it) : "A loan item") + " taken off the lent list on " + c.incident + " by " + this.me().name); this.save();
    return { ok: true, item: it };
  },
  createLoan: function (itemId, callId, borrower, loanAgreed, collateralCollected, collateralNote, dueDate) {
    var it = this.item(itemId); var c = this.call(callId);
    if (!it || !c) return { ok: false, error: "Item or call not found." };
    if (!loanAgreed) return { ok: false, error: "Tick the “loan agreed” checkbox — a loan needs the borrower to agree." };
    if (!borrower || !borrower.trim()) return { ok: false, error: "Enter the borrower's name." };
    if (it.status !== "in-stock") return { ok: false, error: it.name + " is not in stock (one active checkout per item)." };
    if (it.kind !== "loan-only" && it.kind !== "call-only") return { ok: false, error: "Unknown item kind." };
    var due = (dueDate || "").trim();
    if (due && !isDateStr(due)) return { ok: false, error: "Pick a due date, or leave it empty." };
    if (due && due < todayStr()) return { ok: false, error: "The due date can't be in the past." };
    it.status = "out-on-loan"; it.callId = c.id; it.checkedOutBy = this.me().id;
    var note = (collateralNote || "").trim();
    var loan = { id: uid("l"), itemId: it.id, callId: c.id, borrower: borrower.trim(), loanAgreed: true, status: "out", createdAt: nowISO(),
      collateralCollected: !!collateralCollected, collateralNote: note, dueDate: due, returnedAt: null };
    this.state.loans.unshift(loan);
    // A loan made from the call's Lent agreement clears the item's
    // pending entry (2026-12-05) — it is lent now, not waiting.
    if (Array.isArray(c.lentPending)) { var pi = c.lentPending.indexOf(it.id); if (pi !== -1) c.lentPending.splice(pi, 1); }
    this.ev(c, equipLabel(it) + " loaned to " + borrower.trim() + (collateralCollected ? " (collateral collected" + (note ? ": " + note : "") + ")" : " (no collateral)") + (due ? ", due back " + fmtDay(due) : ""));
    this.log("Loan of " + it.name + " to " + borrower.trim() + " created on " + c.incident); this.save();
    return { ok: true, loan: loan };
  },
  // Loan due date (2026-11-30, owner's yes to idea G10): optional;
  // an Out loan past its date shows as Overdue. Empty clears it.
  setLoanDue: function (loanId, dueDate) {
    var loan = this.state.loans.find(function (l) { return l.id === loanId; });
    if (!loan) return { ok: false, error: "Loan not found." };
    if (loan.status !== "out") return { ok: false, error: "That loan is already returned." };
    var due = (dueDate || "").trim();
    if (due && !isDateStr(due)) return { ok: false, error: "Pick a due date, or leave it empty." };
    if (due && due < todayStr()) return { ok: false, error: "The due date can't be in the past." };
    loan.dueDate = due;
    var it = this.item(loan.itemId), c = this.call(loan.callId);
    if (c) this.ev(c, (it ? equipLabel(it) : "Loan") + (due ? " due back " + fmtDay(due) : " due date removed"));
    this.log("Loan of " + (it ? it.name : loan.itemId) + (due ? " due back " + due : " due date removed") + " (" + this.me().name + ")"); this.save();
    return { ok: true };
  },
  // Collateral collected after the loan went out.
  setLoanCollateral: function (loanId, note) {
    var loan = this.state.loans.find(function (l) { return l.id === loanId; });
    if (!loan) return { ok: false, error: "Loan not found." };
    var was = loan.collateralCollected;
    // A returned loan's notes can still be corrected once collateral was taken.
    if (loan.status !== "out" && !was) return { ok: false, error: "That loan is already returned." };
    loan.collateralCollected = true; loan.collateralNote = (note || "").trim();
    var it = this.item(loan.itemId);
    this.ev(this.call(loan.callId), (was ? "Collateral notes updated for " : "Collateral collected for ") + (it ? equipLabel(it) : "a loan") + (loan.collateralNote ? ": " + loan.collateralNote : ""));
    this.log("Collateral collected for the loan to " + loan.borrower + " by " + this.me().name); this.save();
    return { ok: true };
  },
  returnLoan: function (loanId) {
    var loan = this.state.loans.find(function (l) { return l.id === loanId; });
    if (!loan) return { ok: false, error: "Loan not found." };
    if (loan.status !== "out") return { ok: false, error: "That loan is already returned." };
    loan.status = "returned"; loan.returnedAt = nowISO();
    var it = this.item(loan.itemId);
    if (it && it.status === "out-on-loan") { it.status = "in-stock"; it.callId = null; it.checkedOutBy = null; }
    this.ev(this.call(loan.callId), (it ? equipLabel(it) : "Loan item") + " returned from loan by " + loan.borrower);
    this.log((it ? it.name : "Loan item") + " returned from loan by " + loan.borrower + " (marked by " + this.me().name + ")"); this.save();
    return { ok: true, loan: loan };
  },

  /* ----- repeat and flagged callers, address notes (2026-11-29) ----- */
  pastCallsFrom: function (phone, exceptId) {
    var k = phoneKey(phone); if (k.length < 7) return [];
    return this.state.calls.filter(function (c) { return c.id !== exceptId && c.status !== "draft" && phoneKey(c.callerPhone) === k; })
      .sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  },
  callerFlag: function (phone) {
    var k = phoneKey(phone); if (k.length < 7) return null;
    return (this.state.flaggedCallers || []).find(function (f) { return f.phone === k; }) || null;
  },
  // A flag has a category and a note; every add, edit and removal is
  // kept in flagLog so a later reader can see who changed it (UX
  // review R6, 2026-11-30).
  flagCaller: function (phone, note, category) {
    if (!this.can("create-call")) return { ok: false, error: "Only a dispatcher or coordinator can flag a caller." };
    var k = phoneKey(phone); if (k.length < 7) return { ok: false, error: "That call has no valid callback number." };
    if (category === undefined) category = "other";
    if (!FLAG_CATS[category]) return { ok: false, error: "Pick what kind of flag this is." };
    note = (note || "").trim(); if (!note) return { ok: false, error: "Write a short note on why this caller is flagged." };
    var f = this.callerFlag(phone);
    if (f && f.note === note && f.category === category) return { ok: true, unchanged: true };
    var at = nowISO();
    if (f) { f.note = note; f.category = category; f.by = this.me().id; f.at = at; }
    else this.state.flaggedCallers.push({ phone: k, note: note, category: category, by: this.me().id, at: at });
    this.state.flagLog.unshift({ phone: k, action: f ? "edited" : "flagged", category: category, note: note, by: this.me().id, at: at });
    this.log("Caller " + (f ? "flag edited" : "flagged") + " by " + this.me().name); this.save();
    return { ok: true };
  },
  unflagCaller: function (phone) {
    if (!this.can("create-call")) return { ok: false, error: "Only a dispatcher or coordinator can remove a flag." };
    var k = phoneKey(phone);
    var f = this.callerFlag(phone);
    this.state.flaggedCallers = (this.state.flaggedCallers || []).filter(function (x) { return x.phone !== k; });
    if (f) this.state.flagLog.unshift({ phone: k, action: "removed", category: f.category || "other", note: f.note, by: this.me().id, at: nowISO() });
    this.log("Caller flag removed by " + this.me().name); this.save();
    return { ok: true };
  },
  // Access log for caller details (UX review R7, 2026-11-30): one line
  // per person per call, at most every 10 minutes, kept to the latest
  // 500. Only dispatchers and coordinators can read it.
  noteCallerView: function (callId, userId) {
    var list = this.state.callerViews || (this.state.callerViews = []);
    var last = list.find(function (v) { return v.callId === callId && v.userId === userId; });
    if (last && Date.now() - new Date(last.at).getTime() < 10 * 60000) return;
    list.unshift({ callId: callId, userId: userId, at: nowISO() });
    if (list.length > 500) list.length = 500;
    this.save();
  },
  callerViewsFor: function (callId) {
    return (this.state.callerViews || []).filter(function (v) { return v.callId === callId; });
  },
  flagHistory: function (phone) {
    var k = phoneKey(phone); if (k.length < 7) return [];
    return (this.state.flagLog || []).filter(function (e) { return e.phone === k; });
  },
  addressNote: function (addr) { return ((this.state.addressNotes || {})[String(addr || "").trim()] || ""); },
  setAddressNote: function (addr, note) {
    if (!this.can("create-call") && !this.can("manage-addresses")) return { ok: false, error: "Only a dispatcher or coordinator can change address notes." };
    addr = String(addr || "").trim(); if (!addr) return { ok: false, error: "No address." };
    note = (note || "").trim();
    if (!this.state.addressNotes) this.state.addressNotes = {};
    if (note) this.state.addressNotes[addr] = note; else delete this.state.addressNotes[addr];
    this.log("Address note " + (note ? "saved" : "removed") + " for " + addr + " by " + this.me().name); this.save();
    return { ok: true };
  },

  /* ----- manage: members, natures, addresses, fleet, equipment ----- */
  addMember: function (name, phone, role, inventoryManager, unit) {
    if (!name || !name.trim()) return { ok: false, error: "Member name is required." };
    if (["super-admin", "coordinator", "dispatcher", "member"].indexOf(role) === -1) return { ok: false, error: "Pick a valid role." };
    if (phone && phone.trim() && phone.replace(/\D/g, "").length < 7) return { ok: false, error: "Enter a valid phone number (at least 7 digits)." };
    var m = { id: uid("u"), name: name.trim(), phone: phone || "", role: role, inventoryManager: !!inventoryManager, unit: (unit || "").trim() };
    this.state.users.push(m); this.log("Member added: " + m.name + " (" + role + ")"); this.save();
    return { ok: true, member: m };
  },
  editMember: function (id, name, phone, role, inventoryManager, unit) {
    var m = this.user(id); if (!m) return { ok: false, error: "Member not found." };
    if (!name || !name.trim()) return { ok: false, error: "Member name is required." };
    if (phone && phone.trim() && phone.replace(/\D/g, "").length < 7) return { ok: false, error: "Enter a valid phone number (at least 7 digits)." };
    m.name = name.trim(); m.phone = phone || ""; m.role = role; m.inventoryManager = !!inventoryManager; m.unit = (unit || "").trim();
    this.log("Member edited: " + m.name); this.save(); return { ok: true };
  },
  addNature: function (name) {
    if (!name || !name.trim()) return { ok: false, error: "Nature name is required." };
    if (this.state.callNatures.indexOf(name.trim()) !== -1) return { ok: false, error: "That call nature already exists." };
    this.state.callNatures.push(name.trim()); this.save(); return { ok: true };
  },
  editNature: function (oldName, newName) {
    var i = this.state.callNatures.indexOf(oldName);
    if (i === -1 || !newName || !newName.trim()) return { ok: false, error: "Nature not found or new name empty." };
    this.state.callNatures[i] = newName.trim(); this.save(); return { ok: true };
  },
  deleteNature: function (name) {
    if (this.state.calls.some(function (c) { return c.nature === name; })) return { ok: false, error: "Cannot delete “" + name + "” — it is used by an existing call." };
    var i = this.state.callNatures.indexOf(name); if (i === -1) return { ok: false, error: "Nature not found." };
    this.state.callNatures.splice(i, 1); this.save(); return { ok: true };
  },
  moveNature: function (name, dir) {
    var i = this.state.callNatures.indexOf(name); var j = i + dir;
    if (i === -1 || j < 0 || j >= this.state.callNatures.length) return { ok: false, error: "Cannot move that nature further." };
    var t = this.state.callNatures[i]; this.state.callNatures[i] = this.state.callNatures[j]; this.state.callNatures[j] = t;
    this.save(); return { ok: true };
  },
  addAddress: function (addr) {
    if (!addr || !addr.trim()) return { ok: false, error: "Address is required." };
    if (this.state.savedAddresses.indexOf(addr.trim()) !== -1) return { ok: false, error: "That address is already saved." };
    this.state.savedAddresses.push(addr.trim()); this.save(); return { ok: true };
  },
  editAddress: function (oldAddr, newAddr) {
    var i = this.state.savedAddresses.indexOf(oldAddr);
    if (i === -1 || !newAddr || !newAddr.trim()) return { ok: false, error: "Address not found or new address empty." };
    this.state.savedAddresses[i] = newAddr.trim();
    // An address note moves with the address.
    var notes = this.state.addressNotes || {};
    if (notes[oldAddr] && oldAddr !== newAddr.trim()) { notes[newAddr.trim()] = notes[oldAddr]; delete notes[oldAddr]; }
    this.save(); return { ok: true };
  },
  deleteAddress: function (addr) {
    var i = this.state.savedAddresses.indexOf(addr); if (i === -1) return { ok: false, error: "Address not found." };
    this.state.savedAddresses.splice(i, 1); this.save(); return { ok: true };
  },
  excludeAddress: function (addr) {
    addr = String(addr || "").trim(); if (!addr) return { ok: false, error: "Type the address to exclude." };
    if (this.state.excludedAddresses.indexOf(addr) === -1) this.state.excludedAddresses.push(addr);
    this.save(); return { ok: true };
  },
  unexcludeAddress: function (addr) {
    var i = this.state.excludedAddresses.indexOf(addr); if (i !== -1) this.state.excludedAddresses.splice(i, 1);
    this.save(); return { ok: true };
  },
  addVehicle: function (name) {
    if (!name || !name.trim()) return { ok: false, error: "Vehicle name is required." };
    var v = { id: uid("v"), name: name.trim(), active: true };
    this.state.fleet.push(v); this.save(); return { ok: true, vehicle: v };
  },
  renameVehicle: function (id, name) {
    var v = this.state.fleet.find(function (x) { return x.id === id; });
    if (!v || !name || !name.trim()) return { ok: false, error: "Vehicle not found or name empty." };
    v.name = name.trim(); this.save(); return { ok: true };
  },
  toggleVehicle: function (id) {
    var v = this.state.fleet.find(function (x) { return x.id === id; });
    if (!v) return { ok: false, error: "Vehicle not found." };
    v.active = !v.active; this.save(); return { ok: true };
  },
  addEquipment: function (name, kind) {
    if (!name || !name.trim()) return { ok: false, error: "Item name is required." };
    if (kind !== "call-only" && kind !== "loan-only") return { ok: false, error: "Pick call-only or loan-only." };
    var it = { id: uid("e"), tag: nextEquipTag(this.state.equipment), name: name.trim(), kind: kind, status: "in-stock", callId: null, checkedOutBy: null };
    this.state.equipment.push(it); this.save(); return { ok: true, item: it };
  },
  editEquipment: function (id, name, kind, tag) {
    var it = this.item(id); if (!it) return { ok: false, error: "Item not found." };
    if (!name || !name.trim()) return { ok: false, error: "Item name is required." };
    if (tag !== undefined && tag !== null) {
      tag = String(tag).trim().toUpperCase();
      if (!tag) return { ok: false, error: "Item number is required." };
      var clash = this.state.equipment.find(function (e) { return e.id !== id && normCode(e.tag) === normCode(tag); });
      if (clash) return { ok: false, error: "Item number " + tag + " is already used by " + clash.name + "." };
      it.tag = tag;
    }
    it.name = name.trim(); it.kind = kind; this.save(); return { ok: true };
  },

  /* ----- history suggestions (offered, never auto-selected) ----- */
  // Address-history suggestions from past calls: the address of a past
  // call from the same phone number, or a past address the typed text
  // starts. Excluded addresses drive NO history suggestions. Only
  // addresses are ever suggested here — never a call nature or any
  // value from another field (Fix 6: the box used to offer the nature
  // of past calls at this address / phone, e.g. "Flat Tire", under the
  // address field, where it read as an address suggestion).
  historySuggestions: function (address, phone) {
    var s = this.state;
    if (address && s.excludedAddresses.indexOf(address) !== -1) return [];
    var out = [];
    var typed = (address || "").toLowerCase();
    s.calls.forEach(function (c) {
      if (c.status === "draft" || !c.address) return;
      if (s.excludedAddresses.indexOf(c.address) !== -1) return;
      var byPhone = phone && c.callerPhone && c.callerPhone.replace(/\D/g, "") === phone.replace(/\D/g, "");
      var byAddr = typed && c.address.toLowerCase().indexOf(typed) === 0 && c.address.toLowerCase() !== typed;
      if ((byAddr || byPhone) && out.indexOf(c.address) === -1) out.push(c.address);
    });
    return out;
  }
};

/* ---------------- UI ---------------- */
var App = { tab: "home", pendingCall: null, idemKey: null, editingDraftId: null, editingCallId: null, bannerAlertIds: [] };

function roleLabel(r) { return {"super-admin":"Super admin","coordinator":"Coordinator","dispatcher":"Dispatcher","member":"Member"}[r] || r; }
function userName(id) { var u = Store.user(id); return u ? esc(u.name) : "—"; }
// Inline SVG icons (no network, no emoji). Used on call cards.
function svg(paths) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + "</svg>"; }
var ICONS = {
  chat: svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
  pin: svg('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'),
  info: svg('<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'),
  phone: svg('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>'),
  clip: svg('<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>'),
  userPlus: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>'),
  bell: svg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),
  check: svg('<polyline points="20 6 9 17 4 12"/>'),
  chev: svg('<polyline points="9 18 15 12 9 6"/>'),
  route: svg('<polygon points="3 11 22 2 13 21 11 13 3 11"/>'),
  edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
  qr: svg('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>'),
  home: svg('<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>'),
  list: svg('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>'),
  plus: svg('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'),
  inbox: svg('<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>'),
  users: svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  wrench: svg('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'),
  chart: svg('<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>'),
  file: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>'),
  clock: svg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'),
  scan: svg('<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><rect x="7" y="7" width="4" height="4"/><rect x="13" y="13" width="4" height="4"/><path d="M13 7h4v4"/><path d="M7 13v4h4"/>'),
  database: svg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>')
};
// Bottom tab bar icons (icons + labels). Keys are tab ids.
var TAB_ICON = { home: "home", calls: "list", new: "plus", requests: "inbox", contacts: "users", manage: "gear", equipment: "wrench", activity: "chart", data: "database" };
// Call card, reference layout: big address + incident/time on top,
// icon-led rows (what / phone / notes), responder pills, then a
// 5-icon action bar — Add, Backup, Close, Call, Maps. Only the
// actions the signed-in role may use are shown (hide, don't disable).
// Town for a call card's side strip (closed cards): the part of the
// address before the state ("100 Main St, Kingston, PA" -> "Kingston").
// Returns "" when no town is parseable — the strip then renders plain.
function townOf(address) {
  var parts = String(address || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
  if (parts.length < 2) return "";
  var last = parts[parts.length - 1];
  var town = /^[A-Za-z]{2}(\s+\d{5}(-\d{4})?)?$/.test(last) ? parts[parts.length - 2] : last;
  if (!town || /^\d/.test(town)) return ""; // a street address is not a town
  return town;
}
// Responder pill label: the member's unit code when they have one
// (owner decision 2026-11-17), otherwise their first name.
function responderLabel(u) {
  if (!u) return "?";
  if (u.unit && u.unit.trim()) return u.unit.trim();
  return u.name.split(" ")[0];
}

// Card colour (open calls only): neutral = open and uncovered,
// red = urgent and uncovered, blue = covered and not urgent,
// red + COVERED badge + blue pills = urgent and covered (urgent wins,
// the blue signal says others are already responding).
// Draft cards are muted gray with a plain gray side strip, no colour.
// Closed cards are blue: blue border, bright blue icons, a bright blue
// side strip carrying the town vertically, white pills with blue text
// (owner's production screenshot, 2026-11-17).
// The whole card is tappable: tapping anywhere on the card body opens
// the call detail (the card itself carries data-action="open-call");
// taps on action-bar buttons/links keep their own behaviour — the
// document click handler ignores link taps that bubble to the card.
function callCard(c) {
  var me = Store.me();
  var isOpen = c.status === "open";
  var responding = Store.isResponding(c, me.id);
  var canSee = Store.canSeeCaller(c, me.id);
  var covered = isOpen && c.responders.length > 0;
  var badges = [];
  if (c.urgent) badges.push('<span class="badge urgent">URGENT</span>');
  if (covered) badges.push('<span class="badge covered">COVERED</span>');
  if (c.backupNeeded) badges.push('<span class="badge backup">BACKUP NEEDED</span>');
  if (c.status === "draft") badges.push('<span class="badge draft">DRAFT</span>');
  if (c.status === "closed") badges.push('<span class="badge closed">CLOSED — ' + esc(outcomeLabel(c.outcome)) + '</span>');
  var time = whenText(c.createdAt);
  // Fix 3 (2026-11-23, v2 Finding 3): the responder's ETA rides on
  // the pill — "PA-05 · 20 min". Dispatcher-assigned members have
  // no ETA (r.eta is "—"), so the absence is explicit: "PA-05 · ETA —".
  // A responder record without an eta field (legacy stored state)
  // reads the same way.
  var pills = c.responders.length
    ? c.responders.map(function (r) {
        var u = Store.user(r.userId);
        if (r.onSceneAt) return '<span class="pill on-scene">' + esc(responderLabel(u)) + " · On scene</span>";
        var etaText = (r.eta && r.eta !== "—") ? r.eta : "ETA —";
        return '<span class="pill">' + esc(responderLabel(u)) + " · " + esc(etaText) + "</span>";
      }).join("")
    : '<span class="pill dim">' + (isOpen || c.status === "draft" ? "No one yet" : "No responders") + "</span>";
  var mapsUrl = navUrl(c);
  var bar = '<div class="card-bar">';
  if (isOpen && Store.can("assign")) {
    bar += '<button class="bar-seg" data-action="add-member" data-id="' + c.id + '" aria-label="Add a member to this call">' + ICONS.userPlus + "<span>Add</span></button>";
  }
  if (isOpen && (Store.can("backup") || responding)) {
    bar += c.backupNeeded
      ? '<button class="bar-seg" data-action="backup-clear" data-id="' + c.id + '" aria-label="Got backup: clear backup needed">' + ICONS.bell + "<span>Got backup</span></button>"
      : '<button class="bar-seg" data-action="backup-request" data-id="' + c.id + '" aria-label="Request backup">' + ICONS.bell + "<span>Backup</span></button>";
  }
  if (isOpen && Store.can("close")) {
    bar += '<button class="bar-seg act-correct" data-action="correct-call" data-id="' + c.id + '" aria-label="Close this call">' + ICONS.check + "<span>Close</span></button>";
  }
  if (canSee && hasPhone(c)) {
    bar += '<a class="bar-seg" href="tel:' + esc(c.callerPhone.replace(/[^0-9+]/g, "")) + '" aria-label="Call the caller back">' + ICONS.phone + "<span>Call</span></a>";
  }
  bar += '<a class="bar-seg" href="' + esc(mapsUrl) + '" target="_blank" rel="noopener" aria-label="Open address in Maps">' + ICONS.route + "<span>Maps</span></a></div>";
  var stateClass = "";
  if (isOpen) {
    if (c.urgent) stateClass = covered ? " card-urgent-covered" : " card-urgent";
    else stateClass = covered ? " card-covered" : " card-neutral";
  } else if (c.status === "draft") stateClass = " card-draft";
  else if (c.status === "closed") stateClass = " card-closed";
  // Side strip (draft/closed only, per the production screenshot):
  // draft = plain light-gray strip, no text; closed = bright blue
  // strip carrying the town vertically (bottom-to-top), plain blue
  // when no town is parseable from the address.
  var strip = "";
  if (c.status === "draft") strip = '<span class="card-strip strip-draft" aria-hidden="true"></span>';
  else if (c.status === "closed") {
    var town = townOf(c.address);
    strip = '<span class="card-strip strip-closed" aria-hidden="true">' + (town ? '<span class="strip-town">' + esc(town) + "</span>" : "") + "</span>";
  }
  // Inline respond control (members only, open call, not already
  // responding): ETA input + Respond button right on the card, no
  // extra screen. Dispatcher/coordinator cards don't get it — they
  // assign, and their respond path stays in the call detail.
  var respondRow = "";
  if (isOpen && me.role === "member" && !responding) {
    respondRow = '<div class="card-respond">' +
      '<label class="card-respond-label" for="eta-' + c.id + '">Minutes away</label>' +
      '<input type="text" class="card-eta" id="eta-' + c.id + '" data-call="' + c.id + '" placeholder="e.g. 15 min" autocomplete="off">' +
      '<button type="button" class="btn small card-respond-btn" data-action="card-respond" data-id="' + c.id + '">Respond</button>' +
      '<div class="card-eta-error" role="alert" hidden></div>' +
      "</div>";
  }
  // The card is a plain <article> (tappable anywhere, and Enter/Space
  // when focused), NOT role="button": a button may not contain the
  // links and buttons of the action bar, and screen readers announced
  // the whole card as one giant button. The chevron is the real,
  // labelled open button.
  return '<article class="card call-card' + stateClass + (c.backupNeeded ? " backup" : "") + '" data-action="open-call" data-id="' + c.id + '" tabindex="0" aria-label="' + esc(c.incident) + ' — ' + esc(c.nature) + '">' + strip +
    '<div class="card-head"><div class="card-addr"><span class="pin">' + ICONS.pin + "</span>" + esc(locText(c)) + (c.crossStreets ? '<span class="card-xst">' + esc(c.crossStreets) + "</span>" : "") + '</div>' +
    '<div class="card-inc">' + esc(c.incident) + '<span class="time">' + esc(time) + "</span></div>" +
    '<button type="button" class="card-chev" data-action="open-call" data-id="' + c.id + '" aria-label="Open ' + esc(c.incident) + ' — ' + esc(c.nature) + '">' + ICONS.chev + "</button></div>" +
    (badges.length ? '<div class="badges">' + badges.join(" ") + "</div>" : "") +
    '<div class="card-row"><span class="ic">' + ICONS.info + '</span><span class="val"><strong>' + esc(c.nature) + "</strong>" +
    (c.vehicle ? ' · <span class="veh">' + esc([c.vehicleColor, c.vehicle].filter(Boolean).join(" ")) + "</span>" : "") + "</span></div>" +
    (canSee
      ? '<div class="card-row"><span class="ic">' + ICONS.phone + '</span><span class="val"><strong>' + esc(callerText(c)) + "</strong> — " + (hasPhone(c) ? '<a href="tel:' + esc(c.callerPhone.replace(/[^0-9+]/g, "")) + '">' + esc(c.callerPhone) + "</a>" : '<span class="dim">No callback number</span>') + "</span></div>"
      : '<div class="card-row"><span class="ic">' + ICONS.phone + '</span><span class="val dim">' + (c.status === "closed"
          ? "Caller hidden after close."
          : "Caller hidden until you respond.") + "</span></div>") +
    (c.notes ? '<div class="card-row"><span class="ic">' + ICONS.clip + '</span><span class="val note">' + esc(c.notes) + "</span></div>" : "") +
    '<div class="pills">' + pills + "</div>" + respondRow + bar +
    "</article>";
}

/* ----- navigation: app-first. Only 3–4 primary tabs per role, in a
   single row; everything else lives in the hamburger side menu,
   grouped. The role switcher is a demo/test control — it lives at
   the bottom of the menu, not in the header. */
function allTabs() {
  var me = Store.me();
  var tabs = [["home", "Home"], ["calls", "Calls"]];
  if (Store.can("create-call")) tabs.push(["new", "New call"]);
  tabs.push(["equipment", "Equipment"]);
  if (Store.can("manage-inventory") || Store.can("manage-members")) tabs.push(["manage", "Manage"]);
  tabs.push(["contacts", "Contacts"]);
  tabs.push(["activity", "Activity"]);
  if (Store.can("approve-hidden")) tabs.push(["requests", "Requests"]);
  tabs.push(["data", "My data"]);
  return tabs;
}

function primaryTabs() {
  var me = Store.me();
  if (me.role === "dispatcher" || me.role === "coordinator") return [["home", "Home"], ["calls", "Calls"], ["new", "New call"], ["requests", "Requests"]];
  if (me.role === "super-admin") return [["home", "Home"], ["calls", "Calls"], ["manage", "Manage"]];
  return [["home", "Home"], ["calls", "Calls"], ["contacts", "Contacts"]]; // member (incl. inventory-manager member)
}

function menuGroups() {
  var prim = primaryTabs().map(function (t) { return t[0]; });
  var rest = allTabs().filter(function (t) { return prim.indexOf(t[0]) === -1; });
  var GROUP = { activity: "Activity", equipment: "Equipment", contacts: "Directory", manage: "Directory", data: "Personal" };
  var ORDER = ["Activity", "Equipment", "Directory", "Personal"];
  var groups = {};
  rest.forEach(function (t) { var g = GROUP[t[0]] || "More"; (groups[g] = groups[g] || []).push(t); });
  return ORDER.filter(function (g) { return groups[g]; }).map(function (g) { return { heading: g, items: groups[g] }; });
}

// Appearance: "auto" follows the device; "light"/"dark" pin it. The
// browser bar colour (theme-color) follows the same choice.
var THEME_BAR = { light: "#f6f6f3", dark: "#0e1014" };
function applyAppearance(v) {
  var root = document.documentElement;
  if (v === "light" || v === "dark") root.dataset.theme = v; else delete root.dataset.theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
    var mode = /dark/.test(m.getAttribute("media") || "") ? "dark" : "light";
    m.setAttribute("content", THEME_BAR[v === "light" || v === "dark" ? v : mode]);
  });
}
function appearanceHTML() {
  var cur = Store.appearance();
  return '<div class="menu-group"><h3 id="appearance-h">Appearance</h3><div class="appearance" role="group" aria-labelledby="appearance-h">' +
    [["auto", "Auto"], ["light", "Light"], ["dark", "Dark"]].map(function (o) {
      return '<button type="button" data-action="appearance" data-value="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + o[1] + "</button>";
    }).join("") + "</div></div>";
}
function renderMenu() {
  var b = $("#menu-body");
  b.innerHTML = menuGroups().map(function (g) {
    return '<div class="menu-group"><h3>' + esc(g.heading) + "</h3>" +
      g.items.map(function (t) {
        return '<button type="button" class="menu-item" data-action="tab" data-tab="' + t[0] + '"' + (App.tab === t[0] ? ' aria-current="true"' : "") + '><span class="menu-ic" aria-hidden="true">' + ICONS[TAB_ICON[t[0]] || "list"] + "</span>" + esc(t[1]) + "</button>";
      }).join("") + "</div>";
  }).join("") + appearanceHTML();
}

function openMenu() {
  var wasHidden = $("#menu").hidden;
  renderMenu();
  $("#menu").hidden = false; $("#menu-backdrop").hidden = false;
  var b = document.querySelector('[data-action="menu-open"]');
  if (b) b.setAttribute("aria-expanded", "true");
  if (wasHidden) pushOverlayState();
}
function closeMenu() {
  if (!$("#menu").hidden) syncOverlayHistory("menu");
  $("#menu").hidden = true; $("#menu-backdrop").hidden = true;
  var b = document.querySelector('[data-action="menu-open"]');
  if (b) b.setAttribute("aria-expanded", "false");
}

// Android back button: opening the call dialog or the drawer pushes
// one history entry, so back closes the overlay first instead of
// leaving the app. The entry is consumed by the back press itself —
// the popstate handler clears the flag before closing, so no second
// back() fires. A programmatic close (button, Escape, backdrop) pops
// the entry via history.back() instead, so one back press is never
// eaten. The dialog's close event is the single cleanup point for
// dialog closes (Esc closes natively and still fires it).
//
// Two timing facts shape this code (both verified in Chrome, Nov 17):
// (1) The dialog `close` event fires on a LATER TASK, not
// synchronously with d.close() — a close listener has NOT run when
// close() returns. A fast close-then-reopen therefore lands in
// syncOverlayHistory with the NEW dialog already open; popping
// history then would eat the new overlay's entry and the popstate
// would close it (this crashed the section-6 put-out check twice).
// So sync bails out whenever an overlay other than the one being
// closed is open — the entry already on the stack backs the new
// overlay instead, and the new overlay's own close pops it.
// (2) A popstate caused by our own back() can likewise arrive after
// a newer overlay opened; the timestamp guard below leaves that
// overlay open (it is not the one the back press was for).
var overlayPushed = false;
var overlayOpenedAt = 0; // when the current overlay's entry was pushed
var ownBackAt = 0;       // when syncOverlayHistory last called history.back()
function pushOverlayState() {
  if (overlayPushed) return;
  try { history.pushState({ dispatchOverlay: true }, ""); overlayPushed = true; overlayOpenedAt = Date.now(); } catch (e) { /* file:// or no history */ }
}
function syncOverlayHistory(closing) {
  if (!overlayPushed) return;
  var d = $("#dlg");
  var m = $("#menu");
  // A newer dialog opened after this one closed (see (1) above).
  if (d && d.open) return;
  // A newer menu opened after this dialog closed — but not the menu
  // being closed by closeMenu itself, which is the current overlay.
  if (closing !== "menu" && m && !m.hidden) return;
  overlayPushed = false;
  ownBackAt = Date.now();
  try { history.back(); } catch (e) { /* ignore */ }
}
window.addEventListener("popstate", function (ev) {
  // Landing ON an overlay entry means the back press was overtaken
  // by a newer overlay opening after the close that queued it — the
  // new overlay stays open and the flag stays set.
  if (ev.state && ev.state.dispatchOverlay) { ownBackAt = 0; return; }
  var d = $("#dlg");
  var m = $("#menu");
  var overlayOpen = (d && d.open) || (m && !m.hidden);
  // A popstate from our own back() arriving after a newer overlay
  // opened (see (2) above) is not for that overlay — leave it open.
  if (overlayOpen && ownBackAt && overlayOpenedAt > ownBackAt) { ownBackAt = 0; return; }
  ownBackAt = 0;
  overlayPushed = false; // the back press left the overlay entry
  if (d && d.open) { closeDialog(); return; }
  if (m && !m.hidden) { closeMenu(); }
});

function render() {
  var me = Store.me();
  var sel = $("#role-switch");
  sel.innerHTML = Store.state.users.map(function (u) {
    return '<option value="' + u.id + '"' + (u.id === me.id ? " selected" : "") + ">" + esc(u.name) + " — " + roleLabel(u.role) + (u.inventoryManager ? " + inventory" : "") + "</option>";
  }).join("");
  // Header chip: who you are signed in as (the fake user), one tap to
  // the menu where the switcher lives.
  var av = $("#who-av"), wr = $("#who-role");
  if (av) av.textContent = me.name.split(" ").map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
  if (wr) wr.textContent = me.unit && me.unit.trim() ? me.unit.trim() : roleLabel(me.role);
  var tabs = primaryTabs();
  var all = allTabs();
  // The QR labels page has no tab of its own: it opens from Equipment
  // for the people who see the Print QR labels button.
  var labelsOk = App.tab === "labels" && all.some(function (t) { return t[0] === "equipment"; }) && (Store.can("manage-inventory") || Store.can("create-call"));
  if (!labelsOk && !all.some(function (t) { return t[0] === App.tab; })) App.tab = "home";
  $("#tabs").innerHTML = tabs.map(function (t) {
    // Bottom tab bar (icons + labels, fixed, thumb-reach): the same
    // primary tabs per role as before — the top tab row is gone.
    return '<button data-action="tab" data-tab="' + t[0] + '"' + (App.tab === t[0] ? ' aria-current="true"' : "") + (t[0] === "new" ? ' class="tab-new"' : "") + '><span class="tab-ic" aria-hidden="true">' + ICONS[TAB_ICON[t[0]] || "list"] + '</span><span class="tab-label">' + esc(t[1]) + "</span></button>";
  }).join("");
  renderMenu();
  // In-app alert banner (all org members except super admin).
  // The banner is derived from live state: a backup alert only shows
  // while its call is still open and still needs backup — a stale
  // backup alert never renders, even if one survives in storage.
  // Two more rules (Instinct rerun): a "call" (new-call) alert older
  // than 24 hours never renders, and the banner has a dismiss (×)
  // that hides it — dismissed alert ids are persisted, so a reload
  // does not resurrect them (the log/activity data is untouched).
  // The banner shows the most recent live alert as one compact line
  // (plus a "+N more" count); dismiss hides every live alert shown.
  var banner = $("#alert-banner");
  var dismissed = Store.state.dismissedAlerts || [];
  if (me.role === "super-admin") { banner.hidden = true; banner.innerHTML = ""; App.bannerAlertIds = []; }
  else {
    var visible = Store.state.alerts.filter(function (a) {
      if (dismissed.indexOf(a.id) !== -1) return false;
      // New calls no longer show in the banner (owner, 2026-11-29:
      // "Don't need the banner on top showing new calls/incidents").
      // New-call alerts are still recorded; the banner is for backup
      // requests only.
      if (a.kind === "call") return false;
      // A request answer is for the member who asked, no one else.
      if (a.kind === "request") return a.userId === me.id;
      if (a.kind !== "backup") return true;
      var c = Store.call(a.callId);
      return c && c.status === "open" && c.backupNeeded;
    });
    App.bannerAlertIds = visible.map(function (a) { return a.id; });
    if (visible.length) {
      banner.hidden = false;
      banner.className = "alert-banner" + (visible.some(function (a) { return a.urgent; }) ? " urgent" : "");
      banner.innerHTML = '<button type="button" class="banner-x" data-action="dismiss-banner" aria-label="Dismiss announcements">✕</button>' +
        '<button type="button" class="banner-line" data-action="open-call" data-id="' + esc(visible[0].callId) + '">' + esc(visible[0].text) + (visible.length > 1 ? ' <span class="muted">+' + (visible.length - 1) + " more</span>" : "") + "</button>" +
        // Fix 4 (v2 test, Finding 4): when the most recent live alert
        // is a backup request, name who was told — the roles, from
        // alertTargets (names don't fit the one-line banner; the full
        // names are on the call detail). A backup alert for another
        // call is not the line shown, so no sub-line for it.
        (visible[0].kind === "backup" ? '<div class="banner-sub">Backup requested — all ' + esc(joinAnd(Store.backupRecipientRoles().map(function (r) { return r + "s"; }))) + " alerted</div>" : "");
    } else { banner.hidden = true; banner.innerHTML = ""; }
  }
  var v = $("#view");
  // Fix 8 (v2 test, Finding 9): the current view is exposed on <main>
  // so CSS can scope view-specific spacing — the Calls list needs a
  // deeper bottom pad (see styles.css) without touching Home.
  v.dataset.view = App.tab;
  var fn = { home: viewHome, calls: viewCalls, new: viewNewCall, equipment: viewEquipment, manage: viewManage,
    contacts: viewContacts, activity: viewActivity, requests: viewRequests, labels: viewLabels,
    // Old page names (My stats, Reports, My history) now open Activity.
    dashboard: viewActivity, reports: viewActivity, history: viewActivity, data: viewData }[App.tab] || viewHome;
  v.innerHTML = fn();
}

// Member Home is ONE screen (decided, pass 5 M2): compact one-line
// rows instead of full cards, capped at 2 per section with a count +
// "View all N in Calls" link in the section heading for the rest.
// The backup-needed signal folds into the row meta (no separate
// attention strip — the same call is already a row). Full cards —
// and the inline respond control — stay on the Calls tab. Other
// roles keep the full-card home below. The signed-in line is dropped
// here: identity is already in the header role switcher.
function homeRow(c, meta, metaCls) {
  return '<button type="button" class="home-row" data-action="open-call" data-id="' + c.id + '">' +
    '<span class="home-row-text"><strong>' + esc(c.incident) + " — " + esc(c.nature) + "</strong>" +
    '<span class="muted">' + esc(locText(c)) + "</span></span>" +
    (meta ? '<span class="home-row-meta' + (metaCls ? " " + metaCls : "") + '">' + esc(meta) + "</span>" : "") +
    '<span class="home-row-chev" aria-hidden="true">›</span></button>';
}
function homeReqRow(r) {
  var rc = Store.call(r.callId);
  var st;
  if (r.status === "pending") st = "Pending dispatcher approval";
  else if (r.status === "approved") {
    st = (r.expiresAt && new Date(r.expiresAt).getTime() <= Date.now())
      ? "Approved — grant expired " + fmtDT(r.expiresAt)
      : "Approved" + (r.expiresAt ? " until " + fmtDT(r.expiresAt) : "");
  } else st = "Denied by a dispatcher";
  return '<button type="button" class="home-row" data-action="open-call" data-id="' + r.callId + '">' +
    '<span class="home-row-text"><strong>' + esc(rc ? rc.incident : r.callId) + (rc ? " — " + esc(rc.nature) : "") + "</strong>" +
    '<span class="muted">Fields: ' + esc(r.fields.join(", ")) + " · " + esc(st) + "</span></span>" +
    '<span class="home-row-chev" aria-hidden="true">›</span></button>';
}
// Section heading with the count and, when capped, a one-tap link to
// the full list. The link rides inside the heading so it costs no
// extra vertical space — the one-screen budget has none to spare.
function homeHead(title, total, shown) {
  var h = "<h2><span>" + title + (total ? " · " + total : "") + "</span>";
  if (total > shown) h += '<button type="button" class="home-viewall" data-action="tab" data-tab="calls">View all ' + total + " →</button>";
  return h + "</h2>";
}
function viewHomeMember(me, mine, needMe, backup) {
  var myReqs = Store.state.hiddenRequests.filter(function (r) { return r.requesterId === me.id; });
  var h = '<div class="home-compact"><h1>What needs my attention</h1>';
  h += homeHead("My calls right now", mine.length, 2);
  if (mine.length) {
    h += mine.slice(0, 2).map(function (c) {
      var r = c.responders.find(function (x) { return x.userId === me.id; });
      var meta = r ? "ETA " + r.eta : "";
      if (c.backupNeeded) meta += (meta ? " · " : "") + "BACKUP";
      return homeRow(c, meta, c.backupNeeded ? "backup" : "");
    }).join("");
  } else h += '<p class="empty">You are not responding to any call right now.</p>';
  if (myReqs.length) {
    h += homeHead("My privacy requests", myReqs.length, 2) + myReqs.slice(0, 2).map(homeReqRow).join("");
  }
  h += homeHead("Open calls needing a response", needMe.length, 2);
  if (needMe.length) {
    h += needMe.slice(0, 2).map(function (c) {
      var meta = c.urgent ? "URGENT" : "";
      if (c.backupNeeded) meta += (meta ? " · " : "") + "BACKUP";
      return homeRow(c, meta, c.urgent ? "urgent" : (c.backupNeeded ? "backup" : ""));
    }).join("");
  } else h += '<p class="empty">No open calls need a response right now.</p>';
  return h + "</div>";
}

function viewHome() {
  var me = Store.me();
  var open = Store.state.calls.filter(function (c) { return c.status === "open"; });
  var mine = open.filter(function (c) { return Store.isResponding(c, me.id); });
  var needMe = open.filter(function (c) { return !Store.isResponding(c, me.id); });
  var backup = open.filter(function (c) { return c.backupNeeded; });
  if (me.role === "member") return viewHomeMember(me, mine, needMe, backup);
  return viewHomeStaff(me, open, mine, backup);
}
// Dispatcher / coordinator / super-admin Home (2026-11-29, user's
// yes): a short summary like the member Home, not a second Calls list.
// Counts on top, then only what needs a person: backup, calls with no
// one on them, drafts to put out, and the user's own calls and
// requests, as one-line rows capped at 3 with "View all" to Calls.
var STAFF_HOME_MAX = 3;
function viewHomeStaff(me, open, mine, backup) {
  var uncovered = open.filter(function (c) { return !c.responders.length; });
  var drafts = Store.can("create-call") ? Store.state.calls.filter(function (c) { return c.status === "draft"; }) : [];
  var pendReq = Store.can("approve-hidden") ? Store.state.hiddenRequests.filter(function (r) { return r.status === "pending"; }).length : 0;
  var myReqs = Store.state.hiddenRequests.filter(function (r) { return r.requesterId === me.id; });
  var h = '<div class="home-compact home-staff"><h1>What needs my attention</h1>';
  h += '<div class="stats"><button type="button" class="stat stat-link" data-action="tab" data-tab="calls"><span class="stat-n">' + open.length + '</span><span class="stat-l">Open</span></button>' +
    '<div class="stat' + (uncovered.length ? " warn-stat" : "") + '"><span class="stat-n">' + uncovered.length + '</span><span class="stat-l">No one yet</span></div>' +
    '<div class="stat' + (backup.length ? " warn-stat" : "") + '"><span class="stat-n">' + backup.length + '</span><span class="stat-l">Backup</span></div>' +
    (Store.can("approve-hidden") ? '<button type="button" class="stat stat-link" data-action="tab" data-tab="requests"><span class="stat-n">' + pendReq + '</span><span class="stat-l">Requests</span></button>' : "") +
    "</div>";
  var rowOf = function (c) {
    var meta = [];
    if (c.urgent) meta.push("URGENT");
    if (c.backupNeeded) meta.push("BACKUP");
    if (!meta.length) meta.push(whenText(c.createdAt));
    return homeRow(c, meta.join(" · "), c.urgent ? "urgent" : (c.backupNeeded ? "backup" : ""));
  };
  var section = function (title, list, row) {
    if (!list.length) return "";
    return homeHead(title, list.length, STAFF_HOME_MAX) + list.slice(0, STAFF_HOME_MAX).map(row).join("");
  };
  var any = backup.length || uncovered.length || drafts.length || mine.length || myReqs.length;
  h += section("Backup needed", backup, rowOf);
  h += section("No one on it yet", uncovered.filter(function (c) { return !c.backupNeeded; }), rowOf);
  h += section("Drafts to put out", drafts, function (c) { return homeRow(c, "DRAFT", "draft"); });
  h += section("My calls right now", mine, function (c) {
    var r = c.responders.find(function (x) { return x.userId === me.id; });
    return homeRow(c, r ? "ETA " + r.eta : "", "");
  });
  h += section("My privacy requests", myReqs, homeReqRow);
  if (!any) h += '<p class="empty">' + (open.length ? "Every open call has someone on it." : "No open calls.") + "</p>";
  h += '<button type="button" class="btn secondary btn-block home-all" data-action="tab" data-tab="calls">See all calls</button>';
  return h + "</div>";
}

function viewCalls() {
  var all = Store.state.calls;
  var nOpen = all.filter(function (c) { return c.status === "open"; }).length;
  var nCovered = all.filter(function (c) { return c.status === "open" && c.responders.length > 0; }).length;
  var nClosed = all.filter(function (c) { return c.status === "closed"; }).length;
  var h = "<h1>Calls</h1>";
  h += '<div class="stats stats-3 calls-stats" aria-label="Call counts">' +
    '<div class="stat"><span class="stat-n">' + nOpen + '</span><span class="stat-l">Open</span></div>' +
    '<div class="stat"><span class="stat-n">' + nCovered + '</span><span class="stat-l">Covered</span></div>' +
    '<div class="stat"><span class="stat-n">' + nClosed + '</span><span class="stat-l">Closed</span></div></div>';
  h += '<div class="search-box"><label for="call-search" class="sr-only">Search calls</label>' +
    '<input type="search" id="call-search" placeholder="Search address, incident, nature, unit…" autocomplete="off" enterkeyhint="search" value="' + esc(App.callQuery || "") + '"></div>';
  // One on/off switch between Open and Closed (owner, 2026-11-30).
  var showClosed = App.callsView === "closed";
  h += '<button type="button" class="calls-switch" role="switch" aria-checked="' + showClosed + '" aria-label="Show closed calls" data-action="calls-toggle">' +
    '<span class="cs-opt' + (showClosed ? "" : " on") + '">Open</span><span class="cs-opt' + (showClosed ? " on" : "") + '">Closed</span></button>';
  return h + '<div id="calls-results">' + callsResultsHTML() + "</div>";
}
// Text a call can be found by. Caller name/number are included only
// when this user may see them, so a search can never reveal (or
// confirm) a hidden caller — UI-only, like every privacy rule here.
function callSearchText(c, me) {
  var parts = [c.incident, c.address, c.crossStreets, c.nature, c.vehicle, c.vehicleColor, c.plate, c.notes, townOf(c.address), c.status === "closed" ? "closed " + outcomeLabel(c.outcome) : c.status, c.urgent ? "urgent" : ""];
  c.responders.forEach(function (r) { var u = Store.user(r.userId); if (u) parts.push(u.name, u.unit || ""); });
  if (Store.canSeeCaller(c, me.id)) parts.push(c.callerName, c.callerPhone);
  return parts.filter(Boolean).join(" ").toLowerCase();
}
function callsResultsHTML() {
  // Drafts are dispatcher+ only (decided, D1 pass 5): members never
  // see them — not in this list, not in counts, not anywhere.
  var me = Store.me();
  var isMember = me.role === "member";
  var q = (App.callQuery || "").trim().toLowerCase();
  var words = q ? q.split(/\s+/) : [];
  var match = function (c) { if (!words.length) return true; var t = callSearchText(c, me); return words.every(function (w) { return t.indexOf(w) !== -1; }); };
  var open = Store.state.calls.filter(function (c) { return (isMember ? c.status === "open" : c.status !== "closed") && match(c); });
  var closed = Store.state.calls.filter(function (c) { return c.status === "closed" && match(c); });
  var h = "";
  var showClosed = App.callsView === "closed";
  var shown = showClosed ? closed : open, other = showClosed ? open : closed;
  if (words.length) {
    var n = shown.length;
    h += '<p class="search-count" role="status">' + (n ? n + (n === 1 ? " call matches" : " calls match") : "No " + (showClosed ? "closed" : "open") + " calls match") + " “" + esc(App.callQuery.trim()) + "”." +
      (other.length ? " " + other.length + " more in " + (showClosed ? "Open" : "Closed") + "." : "") + " " +
      '<button type="button" class="link-btn" data-action="search-clear">Clear search</button></p>';
    if (!n) return h;
  }
  if (showClosed) h += "<h2>Closed</h2>" + (closed.length ? closed.map(callCard).join("") : emptyBox("No closed calls yet.", "Calls show here once they’re closed."));
  else h += "<h2>" + (isMember ? "Open" : "Open &amp; drafts") + "</h2>" + (open.length ? open.map(callCard).join("") : (Store.can("create-call")
    ? emptyBox("No open calls.", "Calls you put out show here.", '<button class="btn" data-action="tab" data-tab="new">New call</button>')
    : emptyBox("No open calls.", "You’ll get an alert when a call comes in.")));
  return h;
}

function viewNewCall() {
  var s = Store.state;
  // Prefill from a pending call (Back to edit, or editing a draft) so
  // nothing has to be retyped.
  var d = App.pendingCall || {};
  var editing = App.editingDraftId ? Store.call(App.editingDraftId) : null;
  var editingOut = App.editingCallId ? Store.call(App.editingCallId) : null;
  // The nature field shows an honest placeholder until the user picks
  // one: a native <select> with no option marked selected displays its
  // FIRST option ("Flat Tire") as if chosen, while nothing was ever
  // set — so a user who never touched the dropdown could be blamed
  // for a "nature required" error on a value the screen showed as
  // filled. No field may display a value that doesn't count.
  var opts = '<option value="" disabled' + (d.nature ? "" : " selected") + ">Choose a call nature…</option>" +
    s.callNatures.map(function (n) { return '<option value="' + esc(n) + '"' + (d.nature === n ? " selected" : "") + ">" + esc(n) + "</option>"; }).join("");
  var alertKind = d.alertKind || "normal";
  var h = "<h1>" + (editingOut ? "Edit " + esc(editingOut.incident) : (editing ? "Edit draft " + esc(editing.incident) : "New call")) + "</h1>";
  // The one place the full test-data warning shows (2026-11-29: once,
  // where data is typed in, instead of on every screen).
  if (!editingOut) h += '<p class="warn">Test prototype on your own device — do not enter real live-dispatch caller or member data.</p>';
  // Grouped into three panels (what, caller, alert). Every field that
  // createCall requires is marked — Caller name was required but
  // unmarked, so the first sign of it was an error on Review.
  var reqMark = ' <span class="req" aria-hidden="true">*</span>';
  h += '<p class="muted form-hint">Fields marked <span class="req">*</span> are required.</p>';
  h += '<form id="new-call-form" class="form-panels" novalidate>' +
    '<section class="panel"><h2 class="panel-title">The call</h2>' +
    '<label for="nc-nature">Call nature' + reqMark + '</label><select id="nc-nature" name="nature" aria-required="true">' + opts + "</select>" +
    '<label for="nc-address">Address or location' + reqMark + '</label><input type="text" id="nc-address" name="address" list="addr-list" placeholder="Street address, or e.g. I-81 N near exit 170" autocomplete="off" aria-required="true" aria-describedby="nc-address-hint" value="' + esc(d.address || "") + '">' +
    '<p id="nc-address-hint" class="field-hint">No street address? Describe the spot, or add coordinates or a Maps link under Location extras.</p>' +
    '<datalist id="addr-list">' + s.savedAddresses.map(function (a) { return '<option value="' + esc(a) + '">'; }).join("") + "</datalist>" +
    '<div id="nc-suggest"></div><div id="nc-addr-note">' + addrHints(d.address) + "</div>" +
    '<label for="nc-cross">Cross streets <span class="req-hint">(optional)</span></label><input type="text" id="nc-cross" name="crossStreets" placeholder="e.g. near Main St &amp; 2nd Ave" autocomplete="off" value="' + esc(d.crossStreets || "") + '">' +
    '<label class="check"><input type="checkbox" id="nc-save-addr"' + (d.saveAddress ? " checked" : "") + '> Save this address for next time</label>' +
    '<label for="nc-vehicle">Vehicle (car type)</label><input type="text" id="nc-vehicle" name="vehicle" placeholder="e.g. Honda Accord" value="' + esc(d.vehicle || "") + '">' +
    '<div class="field-row"><div><label for="nc-color">Colour</label><input type="text" id="nc-color" name="vehicleColor" placeholder="e.g. Silver" autocomplete="off" value="' + esc(d.vehicleColor || "") + '"></div>' +
    '<div><label for="nc-plate">Plate</label><input type="text" id="nc-plate" name="plate" placeholder="e.g. ABC-1234" autocomplete="off" autocapitalize="characters" value="' + esc(d.plate || "") + '"></div></div>' +
    '<label for="nc-notes">Notes</label><textarea id="nc-notes" name="notes" placeholder="What the caller told you">' + esc(d.notes || "") + "</textarea>" +
    "</section>" +
    '<section class="panel"><h2 class="panel-title">Caller</h2>' +
    '<label for="nc-name">Caller name <span class="req-hint">(optional)</span></label><input type="text" id="nc-name" name="callerName" autocomplete="off" value="' + esc(d.callerName || "") + '">' +
    '<label for="nc-phone">Callback number <span class="req">*</span> <span class="req-hint">(required unless ticked below)</span></label><input type="tel" id="nc-phone" name="callerPhone" placeholder="555-0100" autocomplete="off"' + (d.noCallback ? " disabled" : ' aria-required="true"') + ' value="' + esc(d.noCallback ? "" : (d.callerPhone || "")) + '">' +
    '<p id="nc-phone-err" class="field-err" role="alert" hidden></p>' +
    '<label class="check"><input type="checkbox" id="nc-no-callback" name="noCallback"' + (d.noCallback ? " checked" : "") + "> No callback number (the caller has no phone)</label>" +
    '<div id="nc-caller-hint">' + callerHint(d.callerPhone, editingOut ? editingOut.id : (editing ? editing.id : null)) + "</div>" +
    '<details class="more"' + (d.coordinates || d.mapsLink ? " open" : "") + "><summary>Location extras (optional)</summary>" +
    '<label for="nc-coords">Coordinates (optional)</label><input type="text" id="nc-coords" name="coordinates" placeholder="e.g. 41.2743, -75.8835" value="' + esc(d.coordinates || "") + '">' +
    '<label for="nc-maps">Google Maps link (optional — paste a link)</label><input type="text" id="nc-maps" name="mapsLink" placeholder="https://maps.google.com/…" value="' + esc(d.mapsLink || "") + '">' +
    "</details></section>" +
    (editingOut ? '<fieldset class="panel alert-kinds"><legend class="panel-title">Priority</legend>' +
    '<label class="tile"><input type="radio" name="alertKind" value="normal"' + (alertKind !== "urgent" ? " checked" : "") + '> <span><strong>Normal</strong></span></label>' +
    '<label class="tile tile-urgent"><input type="radio" name="alertKind" value="urgent"' + (alertKind === "urgent" ? " checked" : "") + '> <span><strong>Urgent</strong> — alerts everyone again</span></label></fieldset>' :
    '<fieldset class="panel alert-kinds"><legend class="panel-title">Alert</legend>' +
    // Two choices, one short line each (UX review W9; "Don't notify"
    // dropped 2026-11-30: Save as draft covers a call not ready yet).
    '<label class="tile"><input type="radio" name="alertKind" value="normal"' + (alertKind !== "urgent" ? " checked" : "") + '> <span><strong>Normal</strong> — alerts everyone</span></label>' +
    '<label class="tile tile-urgent"><input type="radio" name="alertKind" value="urgent"' + (alertKind === "urgent" ? " checked" : "") + '> <span><strong>Urgent</strong> — louder, even at night</span></label></fieldset>') +
    '<div id="nc-error" class="dlg-error" role="alert" hidden></div>' +
    '<div class="form-submit"><button class="btn btn-block" type="submit">' + (editingOut ? "Review changes" : "Review call") + "</button>" +
    (editingOut ? '<button class="btn secondary btn-block" type="button" data-action="cancel-edit-call">Cancel editing</button>' : "") + "</div>" +
    "</form><div id=\"nc-summary\"></div>";
  return h;
}

// New call hints (2026-11-29): a saved address note, and whether this
// number called before or is flagged. Shown to dispatchers typing the
// call, who can already see every caller.
function addrHints(addr) {
  var same = openCallsAt(addr, App.editingCallId || App.editingDraftId);
  return (same.length ? openAtAddrHTML(same) : "") + addrNoteHint(addr);
}
function addrNoteHint(addr) {
  var n = Store.addressNote(addr);
  return n ? '<p class="addr-note">Address note: ' + esc(n) + "</p>" : "";
}
function openAtAddrHTML(list) {
  return '<p class="same-addr" role="note"><strong>Already open at this address:</strong> ' + list.map(function (c) {
    return '<button type="button" class="linklike" data-action="open-call" data-id="' + esc(c.id) + '">' + esc(c.incident) + " " + esc(c.nature) + "</button>";
  }).join(", ") + ". Check it isn't the same call before putting this one out.</p>";
}
// Kinds of caller flag (UX review R6, 2026-11-30).
var FLAG_CATS = { safety: "Safety concern", abusive: "Abusive or threatening", prank: "Prank or false calls", other: "Other" };
function flagCatLabel(k) { return FLAG_CATS[k] || FLAG_CATS.other; }
function flagFormHTML(c) {
  var f = Store.callerFlag(c.callerPhone);
  var cat = f ? (f.category || "other") : "";
  var hist = Store.flagHistory(c.callerPhone);
  return "<h2>" + (f ? "Edit caller flag" : "Flag this caller") + '</h2><form id="flag-form" data-call="' + esc(c.id) + '" novalidate>' +
    '<label for="flag-cat">Kind of flag</label><select id="flag-cat" name="category">' +
    (f ? "" : '<option value="">Choose…</option>') +
    Object.keys(FLAG_CATS).map(function (k) { return '<option value="' + k + '"' + (k === cat ? " selected" : "") + ">" + esc(FLAG_CATS[k]) + "</option>"; }).join("") + "</select>" +
    '<label for="flag-note">Note for dispatchers and responders (why, what to do)</label><textarea id="flag-note" name="note" rows="4">' + esc(f ? f.note : "") + "</textarea>" +
    '<div id="dlg-error" class="dlg-error" role="alert" hidden></div>' +
    '<div class="btn-row dlg-foot"><button class="btn" type="submit">Save flag</button><button class="btn secondary" type="button" data-action="open-call" data-id="' + esc(c.id) + '">Cancel</button></div></form>' +
    (hist.length ? '<section class="detail-sec"><h3>Flag history</h3><ol class="timeline flag-hist">' + hist.map(function (e) {
      return '<li><span class="tl-at">' + esc(whenText(e.at)) + '</span><span class="tl-text">' + esc({ flagged: "Flagged", edited: "Edited", removed: "Removed" }[e.action] || e.action) +
        " by " + userName(e.by) + ": " + esc(flagCatLabel(e.category)) + ". " + esc(e.note) + "</span></li>";
    }).join("") + "</ol></section>" : "");
}
function callerHint(phone, exceptId) {
  var h = "";
  var f = Store.callerFlag(phone);
  if (f) h += '<p class="flag-warn"><strong>Flagged caller' + (f.category ? ": " + esc(flagCatLabel(f.category)) : "") + ".</strong> " + esc(f.note) + "</p>";
  var past = Store.pastCallsFrom(phone, exceptId);
  if (past.length) h += '<p class="repeat-caller">This number called ' + (past.length === 1 ? "once" : past.length + " times") + " before: " +
    past.slice(0, 3).map(function (p) { return esc(p.incident) + " " + esc(p.nature) + " (" + esc(fmtDate(p.createdAt)) + ")"; }).join(", ") + ".</p>";
  return h;
}
function newCallSummary(data) {
  var same = openCallsAt(data.address, App.editingCallId || App.editingDraftId);
  var h = "<h2>Review before confirming</h2>" + (same.length ? openAtAddrHTML(same) : "") + "<div class=\"panel\"><dl class=\"kv\">" +
    "<dt>Nature</dt><dd>" + esc(data.nature) + "</dd>" +
    "<dt>Location</dt><dd>" + esc(locText(data)) + "</dd>" +
    (data.crossStreets ? "<dt>Cross streets</dt><dd>" + esc(data.crossStreets) + "</dd>" : "") +
    "<dt>Vehicle</dt><dd>" + esc(vehicleText(data) || "—") + "</dd>" +
    "<dt>Caller</dt><dd>" + esc(callerText(data)) + " — " + esc(data.noCallback ? "No callback number" : data.callerPhone) + "</dd>" +
    "<dt>Notes</dt><dd>" + esc(data.notes || "—") + "</dd>" +
    "<dt>Coordinates</dt><dd>" + esc(data.coordinates || "—") + "</dd>" +
    "<dt>Maps link</dt><dd>" + esc(data.mapsLink || "—") + "</dd>" +
    "<dt>" + (App.editingCallId ? "Priority" : "Alert") + "</dt><dd>" + esc(data.alertKind === "urgent" ? "Urgent" : "Normal") + "</dd></dl></div>" +
    (App.editingCallId ? '<div class="btn-stack"><button class="btn btn-block go" data-action="confirm-call" data-status="edit">Save changes</button>' +
    '<button class="btn secondary btn-block" data-action="cancel-summary">Back to edit</button></div>' :
    '<div class="btn-stack"><button class="btn btn-block go" data-action="confirm-call" data-status="open">Put out call</button>' +
    '<button class="btn secondary btn-block" data-action="confirm-call" data-status="draft">Save as draft (no notifications)</button>' +
    '<button class="btn secondary btn-block" data-action="cancel-summary">Back to edit</button></div>');
  return h;
}

/* ----- add-member picker (dispatcher/coordinator assigns a member) ----- */
// Equipment label: "EQ-102 · Jump starter pack".
function equipLabel(it) { return it ? (it.tag ? it.tag + " · " : "") + it.name : ""; }
// Why an item can't go on a call as call equipment right now (null
// when it can). A loan item in stock is "blocked" here only for the
// Add path — the picker offers it a Lend button instead.
function equipBlocked(it) {
  if (it.status === "out-on-call") { var oc = it.callId ? Store.call(it.callId) : null; return "Already out on " + (oc ? oc.incident : "a call") + "."; }
  if (it.status === "out-on-loan") return "Out on loan.";
  if (it.status !== "in-stock") return "Not in stock.";
  if (it.kind === "loan-only") return "Loan item — use Lend to the caller on a call.";
  return null;
}
// Does an item match every word typed (number, in any form, or name)?
function equipHit(e, words) {
  var t = ((e.tag || "") + " " + normCode(e.tag) + " " + e.name).toLowerCase();
  return words.every(function (w) { return t.indexOf(w) !== -1; });
}
// Equipment picker (2026-11-29): replaces the call sheet's body (one
// dialog at a time). Type or scan an item number to put that exact
// item on the call, or search by name or number and tap Add.
var EQUIP_PICKER_MAX = 8;
function equipPickerHTML(c) {
  // Any phone with a camera can scan: the built-in reader where there
  // is one, the bundled jsQR reader elsewhere (iPhone, UX review W12).
  var canScan = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  var h = '<p class="detail-kicker">' + esc(c.incident) + " · " + esc(c.nature) + "</p><h2>Add equipment</h2>";
  h += '<form id="equip-code-form" data-call="' + c.id + '" novalidate>' +
    '<label for="eq-code">Item number or name</label>' +
    '<div class="eq-code-row"><input type="text" id="eq-code" name="code" placeholder="e.g. EQ-102 or jump" autocomplete="off" autocapitalize="characters" enterkeyhint="go" value="' + esc(App.equipQuery || "") + '">' +
    '<button class="btn" type="submit" name="via" value="add">Add</button>' +
    '<button class="btn secondary" type="submit" name="via" value="lend">Lend</button></div>' +
    '<div id="dlg-error" class="dlg-error" role="alert" hidden></div></form>';
  if (canScan) {
    h += '<button type="button" class="btn secondary btn-block" data-action="equip-scan" data-id="' + c.id + '">' + ICONS.scan + "<span>Scan QR code</span></button>" +
      '<div id="eq-scan" class="eq-scan" hidden><video id="eq-video" playsinline muted></video><p class="muted" id="eq-scan-note">Point the camera at the item’s QR code.</p>' +
      '<button type="button" class="btn secondary btn-block" data-action="equip-scan-stop">Stop scanning</button></div>';
  }
  h += '<div id="eq-results">' + equipResultsHTML(c) + "</div>";
  h += '<div class="dlg-foot"><button class="btn secondary btn-block" data-action="open-call" data-id="' + c.id + '">Back to the call</button></div>';
  return h;
}
function equipResultsHTML(c) {
  var q = (App.equipQuery || "").trim().toLowerCase();
  var words = q ? q.split(/\s+/) : [];
  var hit = function (e) { return equipHit(e, words); };
  var all = Store.state.equipment.slice().sort(function (a, b) { return String(a.tag).localeCompare(String(b.tag), undefined, { numeric: true }); });
  // What the picker can do with an item right now: "add" (call
  // equipment in stock), "lend" (a loan item in stock — it waits on
  // the call as a lent item), or nothing (it is out somewhere).
  var act = function (e) { return e.status !== "in-stock" ? null : (e.kind === "loan-only" ? "lend" : "add"); };
  var ready = all.filter(function (e) { return act(e) && hit(e); });
  var h = '<h3 class="eq-h">' + (q ? (ready.length ? ready.length + " in stock match" : "Nothing in stock matches") : "In stock") + "</h3>";
  h += ready.slice(0, EQUIP_PICKER_MAX).map(function (e) {
    return '<div class="eq-row"><span class="eq-tag">' + esc(e.tag || "") + '</span><span class="eq-name">' + esc(e.name) + (act(e) === "lend" ? '<span class="muted">Loan item</span>' : "") + "</span>" +
      (act(e) === "lend"
        ? '<button class="btn small" data-action="equip-lend" data-item="' + e.id + '" data-id="' + c.id + '" aria-label="Lend ' + esc(equipLabel(e)) + ' to the caller on this call">Lend</button>'
        : '<button class="btn small" data-action="checkout" data-item="' + e.id + '" data-id="' + c.id + '" aria-label="Add ' + esc(equipLabel(e)) + ' to this call">Add</button>') + "</div>";
  }).join("");
  if (ready.length > EQUIP_PICKER_MAX) h += '<p class="muted">Showing ' + EQUIP_PICKER_MAX + " of " + ready.length + ". Type more of the name or number to narrow it.</p>";
  if (q) {
    var busy = all.filter(function (e) { return !act(e) && hit(e); }).slice(0, 4);
    if (busy.length) h += '<h3 class="eq-h">Not available</h3>' + busy.map(function (e) {
      return '<div class="eq-row eq-busy"><span class="eq-tag">' + esc(e.tag || "") + '</span><span class="eq-name">' + esc(e.name) + '<span class="muted">' + esc(equipBlocked(e)) + "</span></span></div>";
    }).join("");
  }
  return h;
}
// Typed or scanned code: an exact item number finds that item,
// otherwise one search match is enough; otherwise say why not. Add
// puts call equipment on the call; Lend parks a loan item on the
// call as a lent item (its Lent agreement finishes the loan). With
// no via (a QR scan) the item's own kind decides.
function addEquipByCode(callId, code, via) {
  var c = Store.call(callId); if (!c) return;
  var it = Store.itemByCode(code);
  if (!it) {
    App.equipQuery = String(code || "");
    var res = $("#eq-results"); if (res) res.innerHTML = equipResultsHTML(c);
    var words = App.equipQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var only = Store.state.equipment.filter(function (e) { return e.status === "in-stock" && equipHit(e, words); });
    if (only.length === 1) it = only[0];
    else { dlgError(App.equipQuery.trim() ? "No item number " + App.equipQuery.trim() + ". Pick one from the list, or check the label." : "Type an item number or a name first."); return; }
  }
  if (via === "lend" || (!via && it.kind === "loan-only")) { lendEquipItem(c, it); return; }
  if (it.kind === "loan-only") {
    dlgError(it.status === "in-stock"
      ? equipLabel(it) + " is a loan item — use Lend to put it on this call as a lent item."
      : equipLabel(it) + ": " + equipBlocked(it));
    return;
  }
  var why = equipBlocked(it);
  if (why) { dlgError(equipLabel(it) + ": " + why); return; }
  var r = Store.checkoutEquipment(it.id, c.id);
  if (!r.ok) { dlgError(r.error); return; }
  stopEquipScan();
  toast(equipLabel(it) + " is now on this call.");
  render(); openDialog(callDetailHTML(Store.call(c.id)));
}
// Lend success looks like Add success: a toast, then back to the
// call sheet, where the item's Lent agreement button is waiting.
function lendEquipItem(c, it) {
  var r = Store.lendPending(c.id, it.id);
  if (!r.ok) { dlgError(r.error); return; }
  stopEquipScan();
  toast(equipLabel(it) + " is on this call as a lent item — tap its Lent agreement button to finish the loan.");
  render(); openDialog(callDetailHTML(Store.call(c.id)));
}
// Exposed so the smoke tests can drive the exact code path a QR
// scan lands on (no camera in a headless browser).
App.addEquipByCode = addEquipByCode;
// QR scanning uses the browser's own BarcodeDetector where it has one
// (Chrome on Android). Elsewhere (iPhone Safari) it loads jsQR, a small
// reader bundled in vendor/ (UX review W12, 2026-11-30): same site, no
// other network call, loaded only the first time someone scans.
var eqScan = { stream: null, timer: null, canvas: null };
function loadJsQR() {
  if (window.jsQR) return Promise.resolve(window.jsQR);
  return new Promise(function (resolve, reject) {
    var sc = document.createElement("script");
    sc.src = "vendor/jsQR.js?v=" + APP_VERSION;
    sc.onload = function () { window.jsQR ? resolve(window.jsQR) : reject(new Error("no jsQR")); };
    sc.onerror = function () { reject(new Error("load failed")); };
    document.head.appendChild(sc);
  });
}
// One frame through jsQR: draw the video into a small canvas and read it.
function jsqrDetect(video) {
  var w = video.videoWidth, h = video.videoHeight;
  if (!w || !h) return [];
  var scale = Math.min(1, 640 / Math.max(w, h));
  var cv = eqScan.canvas || (eqScan.canvas = document.createElement("canvas"));
  cv.width = Math.round(w * scale); cv.height = Math.round(h * scale);
  var ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(video, 0, 0, cv.width, cv.height);
  var img = ctx.getImageData(0, 0, cv.width, cv.height);
  var code = window.jsQR(img.data, cv.width, cv.height, { inversionAttempts: "dontInvert" });
  return code && code.data ? [{ rawValue: code.data }] : [];
}
function stopEquipScan() {
  if (eqScan.timer) { clearTimeout(eqScan.timer); eqScan.timer = null; }
  if (eqScan.stream) { eqScan.stream.getTracks().forEach(function (t) { t.stop(); }); eqScan.stream = null; }
  var box = $("#eq-scan"); if (box) box.hidden = true;
}
function startEquipScan() {
  var form = $("#equip-code-form"), box = $("#eq-scan"), video = $("#eq-video"), note = $("#eq-scan-note");
  if (!form || !box || !video) return;
  var callId = form.dataset.call;
  var detector = null;
  if (window.BarcodeDetector) { try { detector = new window.BarcodeDetector({ formats: ["qr_code"] }); } catch (e) { detector = null; } }
  box.hidden = false; note.textContent = "Point the camera at the item’s QR code.";
  var ready = detector ? Promise.resolve(detector) : loadJsQR().then(function () {
    return { detect: function (v) { try { return Promise.resolve(jsqrDetect(v)); } catch (e) { return Promise.reject(e); } } };
  });
  ready.then(function (d) { detector = d; return navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }).then(function (stream) {
    if (box.hidden || !document.contains(video)) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
    eqScan.stream = stream; video.srcObject = stream;
    return video.play().then(function () {
      var tick = function () {
        if (!eqScan.stream) return;
        detector.detect(video).then(function (codes) {
          if (!eqScan.stream) return;
          if (codes && codes.length && codes[0].rawValue) {
            var val = codes[0].rawValue.trim();
            var input = $("#eq-code"); if (input) input.value = val;
            stopEquipScan();
            addEquipByCode(callId, val);
          } else eqScan.timer = setTimeout(tick, 250);
        }).catch(function () { eqScan.timer = setTimeout(tick, 400); });
      };
      tick();
    });
  }); }, function () {
    stopEquipScan();
    dlgError("This phone can’t read QR codes here. Type the item number instead.");
  }).catch(function () {
    stopEquipScan();
    dlgError("Camera not available or not allowed. Type the item number instead.");
  });
}

function assignPickerHTML(c) {
  var eligible = Store.state.users.filter(function (u) {
    return (u.role === "member" || u.role === "coordinator") && !Store.isResponding(c, u.id);
  });
  var h = "<h2>Add a member to " + esc(c.incident) + "</h2>";
  h += "<p class=\"muted\">Pick a member to assign to this call. They show as a responder with no ETA (“—”). Use Unassign in the call detail to undo.</p>";
  if (!eligible.length) h += "<p>Everyone who can respond is already on this call.</p>";
  eligible.forEach(function (u) {
    h += '<button class="btn" data-action="assign-member" data-id="' + c.id + '" data-user="' + u.id + '">' + esc(u.name) + " — " + roleLabel(u.role) + "</button>";
  });
  h += '<div><button class="btn secondary" data-action="close-dialog">Done</button></div>';
  return h;
}

/* ----- lent agreement (2026-12-05) -----
   A loan item picked in the equipment picker waits on the call;
   its Lent agreement button swaps the dialog to this form (the one
   dialog, like the picker). The item is fixed — no item picker —
   and the fields are the loan form's own, so a loan is made exactly
   as before, just from here instead of an inline form. */
function lentAgreementHTML(c, it) {
  var h = '<p class="detail-kicker">' + esc(c.incident) + " · " + esc(c.nature) + "</p><h2>Lent agreement</h2>";
  h += "<p><strong>" + esc(equipLabel(it)) + "</strong></p>";
  h += '<form id="loan-form" class="subform" data-call="' + c.id + '">' +
    '<input type="hidden" name="itemId" value="' + it.id + '">' +
    '<label for="loan-borrower">Borrower name</label><input type="text" id="loan-borrower" name="borrower">' +
    '<label class="check"><input type="checkbox" name="collateral" id="loan-collateral"> Collateral collected</label>' +
    '<label for="loan-collateral-note">Collateral notes <span class="req-hint">(optional)</span></label><textarea id="loan-collateral-note" name="collateralNote" rows="3" placeholder="What was taken and how, e.g. $40 cash, collected by the responder at the scene"></textarea>' +
    '<label for="loan-due">Due back <span class="req-hint">(optional)</span></label><input type="date" id="loan-due" name="dueDate" min="' + todayStr() + '">' +
    '<label class="check"><input type="checkbox" name="loanAgreed"> The borrower agreed to the loan</label>' +
    '<div id="dlg-error" class="dlg-error" role="alert" hidden></div>' +
    '<div><button class="btn" type="submit">Create loan</button></div></form>';
  h += '<div class="btn-row dlg-foot"><button class="btn secondary" data-action="lent-remove" data-item="' + it.id + '" data-id="' + c.id + '">Remove from call</button>' +
    '<button class="btn secondary" data-action="open-call" data-id="' + c.id + '">Back to the call</button></div>';
  return h;
}
// The agreed button opens the loan as made — read-only. The borrower
// follows the caller rule, like the "On loan" row on the call sheet.
function lentAgreementViewHTML(c, loan) {
  var it = Store.item(loan.itemId);
  var canSee = Store.canSeeCaller(c, Store.me().id);
  var h = '<p class="detail-kicker">' + esc(c.incident) + " · " + esc(c.nature) + "</p><h2>Lent agreement</h2>";
  h += '<dl class="kv">' +
    "<dt>Item</dt><dd>" + esc(it ? equipLabel(it) : "Loan item") + "</dd>" +
    "<dt>Borrower</dt><dd>" + (canSee && loan.borrower ? esc(loan.borrower) : "The caller") + "</dd>" +
    "<dt>Agreed</dt><dd>" + (loan.loanAgreed ? "Yes — the borrower agreed to the loan" : "No") + "</dd>" +
    "<dt>Collateral</dt><dd>" + (loan.collateralCollected ? "Collected" + (loan.collateralNote ? " — " + esc(loan.collateralNote) : "") : "None collected") + "</dd>" +
    (loan.dueDate ? "<dt>Due back</dt><dd>" + esc(fmtDay(loan.dueDate)) + (loanOverdue(loan) ? ' <span class="badge eq-late">Overdue</span>' : "") + "</dd>" : "") +
    "<dt>Status</dt><dd>" + (loan.status === "out" ? "Out on loan" : "Returned") + "</dd>" +
    "<dt>Made</dt><dd>" + esc(whenText(loan.createdAt)) + "</dd></dl>";
  h += '<div class="dlg-foot"><button class="btn secondary btn-block" data-action="open-call" data-id="' + c.id + '">Back to the call</button></div>';
  return h;
}

/* ----- in-app confirm / rename dialogs -----
   The browser's own confirm and prompt boxes look like an error on a
   phone and can't be styled; they also break the installed-app feel.
   These use the one shared <dialog> instead (still one dialog at a
   time: a confirm asked from inside the call detail replaces its
   content). */
function askConfirm(title, msg, yesLabel, onYes, danger) {
  App.pendingAsk = onYes;
  openDialog("<h2>" + esc(title) + "</h2><p>" + esc(msg) + "</p>" +
    '<div class="btn-row dlg-foot"><button class="btn' + (danger ? " danger" : "") + '" data-action="ask-yes">' + esc(yesLabel) + "</button>" +
    '<button class="btn secondary" data-action="close-dialog">Cancel</button></div>');
}
// onSave(value) returns a Store result ({ok, error}); an error shows
// inline and keeps the dialog open.
function askText(title, label, value, saveLabel, onSave, opts) {
  App.pendingAsk = onSave;
  opts = opts || {};
  var ph = opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : "";
  openDialog("<h2>" + esc(title) + '</h2><form id="ask-form" novalidate><label for="ask-input">' + esc(label) + "</label>" +
    (opts.multiline
      ? '<textarea id="ask-input" name="value" rows="4"' + ph + ">" + esc(value || "") + "</textarea>"
      : '<input type="' + (opts.type || "text") + '" id="ask-input" name="value" autocomplete="off"' + ph + (opts.min ? ' min="' + esc(opts.min) + '"' : "") + ' value="' + esc(value || "") + '">') +
    '<div id="dlg-error" class="dlg-error" role="alert" hidden></div>' +
    '<div class="btn-row dlg-foot"><button class="btn" type="submit">' + esc(saveLabel) + "</button>" +
    '<button class="btn secondary" type="button" data-action="close-dialog">Cancel</button></div></form>');
  var inp = $("#ask-input"); if (inp) { inp.focus(); inp.select(); }
}

/* ----- call detail dialog ----- */
function openDialog(html) {
  $("#dlg-body").innerHTML = html;
  var d = $("#dlg");
  if (!d.open) { d.showModal(); pushOverlayState(); }
}
function closeDialog() { var d = $("#dlg"); if (d.open) d.close(); }
// Friendly close-outcome labels (stored codes stay the OUTCOMES values).
// Nothing is pre-selected — closing requires picking one.
var OUTCOME_LABELS = {
  Received: ["Received", "Help was given and the caller was taken care of"],
  OnTheWay: ["On the way", "Help was on the way when the call ended"],
  NeedsCoordinator: ["Needs coordinator", "Passed to a coordinator to follow up"],
  Interstate: ["Interstate", "Out-of-area / interstate call"],
  NotCorrected: ["Not corrected", "Could not be fixed on scene"],
  Corrected: ["Corrected", "Fixed on scene — caller is good to go"],
  Cancelled: ["Cancelled", "Caller cancelled before help arrived"]
};

// Display label for a stored outcome code (codes stay in the store;
// only the display uses friendly text with spaces). Defined here,
// next to OUTCOME_LABELS; callCard() above may call it because it only
// runs after the whole script has loaded.
function outcomeLabel(code) { var L = OUTCOME_LABELS[code]; return L ? L[0] : (code || ""); }

// Call detail (redesigned 2026-11-25): a header (incident, time, nature,
// state chips), the address with one-tap Call / Maps, a facts list, then
// one titled section per thing you can do. Every rule and every
// role check is the same as before — only the layout changed.
// Optional facts with no value (coordinates, maps link) are left out
// instead of showing a row of dashes.
function statusText(c) {
  var s = c.status === "open" ? "Open" : (c.status === "draft" ? "Draft" : "Closed");
  return s + (c.outcome ? " (" + outcomeLabel(c.outcome) + ")" : "");
}
function callDetailHTML(c) {
  var me = Store.me();
  var canSee = Store.canSeeCaller(c, me.id);
  var responding = Store.isResponding(c, me.id);
  var grant = Store.activeGrant(c.id, me.id);
  // The signed-in member's own request for this call, if any: prefer
  // a pending one, then an active approved grant, then the most recent
  // decided one. Shown as a status line below (item 4a) so a member
  // can see where their request stands after the toast fades.
  var myReq = null;
  if (me.role === "member" || me.role === "coordinator") {
    var myReqs = Store.state.hiddenRequests.filter(function (r) { return r.callId === c.id && r.requesterId === me.id; });
    var nowMs = Date.now();
    myReq = myReqs.find(function (r) { return r.status === "pending"; }) ||
      myReqs.find(function (r) { return r.status === "approved" && (!r.expiresAt || new Date(r.expiresAt).getTime() > nowMs); }) ||
      (myReqs.length ? myReqs[0] : null);
  }
  var tel = canSee ? esc(c.callerPhone.replace(/[^0-9+]/g, "")) : "";
  var mapsUrl = navUrl(c);
  if (canSee && c.status !== "draft" && (c.callerName || c.callerPhone)) Store.noteCallerView(c.id, me.id);

  var chips = ['<span class="badge st-' + esc(c.status) + '">' + esc(statusText(c)) + "</span>"];
  if (c.urgent) chips.push('<span class="badge urgent">Urgent</span>');
  if (c.status === "open" && c.responders.length) chips.push('<span class="badge covered">Covered</span>');
  if (c.backupNeeded) chips.push('<span class="badge backup">Backup needed</span>');

  var h = '<p class="detail-kicker">' + esc(c.incident) + " · " + esc(whenText(c.createdAt)) + "</p>" +
    "<h2>" + esc(c.nature) + "</h2>" +
    '<div class="badges">' + chips.join(" ") + "</div>";
  // A flagged caller's note leads the sheet, for anyone allowed to see
  // the caller (the flag is about the caller, so it follows the same
  // privacy rule as the caller's name and number).
  var flag = canSee ? Store.callerFlag(c.callerPhone) : null;
  if (flag) h += '<div class="flag-warn" role="note"><strong>Flagged caller' + (flag.category ? ": " + esc(flagCatLabel(flag.category)) : "") + ".</strong> " + esc(flag.note) + "</div>";
  // Address notes can hold gate codes, so they follow the caller
  // privacy rule (UX review R5, 2026-11-30).
  var addrNote = canSee && c.address ? Store.addressNote(c.address) : "";
  h += '<div class="detail-addr"><span class="ic">' + ICONS.pin + "</span><span>" + esc(locText(c)) +
    (c.crossStreets ? '<span class="detail-xst">' + esc(c.crossStreets) + "</span>" : "") +
    (addrNote ? '<span class="addr-note">' + esc(addrNote) + "</span>" : "") + "</span></div>";
  // One big Navigate button opens the address in Maps (Railway's call
  // screen leads with it); Call caller sits under it when allowed.
  h += '<a class="btn btn-block detail-nav" href="' + esc(mapsUrl) + '" target="_blank" rel="noopener">' + ICONS.route + "<span>Navigate</span></a>";
  // The responder's own on-scene button sits right under Navigate
  // (UX review W10, 2026-11-30): it is the one thing they tap there.
  if (c.status === "open" && responding) {
    var mine = c.responders.find(function (x) { return x.userId === me.id; });
    h += '<section class="detail-sec onscene-top"><h3>On scene</h3>' + (mine.onSceneAt
      ? '<p class="detail-note">You marked yourself on scene at ' + esc(whenText(mine.onSceneAt)) + '.</p><button class="btn secondary" data-action="off-scene" data-id="' + c.id + '" data-user="' + me.id + '">Not on scene yet</button>'
      : '<button class="btn btn-block go" data-action="on-scene" data-id="' + c.id + '" data-user="' + me.id + '">I’m on scene</button>') +
      (Store.can("unassign") ? "" : '<p class="detail-note">Only a dispatcher can take you off this call.</p>') + "</section>";
  }
  if (canSee && hasPhone(c)) h += '<div class="detail-quick"><a class="btn secondary" href="tel:' + tel + '">' + ICONS.phone + "<span>Call caller</span></a>" +
    '<a class="btn secondary" href="' + esc(smsHref(tel, c)) + '">' + ICONS.chat + "<span>Text caller</span></a></div>";
  if (c.status === "open" && !c.responders.length && Store.can("create-call")) {
    var sentBefore = c.notify !== false || c.alertAgainAt;
    h += '<div class="nudge" role="note"><p><strong>Nobody has responded yet.</strong> ' +
      (c.alertAgainAt ? "Alert last sent again " + esc(whenText(c.alertAgainAt)) + "." : (c.notify === false ? "This call went out without an alert." : "Put out " + esc(whenText(c.createdAt)) + ".")) + "</p>" +
      '<button class="btn secondary" data-action="resend-alert" data-id="' + c.id + '">' + ICONS.bell + "<span>" + (sentBefore ? "Send the alert again" : "Send an alert") + "</span></button></div>";
  }

  // Status is the first badge and cross streets sit under the
  // address, so neither repeats here (UX review C7).
  h += '<dl class="kv detail-kv"><dt>Vehicle</dt><dd>' + esc(vehicleText(c) || "—") + "</dd>" +
    "<dt>Notes</dt><dd>" + esc(c.notes || "—") + "</dd>";
  if (c.coordinates) h += "<dt>Coordinates</dt><dd>" + esc(c.coordinates) + "</dd>";
  if (c.mapsLink && isSafeMapsLink(c.mapsLink)) h += '<dt>Maps link</dt><dd><a href="' + esc(c.mapsLink) + '" target="_blank" rel="noopener">' + esc(c.mapsLink) + "</a></dd>";
  if (canSee) {
    h += "<dt>Caller</dt><dd>" + esc(callerText(c)) + " — " + (hasPhone(c) ? "<a href=\"tel:" + tel + "\">" + esc(c.callerPhone) + "</a>" : "No callback number") + repeatCallerHTML(c) + "</dd>";
  } else if (c.status === "closed") {
    // Responders CAN still see the caller on a closed call (owner
    // reversal 2026-11-17); only non-responders need a grant.
    h += "<dt>Caller</dt><dd class=\"muted\">Hidden after close. Members who responded can still see it.</dd>";
  } else {
    h += "<dt>Caller</dt><dd class=\"muted\">Hidden. Shown while you respond, or once a dispatcher approves.</dd>";
  }
  if (myReq) {
    var reqText;
    if (myReq.status === "pending") reqText = "Pending dispatcher approval.";
    else if (myReq.status === "approved") {
      if (myReq.expiresAt && new Date(myReq.expiresAt).getTime() <= Date.now()) reqText = "Approved grant expired " + fmtDT(myReq.expiresAt) + " — you can request again.";
      else reqText = "Approved — you can see the caller" + (myReq.expiresAt ? " until " + fmtDT(myReq.expiresAt) : "") + ".";
    } else reqText = "Denied by a dispatcher — you can request again.";
    h += "<dt>Your request</dt><dd>" + reqText + "</dd>";
  }
  h += "<dt>Responding</dt><dd>" + (c.responders.length ? c.responders.map(function (r) { return userName(r.userId) + (r.onSceneAt ? " (On scene since " + esc(whenText(r.onSceneAt)) + ")" : " (ETA " + esc(r.eta) + ")"); }).join(", ") : (c.status === "closed" ? "No responders" : "No one yet")) + "</dd>";
  h += "<dt>Backup</dt><dd>" + (c.backupNeeded ? "NEEDED — alerted: " + esc(joinAnd(Store.backupRecipientNames())) : "Not needed") + "</dd>";
  // Equipment out (Fix 1, v2 test): one row per item, with a Return
  // control for dispatcher/coordinator right here. Hidden for other
  // roles (hide, don't disable).
  var equipOutHTML;
  if (!c.equipmentOut.length) equipOutHTML = "None";
  else {
    equipOutHTML = c.equipmentOut.map(function (id) {
      var it = Store.item(id);
      var name = it ? esc(equipLabel(it)) : esc(id);
      return '<span class="equip-out-row"><span>' + name + "</span></span>";
    }).join("");
  }
  h += "<dt>Equipment out</dt><dd>" + equipOutHTML + "</dd>";
  // Loans stay tied to the call, not to its status, so they show here
  // after a close and a reopen too (UX review E5, 2026-11-30). The
  // borrower is usually the caller, so the name follows the caller rule.
  var callLoans = Store.state.loans.filter(function (l) { return l.callId === c.id && l.status === "out"; });
  if (callLoans.length) h += "<dt>On loan</dt><dd>" + callLoans.map(function (l) {
    var it = Store.item(l.itemId);
    return '<span class="equip-out-row"><span>' + esc(it ? equipLabel(it) : "Loan item") + (canSee && l.borrower ? " to " + esc(l.borrower) : "") +
      (l.dueDate ? ", due " + esc(fmtDay(l.dueDate)) : "") + (loanOverdue(l) ? ' <span class="badge eq-late">Overdue</span>' : "") + "</span></span>";
  }).join("") + "</dd>";
  h += "</dl>";
  // Dispatchers can fix a call once it is out (2026-11-29).
  // One ask for the caller's details, open or closed (UX review
  // W13/C6, 2026-11-30). Hidden while a request is pending or a grant
  // already covers the caller.
  if ((me.role === "member" || me.role === "coordinator") && !canSee && (c.status === "open" || c.status === "closed") &&
      !(myReq && myReq.status === "pending") && !grant && (c.status === "closed" || hasPhone(c))) {
    h += '<button class="btn secondary btn-block" data-action="request-caller" data-id="' + c.id + '">Ask for caller details</button>' +
      '<p class="muted ask-hint">A dispatcher has to approve it.</p>';
  }
  // Dispatchers can fix a call once it is out (2026-11-29). Less-used
  // tools sit under More (UX review H13/C8, 2026-11-30).
  var staff = Store.can("create-call");
  var moreBtns = "";
  if (staff && (c.status === "open" || c.status === "closed")) {
    if (c.address) moreBtns += '<button class="btn secondary" data-action="address-note" data-id="' + c.id + '">' + (addrNote ? "Edit address note" : "Address note") + "</button>";
    if (canSee && hasPhone(c)) moreBtns += flag
      ? '<button class="btn secondary" data-action="flag-caller" data-id="' + c.id + '">Edit flag</button><button class="btn secondary" data-action="unflag-caller" data-id="' + c.id + '">Remove flag</button>'
      : '<button class="btn secondary" data-action="flag-caller" data-id="' + c.id + '">Flag caller</button>';
  }
  if (c.status === "open" && Store.can("unassign")) {
    c.responders.forEach(function (r) {
      moreBtns += '<button class="btn secondary" data-action="unassign" data-id="' + c.id + '" data-user="' + r.userId + '">Unassign ' + userName(r.userId) + "</button>";
    });
  }
  if (staff && (c.status === "open" || c.status === "closed")) {
    h += '<div class="btn-row detail-edit"><button class="btn secondary" data-action="edit-call" data-id="' + c.id + '">' + ICONS.edit + "<span>Edit call</span></button></div>";
  }
  if (moreBtns) h += '<details class="more detail-more"><summary>More</summary><div class="btn-row">' + moreBtns + "</div></details>";

  if (c.status === "open") {
    if (Store.can("respond") && !responding) {
      h += '<section class="detail-sec"><h3>Respond</h3><form id="respond-form" data-call="' + c.id + '">' +
        '<label for="eta">Your ETA</label><input type="text" id="eta" name="eta" placeholder="e.g. 15 min" autocomplete="off">' +
        '<div class="eta-chips" role="group" aria-label="Quick ETA">' + ["10 min", "15 min", "20 min", "30 min"].map(function (v) {
          return '<button type="button" class="chip" data-eta="' + v + '">' + v + "</button>";
        }).join("") + "</div>" +

        '<div id="dlg-error" class="dlg-error" role="alert" hidden></div>' +
        '<div><button class="btn btn-block" type="submit">Respond</button></div></form></section>';
    }
    var people = "";
    if (Store.can("backup") || responding) {
      people += c.backupNeeded
        ? '<button class="btn secondary" data-action="backup-clear" data-id="' + c.id + '">Got backup</button>'
        : '<button class="btn" data-action="backup-request" data-id="' + c.id + '">Need backup</button>';
    }
    if (Store.can("assign")) people += '<button class="btn secondary" data-action="add-member" data-id="' + c.id + '">Add member</button>';
    if (Store.can("assign")) {
      c.responders.forEach(function (r) {
        if (r.userId === me.id) return; // own status lives under "On scene"
        people += r.onSceneAt
          ? '<button class="btn secondary" data-action="off-scene" data-id="' + c.id + '" data-user="' + r.userId + '">' + "Undo " + esc(responderLabel(Store.user(r.userId))) + " on scene</button>"
          : '<button class="btn secondary" data-action="on-scene" data-id="' + c.id + '" data-user="' + r.userId + '">Mark ' + esc(responderLabel(Store.user(r.userId))) + " on scene</button>";
      });
    }
    if (people) h += '<section class="detail-sec"><h3>People</h3><div class="btn-row">' + people + "</div></section>";
    if (responding || Store.can("create-call")) {
      // Equipment comes from the garage by item number (2026-11-29):
      // one button opens the picker (search, type a number, or scan
      // its QR code) instead of a button per item. The button is
      // always here — the picker lends loan items too (2026-12-05),
      // so it is not gated on call equipment being in stock.
      var inStock = Store.state.equipment.filter(function (e) { return e.status === "in-stock"; }).length;
      // Items out on this call, each with its own Mark returned (UX
      // review W3, 2026-11-30: return lives with the equipment).
      var outRows = c.equipmentOut.map(function (id) {
        var it = Store.item(id);
        return '<div class="equip-out-row eq-out-line"><span>' + (it ? esc(equipLabel(it)) : esc(id)) + "</span>" +
          (Store.can("close") ? '<button class="btn small equip-return" data-action="return-equipment" data-item="' + id + '" data-id="' + c.id + '">Mark returned</button>' : "") + "</div>";
      }).join("");
      h += '<section class="detail-sec"><h3>Equipment on this call</h3>' + outRows +
        '<button class="btn secondary btn-block" data-action="equip-picker" data-id="' + c.id + '">' + ICONS.wrench + "<span>Add equipment</span></button>" +
        '<p class="muted">' + (inStock
          ? inStock + (inStock === 1 ? " item" : " items") + " in stock. Search, type an item number, or scan its QR code."
          : "Nothing in stock right now. Search, type an item number, or scan its QR code.") + "</p>";
      // Lent agreement (2026-12-05): one button per loan item
      // waiting on this call, and one per loan already made from it.
      var lentBtns = (c.lentPending || []).map(function (pid) {
        var pit = Store.item(pid); if (!pit) return "";
        return '<button class="btn secondary btn-block" data-action="lent-agree" data-item="' + pit.id + '" data-id="' + c.id + '">Lent agreement — ' + esc(pit.name) + "</button>";
      }).join("");
      lentBtns += callLoans.map(function (l) {
        var lit = Store.item(l.itemId);
        return '<button class="btn secondary btn-block" data-action="lent-view" data-loan="' + l.id + '" data-id="' + c.id + '">Lent agreement — ' + esc(lit ? lit.name : "Loan item") + " (agreed)</button>";
      }).join("");
      if (lentBtns) h += '<div class="btn-stack">' + lentBtns + "</div>";
      h += "</section>";
    }
    if (Store.can("close")) {
      var stillOut = c.equipmentOut.map(function (id) { var it = Store.item(id); return it ? equipLabel(it) : id; });
      h += '<section class="detail-sec"><h3>Close this call</h3><form id="close-form" class="outcomes" data-call="' + c.id + '"' + (stillOut.length ? ' data-equip-out="1"' : "") + ">" +
        (stillOut.length ? '<p class="close-warn" role="note">Still out on this call: ' + esc(stillOut.join(", ")) + ". Closing returns " + (stillOut.length === 1 ? "it" : "them") + " to stock.</p>" : "") +
        '<label for="close-outcome">Outcome</label><select id="close-outcome" name="outcome"><option value="" disabled selected>Choose an outcome…</option>' +
        OUTCOMES.map(function (o) { var L = OUTCOME_LABELS[o]; return '<option value="' + o + '">' + esc(L[0]) + " — " + esc(L[1]) + "</option>"; }).join("") + "</select>" +
        '<div id="dlg-error" class="dlg-error" role="alert" hidden></div>' +
        '<div><button class="btn danger btn-block" type="submit">' + (stillOut.length ? "Return equipment and close" : "Close call") + "</button></div></form></section>";
    }
  }
  if (c.status === "draft" && Store.can("create-call")) {
    h += '<section class="detail-sec"><h3>Draft</h3><div class="btn-row">' +
      '<button class="btn" data-action="put-out" data-id="' + c.id + '">Put out this draft</button>' +
      '<button class="btn secondary" data-action="edit-draft" data-id="' + c.id + '">Edit draft</button>' +
      '<button class="btn danger" data-action="delete-draft" data-id="' + c.id + '">Delete draft</button></div></section>';
  }
  if (c.status === "closed") {
    if (Store.can("reopen")) h += '<button class="btn" data-action="reopen" data-id="' + c.id + '">Reopen call</button><p class="muted ask-hint">Responders and equipment stay as they were.</p>';
  }
  h += timelineHTML(c);
  if (staff && c.status !== "draft") {
    var views = Store.callerViewsFor(c.id);
    if (views.length) h += '<details class="more caller-views"><summary>Who saw the caller (' + views.length + ")</summary><ol class=\"timeline\">" +
      views.map(function (v) { return '<li><span class="tl-at">' + esc(whenText(v.at)) + '</span><span class="tl-text">' + userName(v.userId) + "</span></li>"; }).join("") + "</ol></details>";
  }
  h += '<div class="dlg-foot"><button class="btn secondary btn-block" data-action="close-dialog">Cancel</button></div>';
  return h;
}
// Text caller opens the phone's own messages app with the first
// responder's ETA filled in (owner, 2026-11-30): "On the way, about
// 15 min." The member still reads it and taps Send there.
function etaTextFor(c) {
  if (c.status !== "open") return "";
  var r = c.responders.find(function (x) { return x.eta && x.eta !== "—"; });
  return r ? "On the way, about " + r.eta + "." : "";
}
function smsHref(tel, c) {
  var body = etaTextFor(c);
  return "sms:" + tel + (body ? "?&body=" + encodeURIComponent(body) : "");
}
// Empty screens (UX review item 16, owner's "let's try it" 2026-11-30):
// say what's missing, where it will come from, and the next step when
// there is one.
function emptyBox(text, hint, btn) {
  return '<div class="empty"><span>' + text + "</span>" + (hint ? '<span class="empty-hint">' + hint + "</span>" : "") + (btn || "") + "</div>";
}
// "Silver Honda Accord · plate ABC-1234"
function vehicleText(c) {
  var v = [c.vehicleColor, c.vehicle].filter(Boolean).join(" ");
  if (c.plate) v += (v ? " · " : "") + "plate " + c.plate;
  return v;
}
// Earlier calls from the same number (only shown with the caller).
function repeatCallerHTML(c) {
  var past = Store.pastCallsFrom(c.callerPhone, c.id);
  if (!past.length) return "";
  return '<span class="repeat-caller">Called ' + (past.length === 1 ? "once" : past.length + " times") + " before: " +
    past.slice(0, 3).map(function (p) { return esc(p.incident) + " (" + esc(fmtDate(p.createdAt)) + ")"; }).join(", ") + (past.length > 3 ? " and more" : "") + "</span>";
}
// Dates for loan due dates: "YYYY-MM-DD" in the device's own day.
function isDateStr(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && isFinite(new Date(s + "T12:00:00")); }
function todayStr() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function fmtDay(s) { var d = new Date(s + "T12:00:00"); return isFinite(d) ? d.toLocaleDateString([], { month: "short", day: "numeric" }) : s; }
function loanOverdue(l) { return l.status === "out" && !!l.dueDate && l.dueDate < todayStr(); }
function fmtDate(s) { var d = new Date(s); return isFinite(d) ? d.toLocaleDateString([], { month: "short", day: "numeric" }) : ""; }
// Call timeline: oldest first, who did it after the time.
function timelineHTML(c) {
  var ev = (c.events || []).slice().sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); });
  if (!ev.length) return "";
  return '<section class="detail-sec"><h3>Timeline</h3><ol class="timeline">' + ev.map(function (e) {
    var who = e.by ? Store.user(e.by) : null;
    return '<li><span class="tl-at">' + esc(whenText(e.at)) + '</span><span class="tl-text">' + esc(e.text) +
      (who && e.text.indexOf(who.name) !== 0 ? '<span class="tl-by"> · ' + esc(who.name) + "</span>" : "") + "</span></li>";
  }).join("") + "</ol></section>";
}

/* ----- equipment, loans, contacts, dashboard, reports, history ----- */
function viewEquipment() {
  var me = Store.me();
  var canManage = Store.can("manage-inventory");
  var h = "<h1>Equipment</h1>";
  h += '<p class="muted">Items go on a call from the call’s Add equipment button.</p>';
  var eqBtns = (canManage ? '<button class="btn" data-action="equip-add">Add equipment item</button>' : "") +
    (canManage || Store.can("create-call") ? '<button class="btn secondary" data-action="tab" data-tab="labels">' + ICONS.qr + "<span>Print QR labels</span></button>" : "");
  if (eqBtns) h += '<div class="btn-row">' + eqBtns + "</div>";
  // Heading order (UX review A8): item cards are h3, so they sit under
  // an h2, the same as the Loans list below.
  h += "<h2>Items</h2>";
  h += '<div class="search-box"><label for="equip-search" class="sr-only">Search equipment</label>' +
    '<input type="search" id="equip-search" placeholder="Search item number or name…" autocomplete="off" value="' + esc(App.equipPageQuery || "") + '"></div>';
  h += '<div id="equip-list">' + equipListHTML() + "</div>";
  return h + equipLoansHTML();
}
function equipListHTML() {
  var me = Store.me();
  var canManage = Store.can("manage-inventory");
  var KIND = { "call-only": "Call use", "loan-only": "Loan" };
  var STAT = { "in-stock": ["In stock", "ok"], "out-on-call": ["On a call", "out"], "out-on-loan": ["On loan", "out"] };
  var q = (App.equipPageQuery || "").trim().toLowerCase();
  var words = q ? q.split(/\s+/) : [];
  var list = Store.state.equipment.filter(function (e) { var t = ((e.tag || "") + " " + normCode(e.tag) + " " + e.name).toLowerCase(); return words.every(function (w) { return t.indexOf(w) !== -1; }); });
  var inStock = Store.state.equipment.filter(function (e) { return e.status === "in-stock"; }).length;
  var h = '<p class="search-count">' + (words.length ? list.length + " of " + Store.state.equipment.length + " items match" : Store.state.equipment.length + " items · " + inStock + " in stock") + "</p>";
  return h + (list.map(function (e) {
    var onCall = e.callId ? Store.call(e.callId) : null;
    var st = STAT[e.status] || [e.status, ""];
    // Returning an item: the people who run equipment steps (decided:
    // the member on the call, a dispatcher, or the inventory manager).
    // Other members don't get the button (hide, don't disable).
    var canReturn = e.status !== "in-stock" && (Store.can("close") || canManage || e.checkedOutBy === me.id ||
      (onCall && Store.isResponding(onCall, me.id)));
    return '<article class="card light item"><div class="item-head"><h3>' + (e.tag ? '<span class="eq-tag">' + esc(e.tag) + "</span> " : "") + esc(e.name) + '</h3><span class="badge eq-' + st[1] + '">' + esc(st[0]) + "</span></div>" +
      '<p class="muted">' + esc(KIND[e.kind] || e.kind) + " · " + (onCall ? "On " + esc(onCall.incident) + (e.checkedOutBy ? " — checked out by " + userName(e.checkedOutBy) : "") : "In stock") + "</p>" +
      (canReturn ? '<button class="btn small" data-action="return-equipment" data-item="' + e.id + '">Mark returned</button>' : "") +
      (canManage ? '<button class="btn small secondary" data-action="equip-edit" data-item="' + e.id + '">Edit</button>' : "") +
      "</article>";
  }).join("") || (words.length ? '<p class="empty">No item matches “' + esc(q) + "”.</p>" : (Store.can("manage-inventory")
    ? emptyBox("No equipment yet.", "Tap Add equipment item above for each item your team takes out on calls.")
    : emptyBox("No equipment yet.", "An inventory manager adds the items."))));
}
function equipLoansHTML() {
  // Loans (2026-11-29, owner's yes): Out or Returned, and whether the
  // collateral was collected, with the one next action.
  var out = Store.state.loans.filter(function (l) { return l.status === "out"; });
  // Overdue first, then the soonest due, then the rest.
  out.sort(function (a, b) { return (a.dueDate || "9999") < (b.dueDate || "9999") ? -1 : (a.dueDate || "9999") > (b.dueDate || "9999") ? 1 : 0; });
  var lateN = out.filter(loanOverdue).length;
  var h = "<h2>Loans" + (lateN ? ' <span class="badge eq-late">' + lateN + " overdue</span>" : "") + "</h2>";
  var back = Store.state.loans.filter(function (l) { return l.status !== "out"; });
  var card = function (l) {
    var it = Store.item(l.itemId), lc = Store.call(l.callId);
    var isOut = l.status === "out";
    var late = loanOverdue(l);
    var dueLine = isOut && l.dueDate ? '<p class="loan-due' + (late ? " late" : "") + '">' + (late ? "Overdue: was due back " : "Due back ") + esc(fmtDay(l.dueDate)) + "</p>" : "";
    var coll = (l.collateralCollected
      ? '<p class="loan-coll ok">Collateral collected</p>'
      : '<p class="loan-coll ' + (isOut ? "warn" : "") + '">No collateral collected</p>') +
      (l.collateralNote ? '<p class="loan-note"><span>Collateral notes:</span> ' + esc(l.collateralNote) + "</p>" : "");
    var notesBtn = l.collateralCollected ? '<button class="btn small secondary" data-action="loan-collateral" data-id="' + l.id + '">' + (l.collateralNote ? "Edit collateral notes" : "Add collateral notes") + "</button>" : "";
    return '<article class="card light item loan"><div class="item-head"><h3>' + (it && it.tag ? '<span class="eq-tag">' + esc(it.tag) + "</span> " : "") +
      "Loan — " + esc(it ? it.name : l.itemId) + " to " + esc(l.borrower) + '</h3><span class="badge ' + (late ? "eq-late" : isOut ? "eq-out" : "eq-ok") + '">' + (late ? "Overdue" : isOut ? "Out" : "Returned") + "</span></div>" +
      '<p class="muted">' + (lc ? esc(lc.incident) + " · " : "") + "Out since " + fmtDT(l.createdAt) + (l.returnedAt ? " · Returned " + fmtDT(l.returnedAt) : "") + "</p>" + dueLine + coll +
      (isOut ? '<div class="btn-row">' + '<button class="btn small" data-action="loan-return" data-id="' + l.id + '">Mark returned</button>' +
        (l.collateralCollected ? notesBtn : '<button class="btn small secondary" data-action="loan-collateral" data-id="' + l.id + '">Collateral collected</button>') +
        '<button class="btn small secondary" data-action="loan-due" data-id="' + l.id + '">' + (l.dueDate ? "Change due date" : "Set due date") + "</button></div>" : (notesBtn ? '<div class="btn-row">' + notesBtn + "</div>" : "")) +
      "</article>";
  };
  h += out.length ? out.map(card).join("") : emptyBox("No items out on loan.", "Lend an item from a call’s sheet, under Equipment on this call.");
  if (back.length) h += '<h3 class="eq-h">Returned</h3>' + back.slice(0, 10).map(card).join("");
  return h;
}

function telLink(phone) {
  var digits = String(phone || "").replace(/[^0-9+]/g, "");
  if (!digits) return "—";
  return '<a href="tel:' + esc(digits) + '">' + esc(phone) + "</a>";
}

function viewContacts() {
  return "<h1>Contacts</h1>" +
    '<div class="table-scroll"><table><tr><th>Name</th><th>Role</th><th>Phone</th></tr>' +
    Store.state.users.map(function (u) { return "<tr><td>" + esc(u.name) + "</td><td>" + roleLabel(u.role) + (u.inventoryManager ? " + inventory" : "") + "</td><td>" + telLink(u.phone) + "</td></tr>"; }).join("") + "</table></div>";
}

// Activity (2026-11-29, owner's yes): My stats, the calls report and
// my past calls on one page instead of three.
function viewActivity() {
  var me = Store.me();
  var now = Date.now(), month = 30 * 24 * 3600 * 1000;
  var inMonth = function (c) { return new Date(c.createdAt).getTime() > now - month; };
  var myCalls = Store.state.calls.filter(function (c) { return Store.isResponding(c, me.id); });
  var myCovered = Store.state.calls.filter(function (c) { return c.status === "closed" && inMonth(c) && Store.isResponding(c, me.id); }).length;
  var tile = function (n, label, note) {
    return '<div class="stat stat-big"><span class="stat-n">' + n + '</span><span class="stat-l">' + label + "</span>" + (note ? '<span class="stat-note">' + note + "</span>" : "") + "</div>";
  };
  var h = "<h1>Activity</h1><h2>My stats</h2><div class=\"stats stats-2\">" +
    tile(myCalls.length, "Calls I’m on") +
    tile(myCovered, "Covered by me (last 30 days)") + "</div>" +
    '<p class="muted">Covered means I responded and the call then closed.</p>';
  if (Store.can("org-dashboard")) {
    var callsM = Store.state.calls.filter(inMonth);
    var coveredM = callsM.filter(function (c) { return c.status === "closed" && c.responders.length; }).length;
    var openM = callsM.filter(function (c) { return c.status === "open"; }).length;
    var prevCovered = Store.state.calls.filter(function (c) { var t = new Date(c.createdAt).getTime(); return c.status === "closed" && c.responders.length && t <= now - month && t > now - 2 * month; }).length;
    var cmp = coveredM > prevCovered ? "up" : (coveredM < prevCovered ? "down" : "same");
    h += "<h2>Organisation stats (last 30 days)</h2><div class=\"stats stats-3\">" +
      tile(openM, "Open calls") +
      tile(coveredM, "Covered calls", (cmp === "same" ? "Same as" : (cmp === "up" ? "Up from" : "Down from")) + " the previous 30 days (" + prevCovered + ")") +
      tile(callsM.length, "Total calls") + "</div>";
  }
  var mine = Store.state.calls.filter(function (c) { return c.status === "closed" && Store.isResponding(c, me.id); });
  h += '<h2>My past calls</h2><div class="home-compact past-calls">' + (mine.length ? mine.map(function (c) { return homeRow(c, outcomeLabel(c.outcome), ""); }).join("")
    : emptyBox("No closed calls you responded to yet.", "Calls you respond to show here once they close.")) + "</div>";
  if (Store.can("reports")) {
    var closed = Store.state.calls.filter(function (c) { return c.status === "closed"; });
    h += '<h2>Calls report</h2><button class="btn" data-action="export-csv">Download CSV</button>' +
      '<div class="table-scroll"><table class="stack-narrow"><thead><tr><th>Incident</th><th>Date</th><th>Nature</th><th>Address</th><th>Outcome</th><th>Responders</th></tr></thead><tbody>' +
      closed.map(function (c) { return "<tr><td data-label=\"Incident\">" + esc(c.incident) + "</td><td data-label=\"Date\">" + fmtDT(c.closedAt) + "</td><td data-label=\"Nature\">" + esc(c.nature) + "</td><td data-label=\"Address\">" + esc(locText(c)) + "</td><td data-label=\"Outcome\">" + esc(outcomeLabel(c.outcome)) + "</td><td data-label=\"Responders\">" + c.responders.map(function (r) { return userName(r.userId); }).join(", ") + "</td></tr>"; }).join("") + "</tbody></table></div>";
  }
  return h;
}

// QR labels for the garage (2026-11-29): one sticker per item with its
// QR code (holding just the item number) and the number in print.
function viewLabels() {
  var q = (App.equipPageQuery || "").trim().toLowerCase();
  var words = q ? q.split(/\s+/) : [];
  var list = Store.state.equipment.filter(function (e) { var t = ((e.tag || "") + " " + normCode(e.tag) + " " + e.name).toLowerCase(); return e.tag && words.every(function (w) { return t.indexOf(w) !== -1; }); })
    .sort(function (a, b) { return String(a.tag).localeCompare(String(b.tag), undefined, { numeric: true }); });
  var h = '<div class="labels-head"><h1>QR labels</h1><p class="muted">' + list.length + (list.length === 1 ? " label" : " labels") + (words.length ? " matching “" + esc(q) + "”" : "") +
    ". Print on sticker paper and stick each on its item.</p>" +
    '<div class="btn-row"><button class="btn" data-action="print-labels">' + ICONS.qr + "<span>Print</span></button>" +
    '<button class="btn secondary" data-action="tab" data-tab="equipment">Back to equipment</button></div></div>';
  h += '<div class="labels">' + list.map(function (e) {
    return '<div class="label">' + QR.svg(e.tag, "QR code for " + esc(e.tag)) + '<div class="label-text"><strong>' + esc(e.tag) + "</strong><span>" + esc(e.name) + "</span></div></div>";
  }).join("") + "</div>";
  return h;
}

function viewRequests() {
  var h = "<h1>Hidden-data requests</h1><p class=\"muted\">Members asking to see a caller’s name and number. Approve for a set time or deny.</p>";
  var pend = Store.state.hiddenRequests.filter(function (r) { return r.status === "pending"; });
  var done = Store.state.hiddenRequests.filter(function (r) { return r.status !== "pending"; });
  h += "<h2>Pending</h2>" + (pend.length ? pend.map(function (r) {
    var c = Store.call(r.callId);
    return '<article class="card light item"><h3>' + userName(r.requesterId) + " — " + esc(c ? c.incident : r.callId) + "</h3>" +
      '<p>Fields: ' + esc(r.fields.join(", ")) + "</p>" +
      '<label for="dur-' + r.id + '">Grant duration</label><select id="dur-' + r.id + '">' + DURATIONS.map(function (m) { return '<option value="' + m + '">' + DURATION_LABELS[m] + "</option>"; }).join("") + "</select>" +
      '<div class="btn-row"><button class="btn" data-action="approve-request" data-id="' + r.id + '">Approve</button>' +
      '<button class="btn danger" data-action="deny-request" data-id="' + r.id + '">Deny</button></div></article>';
  }).join("") : emptyBox("No pending requests.", "When a member asks for a caller’s details, it shows here to approve."));
  h += "<h2>Decided (log)</h2>" + (done.length ? '<div class="table-scroll"><table class="stack-narrow"><thead><tr><th>Who</th><th>Call</th><th>Fields</th><th>Status</th><th>Duration</th><th>Approved by</th><th>Expires</th></tr></thead><tbody>' +
    done.map(function (r) { var c = Store.call(r.callId); return "<tr><td data-label=\"Who\">" + userName(r.requesterId) + "</td><td data-label=\"Call\">" + esc(c ? c.incident : r.callId) + "</td><td data-label=\"Fields\">" + esc(r.fields.join(", ")) + "</td><td data-label=\"Status\">" + esc(r.status) + "</td><td data-label=\"Duration\">" + (r.durationMinutes ? (DURATION_LABELS[r.durationMinutes] || r.durationMinutes + " min") : "—") + "</td><td data-label=\"Approved by\">" + (r.approvedBy ? userName(r.approvedBy) : "—") + "</td><td data-label=\"Expires\">" + (r.expiresAt ? fmtDT(r.expiresAt) : "—") + "</td></tr>"; }).join("") + "</tbody></table></div>" : '<p class="empty">Nothing yet.</p>');
  h += '<h2>Activity log</h2><ul class="log">' + Store.state.activityLog.slice(0, 30).map(function (a) { return '<li><span class="log-at">' + fmtDT(a.at) + "</span> " + esc(a.text) + "</li>"; }).join("") + "</ul>";
  return h;
}

/* ----- Manage tab ----- */
function viewManage() {
  var s = Store.state;
  var h = "<h1>Manage</h1>";
  if (Store.can("manage-members")) {
    h += "<h2>Members</h2><button class=\"btn\" data-action=\"member-add\">Add member</button>" +
      '<div class="table-scroll"><table><tr><th>Name</th><th>Role</th><th>Phone</th><th><span class="sr-only">Actions</span></th></tr>' +
      s.users.map(function (u) { return "<tr><td>" + esc(u.name) + "</td><td>" + roleLabel(u.role) + (u.inventoryManager ? " + inventory" : "") + "</td><td>" + telLink(u.phone) + "</td><td><button class=\"btn small secondary\" data-action=\"member-edit\" data-id=\"" + u.id + "\">Edit</button></td></tr>"; }).join("") + "</table></div>";
  }
  if (Store.can("manage-natures")) {
    h += "<h2>Call natures</h2><form id=\"nature-add-form\"><label for=\"nature-new\">Add a call nature</label><input type=\"text\" id=\"nature-new\" name=\"name\"><div><button class=\"btn\" type=\"submit\">Add nature</button></div></form>" +
      s.callNatures.map(function (n, i) {
        return '<div class="card light row nature-row"><span class="row-text">' + esc(n) + "</span>" +
          ' <button class="btn small secondary" data-action="nature-up" data-name="' + esc(n) + '">↑</button>' +
          ' <button class="btn small secondary" data-action="nature-down" data-name="' + esc(n) + '">↓</button>' +
          ' <button class="btn small secondary" data-action="nature-edit" data-name="' + esc(n) + '">Rename</button>' +
          ' <button class="btn small danger" data-action="nature-delete" data-name="' + esc(n) + '">Delete</button></div>';
      }).join("");
  }
  if (Store.can("manage-addresses")) {
    h += "<h2>Saved addresses</h2><form id=\"address-add-form\"><label for=\"addr-new\">Add a saved address</label><input type=\"text\" id=\"addr-new\" name=\"address\"><div><button class=\"btn\" type=\"submit\">Add address</button></div></form>" +
      s.savedAddresses.map(function (a) {
        var an = Store.addressNote(a);
        return '<div class="card light row"><span class="row-text">' + esc(a) + (an ? '<span class="addr-note">' + esc(an) + "</span>" : "") + "</span>" +
          ' <button class="btn small secondary" data-action="address-edit" data-addr="' + esc(a) + '">Edit</button>' +
          ' <button class="btn small secondary" data-action="address-note" data-addr="' + esc(a) + '">' + (an ? "Edit note" : "Add note") + "</button>" +
          ' <button class="btn small danger" data-action="address-delete" data-addr="' + esc(a) + '">Delete</button>' +
          ' <button class="btn small secondary" data-action="exclude-address" data-addr="' + esc(a) + '">Exclude from history suggestions</button></div>';
      }).join("") || emptyBox("No saved addresses yet.", "Add one above, or tick Save this address on New call.");
    // Excluding any address lives here, not on New call (owner's yes
    // 2026-11-30, UX review C3).
    h += "<h3>Excluded from history suggestions</h3><p class=\"muted\">Calls here stay on record but are never suggested.</p>" +
      '<form id="address-exclude-form"><label for="addr-exclude">Exclude an address</label><input type="text" id="addr-exclude" name="address" list="addr-ex-list" autocomplete="off">' +
      '<datalist id="addr-ex-list">' + s.savedAddresses.concat(Store.state.calls.map(function (c) { return c.address; })).filter(function (a, i, arr) { return a && arr.indexOf(a) === i && s.excludedAddresses.indexOf(a) === -1; }).map(function (a) { return '<option value="' + esc(a) + '">'; }).join("") + "</datalist>" +
      '<div><button class="btn secondary" type="submit">Exclude</button></div></form>' +
      (s.excludedAddresses.length ? s.excludedAddresses.map(function (a) {
        return '<div class="card light row"><span class="row-text">' + esc(a) + '</span> <button class="btn small secondary" data-action="unexclude-address" data-addr="' + esc(a) + '">Remove exclusion</button></div>';
      }).join("") : '<p class="empty">None excluded.</p>');
  }
  if (Store.can("manage-fleet")) {
    h += "<h2>Fleet</h2><form id=\"fleet-add-form\"><label for=\"fleet-new\">Add a vehicle</label><input type=\"text\" id=\"fleet-new\" name=\"name\"><div><button class=\"btn\" type=\"submit\">Add vehicle</button></div></form>" +
      s.fleet.map(function (v) {
        return '<div class="card light row"><span class="row-text">' + esc(v.name) + ' <span class="badge' + (v.active ? " eq-ok" : "") + '">' + (v.active ? "active" : "inactive") + "</span></span>" +
          ' <button class="btn small secondary" data-action="fleet-edit" data-id="' + v.id + '">Rename</button>' +
          ' <button class="btn small secondary" data-action="fleet-toggle" data-id="' + v.id + '">' + (v.active ? "Deactivate" : "Reactivate") + "</button></div>";
      }).join("") || emptyBox("No vehicles yet.", "Add one above.");
  }
  if (!Store.can("manage-members") && !Store.can("manage-natures") && !Store.can("manage-addresses") && !Store.can("manage-fleet")) {
    h += "<p>You don’t manage any of these. Inventory management lives on the Equipment tab.</p>";
  }
  return h;
}

/* ----- My data tab ----- */
function viewData() {
  var me = Store.me();
  var canReset = Store.can("data-reset");
  return "<h1>My data</h1>" +
    '<div class="attention"><strong>Test data only.</strong> This prototype runs on your own device with fake seed data. Do not enter real live-dispatch caller or member data here — use invented test data only. Nothing in this app is shared with anyone. There is no server, so hiding caller details here does <em>not</em> prove they would be kept private on a real system.</div>' +
    "<h2>Your data vs the fake seed</h2><p>Everything you add or change in this app is stored in your browser (localStorage, keys starting <code>dispatch-mvp-</code>) and survives reloads. The fake seed is only the starting point.</p>" +
    '<button class="btn" data-action="data-export">Export my data (JSON download)</button>' +
    '<p class="muted">The file holds only what you can see: caller details you can’t see are left out.</p>' +
    (canReset
      ? '<form id="import-form"><label for="import-file">Import data from a JSON file (replaces everything)</label><input type="file" id="import-file" name="file" accept=".json,application/json"><div><button class="btn" type="submit">Import</button></div></form>' +
        '<button class="btn secondary" data-action="data-reset">Reset to fake seed data</button>' +
        '<button class="btn danger" data-action="data-clear">Clear all data</button>'
      : '<p class="muted">Reset, clear and import need a coordinator or super admin.</p>') +
    "<h2>What’s stored right now</h2><dl class=\"kv\">" +
    "<dt>Calls</dt><dd>" + (me.role === "member" ? Store.state.calls.filter(function (c) { return c.status !== "draft"; }).length : Store.state.calls.length) + "</dd><dt>Members</dt><dd>" + Store.state.users.length + "</dd>" +
    "<dt>Call natures</dt><dd>" + Store.state.callNatures.length + "</dd><dt>Saved addresses</dt><dd>" + Store.state.savedAddresses.length + "</dd>" +
    "<dt>Equipment items</dt><dd>" + Store.state.equipment.length + "</dd><dt>Vehicles</dt><dd>" + Store.state.fleet.length + "</dd>" +
    "<dt>Loans</dt><dd>" + Store.state.loans.length + "</dd></dl>";
}

/* ----- dialogs for editing ----- */
function memberFormHTML(m) {
  m = m || { id: "", name: "", phone: "", role: "member", inventoryManager: false, unit: "" };
  // novalidate: native `required` blocks the submit event and Chrome
  // shows no validation bubble inside a <dialog>, so an empty name
  // failed silently (dialog stayed open, no error, no item). JS
  // validation + the inline error slot below handles it instead.
  return "<h2>" + (m.id ? "Edit member" : "Add member") + "</h2><form id=\"member-form\" data-id=\"" + m.id + "\" novalidate>" +
    '<label>Name <input type="text" name="name" value="' + esc(m.name) + '"></label>' +
    '<label>Phone <input type="tel" name="phone" value="' + esc(m.phone) + '" placeholder="At least 7 digits, if entered"></label>' +
    '<label>Unit code <input type="text" name="unit" value="' + esc(m.unit || "") + '" placeholder="Optional — e.g. PA-01 (shown on responder pills)"></label>' +
    '<label>Role <select name="role">' + ["super-admin", "coordinator", "dispatcher", "member"].map(function (r) { return '<option value="' + r + '"' + (m.role === r ? " selected" : "") + ">" + roleLabel(r) + "</option>"; }).join("") + "</select></label>" +
    '<label><input type="checkbox" name="inventoryManager"' + (m.inventoryManager ? " checked" : "") + "> Inventory manager (add-on — keeps member abilities, adds inventory)</label>" +
    '<div id="dlg-error" class="dlg-error" role="alert" hidden></div>' +
    '<div><button class="btn" type="submit">Save member</button> <button class="btn secondary" type="button" data-action="close-dialog">Cancel</button></div></form>';
}
function equipFormHTML(it) {
  it = it || { id: "", name: "", kind: "call-only" };
  // novalidate: see memberFormHTML — native `required` fails silently
  // inside a <dialog> (submit never fires, no bubble shown).
  return "<h2>" + (it.id ? "Edit equipment" : "Add equipment") + "</h2><form id=\"equip-form\" data-id=\"" + it.id + "\" novalidate>" +
    (it.id ? '<label>Item number <input type="text" name="tag" autocapitalize="characters" value="' + esc(it.tag || "") + '"></label>' : '<p class="muted">It gets the next free item number (' + esc(nextEquipTag(Store.state.equipment)) + ").</p>") +
    '<label>Item name <input type="text" name="name" value="' + esc(it.name) + '"></label>' +
    '<label>Kind <select name="kind"><option value="call-only"' + (it.kind === "call-only" ? " selected" : "") + '>Call-only</option><option value="loan-only"' + (it.kind === "loan-only" ? " selected" : "") + '>Loan-only</option></select></label>' +
    '<div id="dlg-error" class="dlg-error" role="alert" hidden></div>' +
    '<div><button class="btn" type="submit">Save item</button> <button class="btn secondary" type="button" data-action="close-dialog">Cancel</button></div></form>';
}

// Preserve an in-progress New call form across tab switches (and role
// switches, which also re-render): capture the typed values into
// App.pendingCall when leaving the tab, so returning prefills them
// (viewNewCall already prefills from pendingCall). A draft edit is
// abandoned instead — a manual trip to New call must never silently
// keep editing a draft.
function captureNewCallDraft() {
  if (App.tab !== "new") return;
  if (App.editingDraftId || App.editingCallId) { App.editingDraftId = null; App.editingCallId = null; App.pendingCall = null; return; }
  // The Review summary is showing (submit set idemKey; only confirm
  // or Back-to-edit clears it): leaving now abandons the review, and
  // a manual trip back to New call starts a fresh form — the old rule
  // (16-1 depends on it). Only an in-progress FORM is preserved.
  if (App.idemKey) { App.pendingCall = null; App.idemKey = null; return; }
  var f = document.querySelector("#new-call-form");
  if (!f) return;
  var fd = new FormData(f);
  var data = {
    nature: fd.get("nature") || "", address: (fd.get("address") || "").trim(), crossStreets: (fd.get("crossStreets") || "").trim(), vehicle: (fd.get("vehicle") || "").trim(),
    vehicleColor: (fd.get("vehicleColor") || "").trim(), plate: (fd.get("plate") || "").trim(),
    callerName: (fd.get("callerName") || "").trim(), callerPhone: (fd.get("callerPhone") || "").trim(), noCallback: !!fd.get("noCallback"),
    notes: (fd.get("notes") || "").trim(), coordinates: (fd.get("coordinates") || "").trim(),
    mapsLink: (fd.get("mapsLink") || "").trim(), alertKind: fd.get("alertKind") || "normal",
    saveAddress: !!document.querySelector("#nc-save-addr") && document.querySelector("#nc-save-addr").checked
  };
  var hasAny = ["nature", "address", "crossStreets", "vehicle", "vehicleColor", "plate", "callerName", "callerPhone", "notes", "coordinates", "mapsLink"].some(function (k) { return data[k]; });
  App.pendingCall = hasAny ? data : null;
}

/* ----- events ----- */
function download(filename, text, type) {
  var blob = new Blob([text], { type: type || "application/json" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
}

document.addEventListener("click", function (e) {
  var el = e.target.closest("[data-action]");
  if (!el) return;
  var a = el.dataset.action, id = el.dataset.id;
  var c, r;
  // Card-body taps open the call; taps on links inside the card (the
  // tap-to-call number, the Call/Maps bar segments) keep their own
  // behaviour instead of opening the dialog.
  if (a === "open-call" && e.target.closest("a")) return;
  // Taps inside the card's inline respond row (ETA input / error
  // text) must not open the call — only the Respond button acts.
  if (a === "open-call" && e.target.closest(".card-respond")) return;
  switch (a) {
    case "menu-open": openMenu(); break;
    case "menu-close": closeMenu(); break;
    case "appearance": Store.setAppearance(el.dataset.value); renderMenu(); break;
    case "dismiss-banner": {
      // Dismiss every live alert currently shown; the ids are
      // persisted, so a reload does not resurrect them. The log and
      // activity data are untouched.
      Store.state.dismissedAlerts = Store.state.dismissedAlerts || [];
      (App.bannerAlertIds || []).forEach(function (aid) { if (Store.state.dismissedAlerts.indexOf(aid) === -1) Store.state.dismissedAlerts.push(aid); });
      Store.save(); render(); break;
    }
    case "tab":
      closeMenu();
      // Leaving the New call tab preserves what was typed (a draft
      // edit is abandoned instead — a manual trip to New call must
      // never silently keep editing a draft). Also covers re-tapping
      // the New call tab while on it.
      if (App.tab === "new") captureNewCallDraft();
      App.tab = el.dataset.tab;
      render(); break;
    case "close-dialog": closeDialog(); break;
    case "print-labels": window.print(); break;
    case "ask-yes": { var yes = App.pendingAsk; App.pendingAsk = null; closeDialog(); if (yes) yes(); break; }
    case "calls-toggle":
      App.callsView = App.callsView === "closed" ? "open" : "closed";
      render(); var sw = $(".calls-switch"); if (sw) sw.focus(); break;
    case "open-call": stopEquipScan(); c = Store.call(id); if (c) {
      // Drafts are dispatcher+ only (D1): a member must never open
      // one, even if its id is reached some other way.
      if (c.status === "draft" && Store.me().role === "member") { showError("Drafts are only visible to dispatchers and coordinators."); break; }
      openDialog(callDetailHTML(c));
    } break;
    case "add-member": c = Store.call(id); if (c && Store.can("assign")) openDialog(assignPickerHTML(c)); break;
    case "assign-member": r = Store.assign(id, el.dataset.user); if (r.ok) toast("Member assigned to the call."); else showError(r.error); render(); if (r.ok) { c = Store.call(id); if (c) openDialog(assignPickerHTML(c)); } break;
    case "backup-request": r = Store.requestBackup(id); if (r.ok) toast("Backup requested — everyone alerted."); else showError(r.error); render(); if (r.ok && $("#dlg").open) { c = Store.call(id); if (c) openDialog(callDetailHTML(c)); } break;
    case "backup-clear": r = Store.clearBackup(id); if (r.ok) toast("Backup cleared."); else showError(r.error); render(); c = Store.call(id); if (c && r.ok && $("#dlg").open) openDialog(callDetailHTML(c)); break;
    case "on-scene": case "off-scene": {
      r = Store.setOnScene(id, el.dataset.user, a === "on-scene");
      if (r.ok) toast(a === "on-scene" ? "Marked on scene." : "On-scene status cleared."); else showError(r.error);
      render(); c = Store.call(id); if (c && r.ok && $("#dlg").open) openDialog(callDetailHTML(c)); break;
    }
    case "search-clear": {
      App.callQuery = ""; var si = $("#call-search"); if (si) { si.value = ""; si.focus(); }
      var res = $("#calls-results"); if (res) res.innerHTML = callsResultsHTML(); break;
    }
    case "unassign": {
      // Two-tap in-app confirm (no native confirm): first tap arms the
      // button, second tap removes the responder.
      if (el.dataset.confirm !== "1") {
        el.dataset.confirm = "1";
        el.textContent = "Tap again to confirm unassign";
        break;
      }
      r = Store.unassign(id, el.dataset.user);
      if (r.ok) toast("Member unassigned."); else showError(r.error);
      render(); c = Store.call(id); if (c && r.ok && $("#dlg").open) openDialog(callDetailHTML(c)); break;
    }
    case "edit-draft": {
      c = Store.call(id);
      if (c && c.status === "draft" && Store.can("create-call")) {
        App.pendingCall = { nature: c.nature, address: c.address, crossStreets: c.crossStreets || "", vehicle: c.vehicle,
          vehicleColor: c.vehicleColor || "", plate: c.plate || "", callerName: c.callerName,
          callerPhone: c.callerPhone, noCallback: !hasPhone(c), notes: c.notes, coordinates: c.coordinates, mapsLink: c.mapsLink,
          alertKind: c.urgent ? "urgent" : "normal", saveAddress: false };
        App.editingDraftId = c.id; App.idemKey = null;
        App.tab = "new"; closeDialog(); render();
      }
      break;
    }
    case "resend-alert": r = Store.resendAlert(id); if (r.ok) toast(r.again ? "Alert sent again to everyone." : "Alert sent to everyone."); else showError(r.error); render(); c = Store.call(id); if (c && $("#dlg").open) openDialog(callDetailHTML(c)); break;
    case "loan-due": {
      var dl = Store.state.loans.find(function (x) { return x.id === id; }); if (!dl) break;
      askText(dl.dueDate ? "Change due date" : "Set due date", "Due back (leave empty for no due date)", dl.dueDate && dl.dueDate >= todayStr() ? dl.dueDate : "", "Save", function (v) {
        var rr = Store.setLoanDue(id, v); if (rr.ok) { toast(v ? "Due date saved." : "Due date removed."); render(); } else dlgError(rr.error); return rr;
      }, { type: "date", min: todayStr() });
      break;
    }
    case "put-out": r = Store.putOutDraft(id); if (r.ok) { toast("Draft put out — alert sent."); closeDialog(); } else showError(r.error); render(); break;
    case "delete-draft":
      askConfirm("Delete this draft?", "The draft is removed for good. No one was alerted about it.", "Delete draft", function () {
        var rr = Store.deleteDraft(id); if (rr.ok) toast("Draft deleted."); else toastErr(rr.error); render();
      }, true);
      break;
    case "reopen": r = Store.reopenCall(id); if (r.ok) { toast("Call reopened — responses, assignments and equipment stay as they were."); closeDialog(); } else showError(r.error); render(); break;
    case "correct-call": {
      // Confirm step (owner decision 2026-11-17): the checkmark no
      // longer closes instantly. A toast asks which outcome —
      // Corrected / Not corrected / Cancelled — with an × (or a tap
      // elsewhere) to dismiss without choosing. Picking one closes
      // through the same closeCall path (equipment-out still
      // blocks); the Undo toast still follows a successful close.
      c = Store.call(id);
      if (c && Store.can("close") && c.equipmentOut.length) {
        // Equipment still out: say so before the outcome pick (UX
        // review W1, 2026-11-30), with one Return and close step.
        var outL = c.equipmentOut.map(function (eid) { var it = Store.item(eid); return it ? equipLabel(it) : eid; });
        openDialog("<h2>Equipment still out</h2><p>" + esc(outL.join(", ")) + (outL.length === 1 ? " is" : " are") + " still out on " + esc(c.incident) + ". Return " + (outL.length === 1 ? "it" : "them") + " to stock and close the call?</p>" +
          '<div class="btn-row dlg-foot"><button class="btn" data-action="return-and-close" data-id="' + c.id + '">Return and close</button>' +
          '<button class="btn secondary" data-action="close-dialog">Cancel</button></div>');
        break;
      }
      if (c && Store.can("close")) {
        toastChoices("Close " + c.incident + " as…", [
          { label: "Corrected", value: "Corrected" },
          { label: "Not corrected", value: "NotCorrected" },
          { label: "Cancelled", value: "Cancelled" }
        ], function (outcome) { closeFromToast(id, outcome); });
      }
      break;
    }
    case "return-and-close":
      c = Store.call(id); if (!c || !Store.can("close")) break;
      // Nothing changes until an outcome is picked: dismissing the
      // toast leaves the equipment out and the call open.
      closeDialog();
      toastChoices("Close " + c.incident + " as…", [
        { label: "Corrected", value: "Corrected" },
        { label: "Not corrected", value: "NotCorrected" },
        { label: "Cancelled", value: "Cancelled" }
      ], function (outcome) { Store.returnAllEquipment(id); closeFromToast(id, outcome); });
      break;
    case "card-respond": respondFromCard(id); break;
    // After a request, the open dialog re-renders so the member sees
    // their pending state right away (the "Your request" row) — plus
    // the toast. Without the re-render the detail showed nothing
    // (M1, pass 5): the button looked unchanged and the toast sat
    // behind the dialog overlay.
    case "request-caller": r = Store.requestHidden(id, ["name", "phone"]); if (r.ok) { toast("Request sent — a dispatcher must approve it."); c = Store.call(id); if (c && $("#dlg").open) openDialog(callDetailHTML(c)); } else showError(r.error); break;
    case "approve-request": {
      var dur = $("#dur-" + id); var mins = dur && dur.value ? parseInt(dur.value, 10) : 15;
      r = Store.approveHidden(id, mins); if (r.ok) toast("Request approved."); else toastErr(r.error); render(); break;
    }
    case "deny-request": r = Store.denyHidden(id); if (r.ok) toast("Request denied."); else toastErr(r.error); render(); break;
    case "checkout": stopEquipScan(); r = Store.checkoutEquipment(el.dataset.item, id); if (r.ok) toast(equipLabel(r.item) + " is now on this call."); else showError(r.error); render(); c = Store.call(id); if (c && r.ok && $("#dlg").open) openDialog(callDetailHTML(c)); break;
    // Lend from the picker (2026-12-05): parks the loan item on the
    // call as a lent item; its Lent agreement button finishes the loan.
    case "equip-lend": stopEquipScan(); r = Store.lendPending(id, el.dataset.item); if (r.ok) { toast(equipLabel(r.item) + " is on this call as a lent item — tap its Lent agreement button to finish the loan."); render(); c = Store.call(id); if (c && $("#dlg").open) openDialog(callDetailHTML(c)); } else showError(r.error); break;
    case "lent-agree": c = Store.call(id); { var lit = Store.item(el.dataset.item); if (c && lit) openDialog(lentAgreementHTML(c, lit)); } break;
    case "lent-remove": r = Store.removeLentPending(id, el.dataset.item); if (r.ok) { toast("Taken off this call — no loan was made."); render(); c = Store.call(id); if (c && $("#dlg").open) openDialog(callDetailHTML(c)); } else showError(r.error); break;
    case "lent-view": c = Store.call(id); { var lvw = Store.state.loans.find(function (l) { return l.id === el.dataset.loan; }); if (c && lvw) openDialog(lentAgreementViewHTML(c, lvw)); } break;
    case "equip-picker": c = Store.call(id); if (c) { App.equipQuery = ""; openDialog(equipPickerHTML(c)); var q0 = $("#eq-code"); if (q0) q0.focus(); } break;
    case "equip-scan": startEquipScan(); break;
    case "equip-scan-stop": stopEquipScan(); break;
    // Return from the call detail (Fix 1) re-renders the open dialog
    // so the "Equipment out" list updates on the same screen — same
    // pattern as checkout/backup. The Equipment page button carries
    // no data-id, so Store.call(undefined) is falsy and nothing extra
    // happens there.
    case "return-equipment": r = Store.returnEquipment(el.dataset.item); if (r.ok) toast("Equipment returned to stock."); else toastErr(r.error); render(); c = Store.call(el.dataset.id); if (c && r.ok && $("#dlg").open) openDialog(callDetailHTML(c)); break;
    case "loan-return": r = Store.returnLoan(id);
      if (r.ok) toast(r.loan.collateralCollected ? "Returned. Give back the collateral" + (r.loan.collateralNote ? " (" + r.loan.collateralNote + ")" : "") + "." : "Returned to stock.");
      else toastErr(r.error); render(); break;
    case "loan-collateral": {
      var ln0 = Store.state.loans.find(function (l) { return l.id === id; }); if (!ln0) break;
      var had = ln0.collateralCollected;
      askText(had ? "Collateral notes" : "Collateral collected", "Collateral notes: what was taken and how (optional)", ln0.collateralNote || "", had ? "Save notes" : "Mark collected", function (v) {
        var rr = Store.setLoanCollateral(id, v); if (rr.ok) { toast(had ? "Collateral notes saved." : "Collateral marked as collected."); render(); } else dlgError(rr.error); return rr;
      }, { multiline: true, placeholder: "e.g. $40 cash, collected by the responder at the scene" });
      break;
    }
    case "edit-call": {
      c = Store.call(id);
      if (c && (c.status === "open" || c.status === "closed") && Store.can("create-call")) {
        App.pendingCall = { nature: c.nature, address: c.address, crossStreets: c.crossStreets || "", vehicle: c.vehicle, vehicleColor: c.vehicleColor || "", plate: c.plate || "",
          callerName: c.callerName, callerPhone: c.callerPhone, noCallback: !hasPhone(c), notes: c.notes, coordinates: c.coordinates, mapsLink: c.mapsLink,
          alertKind: c.urgent ? "urgent" : "normal", saveAddress: false };
        App.editingCallId = c.id; App.editingDraftId = null; App.idemKey = null;
        App.tab = "new"; closeDialog(); render(); window.scrollTo(0, 0);
      }
      break;
    }
    case "flag-caller": {
      c = Store.call(id); if (!c) break;
      openDialog(flagFormHTML(c));
      break;
    }
    case "unflag-caller":
      c = Store.call(id); if (!c) break;
      r = Store.unflagCaller(c.callerPhone); if (r.ok) toast("Flag removed."); else toastErr(r.error); render(); openDialog(callDetailHTML(c)); break;
    case "address-note": {
      c = Store.call(id); var aAddr = c ? c.address : el.dataset.addr; if (!aAddr) break;
      askText("Address note", "Note for " + aAddr + " (gate code, entrance, parking). Leave empty to remove it.", Store.addressNote(aAddr), "Save note", function (v) {
        var rr = Store.setAddressNote(aAddr, v);
        if (rr.ok) { toast(v.trim() ? "Address note saved." : "Address note removed."); render(); if (c) setTimeout(function () { openDialog(callDetailHTML(Store.call(c.id))); }, 0); } else dlgError(rr.error);
        return rr;
      });
      break;
    }
    case "confirm-call": {
      if (el.disabled) break; el.disabled = true;
      var data = App.pendingCall; if (!data) { toastErr("Nothing to confirm — fill in the call first."); break; }
      var payload = {
        nature: data.nature, address: data.address, crossStreets: data.crossStreets, vehicle: data.vehicle,
        vehicleColor: data.vehicleColor, plate: data.plate, callerName: data.callerName,
        callerPhone: data.noCallback ? "" : data.callerPhone, noCallback: !!data.noCallback, notes: data.notes, coordinates: data.coordinates, mapsLink: data.mapsLink,
        urgent: data.alertKind === "urgent", notify: true, saveAddress: data.saveAddress
      };
      if (App.editingCallId) {
        var editedId = App.editingCallId;
        r = Store.updateCall(editedId, payload);
        if (r.ok) {
          toast(r.unchanged ? "Nothing changed." : "Call updated.");
          App.pendingCall = null; App.idemKey = null; App.editingCallId = null; App.tab = "calls"; render();
          openDialog(callDetailHTML(Store.call(editedId)));
        } else { toastErr(r.error); el.disabled = false; }
        break;
      }
      if (App.editingDraftId) {
        // Editing a draft: save back to the same draft, never a new call.
        r = Store.updateDraft(App.editingDraftId, payload, el.dataset.status);
        if (r.ok) toast(r.call.status === "draft" ? "Draft saved." : "Draft put out — everyone alerted.");
        else toastErr(r.error);
      } else {
        payload.status = el.dataset.status;
        r = Store.createCall(payload, App.idemKey);
        if (r.ok && r.duplicate) toast("That call was already saved — duplicate ignored.");
        else if (r.ok) toast(r.call.status === "draft" ? "Draft saved — no notifications sent." : "Call put out — everyone alerted.");
        else toastErr(r.error);
      }
      if (r.ok) { App.pendingCall = null; App.idemKey = null; App.editingDraftId = null; App.tab = "calls"; closeDialog(); render(); }
      else el.disabled = false; // let the user fix it and confirm again
      break;
    }
    case "cancel-summary": App.idemKey = null; render(); break; // pendingCall is kept — Back to edit prefills the form
    case "cancel-edit-call": {
      var backId = App.editingCallId; App.editingCallId = null; App.pendingCall = null; App.idemKey = null; App.tab = "calls"; render();
      c = Store.call(backId); if (c) openDialog(callDetailHTML(c)); break;
    }
    case "member-add": if (Store.can("manage-members")) openDialog(memberFormHTML(null)); break;
    case "member-edit": { var m = Store.user(id); if (m) openDialog(memberFormHTML(m)); break; }
    case "equip-add": if (Store.can("manage-inventory")) openDialog(equipFormHTML(null)); break;
    case "equip-edit": { var it = Store.item(el.dataset.item); if (it) openDialog(equipFormHTML(it)); break; }
    case "nature-up": r = Store.moveNature(el.dataset.name, -1); if (r.ok) render(); else toastErr(r.error); break;
    case "nature-down": r = Store.moveNature(el.dataset.name, 1); if (r.ok) render(); else toastErr(r.error); break;
    case "nature-edit": {
      var oldNature = el.dataset.name;
      askText("Rename call nature", "New name", oldNature, "Save name", function (v) {
        var rr = Store.editNature(oldNature, v); if (rr.ok) { toast("Nature renamed."); render(); } return rr;
      });
      break;
    }
    case "nature-delete":
      (function (name) {
        askConfirm("Delete “" + name + "”?", "It disappears from the New call list.", "Delete", function () {
          var rr = Store.deleteNature(name); if (rr.ok) toast("Nature deleted."); else toastErr(rr.error); render();
        }, true);
      })(el.dataset.name);
      break;
    case "address-edit": {
      var oldAddr = el.dataset.addr;
      askText("Edit saved address", "Address", oldAddr, "Save address", function (v) {
        var rr = Store.editAddress(oldAddr, v); if (rr.ok) { toast("Address updated."); render(); } return rr;
      });
      break;
    }
    case "address-delete":
      (function (addr) {
        askConfirm("Delete this saved address?", addr, "Delete", function () {
          var rr = Store.deleteAddress(addr); if (rr.ok) toast("Address deleted."); else toastErr(rr.error); render();
        }, true);
      })(el.dataset.addr);
      break;
    case "exclude-address": Store.excludeAddress(el.dataset.addr); toast("Address excluded from history suggestions (records kept)."); render(); break;
    case "unexclude-address": Store.unexcludeAddress(el.dataset.addr); toast("Exclusion removed."); render(); break;
    case "fleet-edit": {
      askText("Rename vehicle", "Vehicle name", (Store.state.fleet.find(function (v) { return v.id === id; }) || {}).name || "", "Save name", function (v) {
        var rr = Store.renameVehicle(id, v); if (rr.ok) { toast("Vehicle renamed."); render(); } return rr;
      });
      break;
    }
    case "fleet-toggle": r = Store.toggleVehicle(id); if (r.ok) toast("Vehicle updated."); else toastErr(r.error); render(); break;
    case "data-export": download("dispatch-mvp-data.json", Store.exportJSON()); toast("Data exported as JSON."); break;
    case "data-reset": askReset(); break;
    case "data-clear":
      askConfirm("Clear all your data?", "Calls, equipment, addresses, fleet, loans and requests will be gone. Members stay so you can sign in.", "Clear everything", function () {
        Store.clearMyData(); App.tab = "home"; toast("All your data cleared — blank slate."); render();
      }, true);
      break;
    case "export-csv": {
      var rows = [["Incident", "Date closed", "Nature", "Address", "Outcome", "Responders"]];
      Store.state.calls.filter(function (x) { return x.status === "closed"; }).forEach(function (x) {
        rows.push([x.incident, x.closedAt || "", x.nature, x.address, outcomeLabel(x.outcome), x.responders.map(function (rr) { var u = Store.user(rr.userId); return u ? u.name : ""; }).join("; ")]);
      });
      var csv = rows.map(function (row) { return row.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
      download("dispatch-mvp-report.csv", csv, "text/csv"); toast("Report downloaded as CSV."); break;
    }
  }
});

/* Keyboard: Enter/Space on a focused call card opens it, like a tap.
   Escape closes the side menu. */
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") { var m = $("#menu"); if (m && !m.hidden) closeMenu(); return; }
  // Enter in a card's inline ETA input responds, like tapping Respond.
  if (e.key === "Enter" && e.target.classList && e.target.classList.contains("card-eta")) {
    e.preventDefault();
    respondFromCard(e.target.dataset.call);
    return;
  }
  if ((e.key !== "Enter" && e.key !== " ") || !e.target.classList || !e.target.classList.contains("call-card")) return;
  e.preventDefault();
  var c = Store.call(e.target.dataset.id);
  if (c && !(c.status === "draft" && Store.me().role === "member")) openDialog(callDetailHTML(c));
});

/* ----- forms ----- */
document.addEventListener("submit", function (e) {
  e.preventDefault();
  var f = e.target, fd = new FormData(f);
  var r;
  if (f.id === "new-call-form") {
    var data = {
      nature: fd.get("nature"), address: (fd.get("address") || "").trim(), crossStreets: (fd.get("crossStreets") || "").trim(), vehicle: (fd.get("vehicle") || "").trim(),
      vehicleColor: (fd.get("vehicleColor") || "").trim(), plate: (fd.get("plate") || "").trim(),
      callerName: (fd.get("callerName") || "").trim(), callerPhone: (fd.get("callerPhone") || "").trim(), noCallback: !!fd.get("noCallback"),
      notes: (fd.get("notes") || "").trim(), coordinates: (fd.get("coordinates") || "").trim(),
      mapsLink: (fd.get("mapsLink") || "").trim(), alertKind: fd.get("alertKind") || "normal",
      saveAddress: !!$("#nc-save-addr") && $("#nc-save-addr").checked
    };
    // Validation errors show inline in the form (this form lives on
    // the main page, not in a dialog) and name exactly the fields
    // that are missing — never the combined "nature, address and
    // caller name are required" that blamed a filled-looking field.
    var ncErr = document.querySelector("#nc-error");
    var showNcErr = function (msg) { if (ncErr) { ncErr.textContent = msg; ncErr.hidden = false; } else toastErr(msg); };
    var reqErr = callRequiredError(data);
    if (reqErr) { showNcErr(reqErr); return; }
    var pErr = phoneError(data);
    if (pErr) { showNcErr(pErr); return; }
    if (ncErr) ncErr.hidden = true;
    App.pendingCall = data; App.idemKey = uid("key");
    $("#nc-summary").innerHTML = newCallSummary(data);
    $("#nc-summary").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (f.id === "flag-form") {
    var fc = Store.call(f.dataset.call);
    if (!fc) return;
    var hadFlag = !!Store.callerFlag(fc.callerPhone);
    r = Store.flagCaller(fc.callerPhone, fd.get("note"), fd.get("category") || "");
    if (!r.ok) { dlgError(r.error); return; }
    if (!r.unchanged) toast(hadFlag ? "Flag updated." : "Caller flagged.");
    render(); openDialog(callDetailHTML(Store.call(fc.id)));
    return;
  }
  if (f.id === "ask-form") {
    var fnAsk = App.pendingAsk;
    if (!fnAsk) { closeDialog(); return; }
    r = fnAsk(fd.get("value") || "");
    if (r && r.ok) { App.pendingAsk = null; closeDialog(); }
    else dlgError((r && r.error) || "That didn't work — check the value.", f);
    return;
  }
  if (f.id === "respond-form") {
    r = Store.respond(f.dataset.call, fd.get("eta"));
    // Dispatchers could already see the caller (G7, 2026-11-30).
    if (r.ok) { toast(Store.can("create-call") ? "You are responding to this call." : "You are responding — you can now see the caller’s number and call them back."); closeDialog(); render(); }
    else dlgError(r.error, f);
    return;
  }
  if (f.id === "close-form") {
    // Equipment still out is returned as part of closing (UX review
    // W1, 2026-11-30), once an outcome is picked.
    var cc0 = Store.call(f.dataset.call);
    if (cc0 && cc0.equipmentOut.length && OUTCOMES.indexOf(fd.get("outcome")) !== -1) Store.returnAllEquipment(cc0.id);
    r = Store.closeCall(f.dataset.call, fd.get("outcome"));
    if (r.ok) { toast("Call closed."); closeDialog(); render(); }
    else dlgError(r.error, f);
    return;
  }
  if (f.id === "loan-form") {
    r = Store.createLoan(fd.get("itemId"), f.dataset.call, fd.get("borrower"), !!f.querySelector('[name="loanAgreed"]').checked,
      !!f.querySelector('[name="collateral"]').checked, fd.get("collateralNote"), fd.get("dueDate") || "");
    // Success goes back to the call sheet (2026-12-05): the item's
    // button there now reads "Lent agreement — … (agreed)".
    if (r.ok) { toast(r.loan.collateralCollected ? "Loan created." : "Loan created. No collateral collected yet."); render(); var lc = Store.call(f.dataset.call); if (lc && $("#dlg").open) openDialog(callDetailHTML(lc)); }
    else dlgError(r.error, f);
    return;
  }
  if (f.id === "member-form") {
    var mid = f.dataset.id;
    r = mid ? Store.editMember(mid, fd.get("name"), fd.get("phone"), fd.get("role"), !!f.querySelector('[name="inventoryManager"]').checked, fd.get("unit"))
            : Store.addMember(fd.get("name"), fd.get("phone"), fd.get("role"), !!f.querySelector('[name="inventoryManager"]').checked, fd.get("unit"));
    if (r.ok) { toast("Member saved."); closeDialog(); render(); }
    else dlgError(r.error, f);
    return;
  }
  // Add and Lend are both submit buttons; the one tapped is the
  // submitter (FormData built from the form alone would not say).
  if (f.id === "equip-code-form") { addEquipByCode(f.dataset.call, fd.get("code"), (e.submitter && e.submitter.value) || "add"); return; }
  if (f.id === "equip-form") {
    var eid = f.dataset.id;
    r = eid ? Store.editEquipment(eid, fd.get("name"), fd.get("kind"), fd.get("tag")) : Store.addEquipment(fd.get("name"), fd.get("kind"));
    if (r.ok) { toast("Equipment saved."); closeDialog(); render(); }
    else dlgError(r.error, f);
    return;
  }
  if (f.id === "nature-add-form") { r = Store.addNature(fd.get("name")); if (r.ok) { toast("Nature added."); render(); } else toastErr(r.error); return; }
  if (f.id === "address-exclude-form") { r = Store.excludeAddress(fd.get("address")); if (r.ok) { toast("Address excluded from history suggestions (records kept)."); render(); } else toastErr(r.error); return; }
  if (f.id === "address-add-form") { r = Store.addAddress(fd.get("address")); if (r.ok) { toast("Address saved."); render(); } else toastErr(r.error); return; }
  if (f.id === "fleet-add-form") { r = Store.addVehicle(fd.get("name")); if (r.ok) { toast("Vehicle added."); render(); } else toastErr(r.error); return; }
  if (f.id === "import-form") {
    var file = f.querySelector("#import-file").files[0];
    if (!file) { toastErr("Pick a JSON file to import first."); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var res = Store.importJSON(reader.result);
      if (res.ok) { toast("Data imported."); render(); }
      else toastErr(res.error);
    };
    reader.readAsText(file);
    return;
  }
});

/* address typeahead + history suggestions (offered, never auto-selected) */
document.addEventListener("input", function (e) {
  if (e.target.id === "eq-code") {
    App.equipQuery = e.target.value;
    var f = $("#equip-code-form"), ec = f ? Store.call(f.dataset.call) : null;
    var er = $("#eq-results"); if (er && ec) er.innerHTML = equipResultsHTML(ec);
    var de = f ? f.querySelector(".dlg-error") : null; if (de) de.hidden = true;
    return;
  }
  if (e.target.id === "equip-search") {
    App.equipPageQuery = e.target.value;
    var el2 = $("#equip-list"); if (el2) el2.innerHTML = equipListHTML();
    return;
  }
  if (e.target.id === "call-search") {
    // Re-render the results only, so the search box keeps focus.
    App.callQuery = e.target.value;
    var res = $("#calls-results"); if (res) res.innerHTML = callsResultsHTML();
    return;
  }
  if (e.target.id === "nc-phone") phoneFieldCheck(false);
  if (e.target.id === "nc-no-callback") {
    phoneFieldCheck(false);
    var ph = $("#nc-phone");
    if (ph) { ph.disabled = e.target.checked; if (e.target.checked) ph.removeAttribute("aria-required"); else ph.setAttribute("aria-required", "true"); }
    var cbox = $("#nc-caller-hint"); if (cbox && e.target.checked) cbox.innerHTML = "";
    return;
  }
  if (e.target.id !== "nc-address" && e.target.id !== "nc-phone") return;
  var addr = ($("#nc-address") || {}).value || "";
  var phone = ($("#nc-phone") || {}).value || "";
  var exceptId = App.editingCallId || App.editingDraftId || null;
  var noteBox = $("#nc-addr-note"); if (noteBox) noteBox.innerHTML = addrHints(addr.trim());
  var callerBox = $("#nc-caller-hint"); if (callerBox) callerBox.innerHTML = callerHint(phone, exceptId);
  var box = $("#nc-suggest"); if (!box) return;
  var sugg = Store.historySuggestions(addr, phone);
  if (!sugg.length || !addr) { box.innerHTML = ""; return; }
  box.innerHTML = '<div class="suggest">From past calls here: ' + sugg.map(function (n) {
    return '<button type="button" class="btn small secondary" data-suggest="' + esc(n) + '">' + esc(n) + "</button>";
  }).join("") + ' <span class="muted">(suggestion only — tap to use, or ignore)</span></div>';
});
// Callback number checked as the field loses focus (UX review W8,
// 2026-11-30), not only at Review. While typing, an error only clears.
function phoneFieldCheck(onBlur) {
  var ph = $("#nc-phone"), err = $("#nc-phone-err"); if (!ph || !err) return;
  var noCb = $("#nc-no-callback") && $("#nc-no-callback").checked;
  var v = ph.value.trim();
  var bad = !noCb && v !== "" && phoneKey(v).length < 7;
  if (bad && onBlur) { err.textContent = "That number looks too short. Enter at least 7 digits."; err.hidden = false; ph.setAttribute("aria-invalid", "true"); ph.setAttribute("aria-describedby", "nc-phone-err"); }
  else if (!bad) { err.hidden = true; err.textContent = ""; ph.removeAttribute("aria-invalid"); ph.removeAttribute("aria-describedby"); }
}
document.addEventListener("focusout", function (e) { if (e.target && e.target.id === "nc-phone") phoneFieldCheck(true); });
document.addEventListener("click", function (e) {
  // Quick ETA chips in the call detail fill the ETA box (still editable).
  var chip = e.target.closest("[data-eta]");
  if (chip) { var etaBox = $("#eta"); if (etaBox) { etaBox.value = chip.dataset.eta; etaBox.focus(); } return; }
  var b = e.target.closest("[data-suggest]");
  if (!b) return;
  // Suggestions are addresses (Fix 6): tapping one fills the address
  // field, then the box clears — the suggestion is consumed.
  var addr = $("#nc-address"); if (addr) addr.value = b.dataset.suggest;
  var box = $("#nc-suggest"); if (box) box.innerHTML = "";
  var noteBox = $("#nc-addr-note"); if (noteBox) noteBox.innerHTML = addrHints(b.dataset.suggest);
  toast("Suggestion applied: " + b.dataset.suggest);
});

/* ----- init ----- */
// A reload while the dialog or the drawer was open leaves the history
// pointer ON that overlay's entry (the overlay itself is gone — fresh
// page, nothing open). Strip the overlay state from the current entry
// so the push/back discipline above starts clean: without this, the
// stale entry sits under every later push and a back press lands on
// it instead of the page entry, so back stops closing overlays (the
// 20d failure — a section-5 reload with the dialog open stranded the
// pointer, and every later back() hit the stale entry). replaceState
// touches only the current entry; entries further down are plain
// already, so a back press from any later overlay lands on a plain
// entry and closes it.
try {
  if (history.state && history.state.dispatchOverlay) history.replaceState(null, "");
} catch (e) { /* file:// or no history */ }
// Service worker (PWA app shell): register only when supported and
// not on file:// — service workers need a secure origin. A failed
// registration is silent; the app works exactly as before without
// it. The last-used role is already persisted (Store.state.
// currentUserId is saved on every role switch and restored by
// Store.load), so an installed app reopens with the same role.
if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(function () { /* offline shell is best-effort */ });
}
// Dialog close (any cause: button, Escape, programmatic) pops the
// history entry the open pushed, so Android back is never eaten.
$("#dlg").addEventListener("close", function () {
  stopEquipScan();
  syncOverlayHistory("dialog");
  // Hand a still-visible toast back to the page (see mountToast).
  var t = $("#toast"); if (t.parentNode !== document.body) document.body.appendChild(t);
});
// The toast body is click-through (pointer-events: none in CSS) so a
// transient toast never swallows a tap meant for a button underneath
// it; only the Undo button inside a toast is tappable. Toasts hide
// on their timer (3.5s, 8s for errors).
$("#role-switch").addEventListener("change", function (e) {
  captureNewCallDraft(); // keep typed New-call values across the re-render
  Store.state.currentUserId = e.target.value; Store.save(); render();
});
function askReset() {
  closeMenu();
  askConfirm("Reset to the fake seed data?", "Everything you entered on this device is replaced by the starting test data.", "Reset demo data", function () {
    Store.resetToSeed(); App.tab = "home"; toast("Reset to fake seed data."); render();
  }, true);
}
$("#reset-demo").addEventListener("click", askReset);

Store.load();
applyAppearance(Store.appearance());
render();
// Exposed for automated smoke tests and debugging only.
window.DispatchStore = Store;
window.DispatchApp = App;
})();
