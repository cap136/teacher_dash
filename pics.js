/* =====================================================================
   Teacher Dash picture picker
   One picker for schedules, Screens and Home Notes.
   A "pic" is saved as plain text: an emoji (🍎), a web address to a
   picture, or a small photo you uploaded (kept on this device).

   Picture symbols come from ARASAAC (arasaac.org), free for
   non-commercial use. Author: Sergio Palao. Origin: ARASAAC.
   License: CC BY-NC-SA. Owner: Government of Aragón (Spain).
   ===================================================================== */
(function () {
  var EMOJI = {
    "School day": "🌅 🏫 🚌 🎒 👋 📅 ☀️ 🌙 🏠 🚗 🚶 🧥 🔔 ⏰ 🗓️ 📣",
    "Learning": "📖 📚 ✏️ 🖍️ ✂️ 🔢 ➕ 🔤 🧮 🔬 🌎 🎨 🎵 🎹 💻 📝 🧩 🗣️ 👂 👀",
    "Body and calm": "🧘 🫁 💧 🛝 ⚽ 🏃 🤸 🧸 🛋️ 🎧 🌈 😌 🤫 🙌 👐 🫧",
    "Food and care": "🍎 🥪 🍽️ 🥛 🍪 🧃 🚽 🧼 🪥 🧻 💊 🩹",
    "Feelings": "😀 🙂 😐 😢 😠 😨 😴 🥳 😕 🤔 ❤️ ⭐ 👍 👎 ✅ ❌",
    "Places and people": "🧑‍🏫 👩‍⚕️ 🗣️ 🏥 📚 🍴 🏀 🎭 🌳 🚪 👫 👪",
    "Fun": "🎮 🧱 🚂 🦖 🐶 🐱 🦄 🚀 🎈 🎁 🫧 🪀 🎲 📺 🎤 🎉"
  };
  var KEY = "td:recentPics";
  /* the Visuals Album (hubs/shared/album.js) is loaded next to this file */
  var ME = (document.currentScript && document.currentScript.src) || "";
  var ALBUM_SRC = ME.replace(/pics\.js(\?.*)?$/, "hubs/shared/album.js");
  function withAlbum(cb) {
    if (window.TDAlbum) return cb();
    var x = document.querySelector('script[data-tdalbum]');
    if (!x) { x = document.createElement("script"); x.src = ALBUM_SRC; x.dataset.tdalbum = 1; document.head.appendChild(x); }
    x.addEventListener("load", cb); x.addEventListener("error", function () { cb(true); });
  }
  if (ME) setTimeout(function () { withAlbum(function () {}); }, 0);
  function recent() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  function remember(p) {
    if (!p || /^data:/.test(p)) return;
    var r = recent().filter(function (x) { return x !== p; }); r.unshift(p);
    try { localStorage.setItem(KEY, JSON.stringify(r.slice(0, 24))); } catch (e) {}
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function isImg(p) { return /^(https?:|data:image)/i.test(p || ""); }

  /* Returns HTML for a pic. cls lets each page size it. */
  function html(p, cls, alt) {
    cls = cls || "tdpic";
    if (!p) return "";
    if (isImg(p)) return '<img class="' + cls + '" src="' + esc(p) + '" alt="' + esc(alt || "") + '" loading="lazy">';
    return '<span class="' + cls + ' tdpic-emoji" aria-hidden="true">' + esc(p) + "</span>";
  }

  var cache = {};
  function search(word) {
    word = String(word || "").trim().toLowerCase();
    if (!word) return Promise.resolve([]);
    if (cache[word]) return Promise.resolve(cache[word]);
    return fetch("https://api.arasaac.org/v1/pictograms/en/search/" + encodeURIComponent(word))
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (j) {
        var out = (j || []).slice(0, 30).map(function (x) {
          return { url: "https://static.arasaac.org/pictograms/" + x._id + "/" + x._id + "_300.png", name: (x.keywords && x.keywords[0] && x.keywords[0].keyword) || word };
        });
        cache[word] = out; return out;
      })
      .catch(function () { return []; });
  }
  /* Best single picture for an activity name, trying the whole name, then each word. */
  var SKIP = { and: 1, the: 1, time: 1, of: 1, to: 1, a: 1, with: 1, my: 1, our: 1, iep: 1, data: 1, up: 1 };
  function autoFind(name) {
    var clean = String(name || "").toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z\s-]/g, " ").trim();
    var tries = [clean].concat(clean.split(/\s+/).filter(function (w) { return w.length > 2 && !SKIP[w]; }));
    var i = 0;
    function next() {
      if (i >= tries.length) return Promise.resolve("");
      return search(tries[i++]).then(function (r) { return r.length ? r[0].url : next(); });
    }
    return next();
  }

  function shrink(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () {
        var im = new Image();
        im.onload = function () {
          var s = 240, c = document.createElement("canvas"), k = Math.min(1, s / Math.max(im.width, im.height));
          c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
          res(c.toDataURL("image/jpeg", 0.8));
        };
        im.onerror = rej; im.src = fr.result;
      };
      fr.onerror = rej; fr.readAsDataURL(file);
    });
  }

  var CSS = '.tdpk-back{position:fixed;inset:0;background:rgba(20,14,30,.55);z-index:10000;display:grid;place-items:center;padding:12px}' +
    '.tdpk{background:#fff;color:#1d1626;border:3px solid #1d1626;border-radius:18px;box-shadow:6px 6px 0 #1d1626;width:min(720px,100%);max-height:92vh;display:flex;flex-direction:column;font:600 15px/1.4 Nunito,system-ui,sans-serif}' +
    '.tdpk header{display:flex;gap:8px;align-items:center;padding:12px 14px;border-bottom:2px solid #eee}' +
    '.tdpk header b{font:600 20px Fredoka,Nunito,sans-serif;flex:1}' +
    '.tdpk .tabs{display:flex;gap:6px;padding:10px 14px 0;flex-wrap:wrap}' +
    '.tdpk .tabs button{border:2px solid #1d1626;background:#fff;border-radius:99px;padding:4px 12px;font:800 14px Nunito,sans-serif;min-height:36px;cursor:pointer}' +
    '.tdpk .tabs button[aria-pressed=true]{background:#ffcf3f}' +
    '.tdpk .body{padding:12px 14px;overflow:auto}' +
    '.tdpk input[type=text],.tdpk input[type=url]{width:100%;min-height:44px;border:2px solid #1d1626;border-radius:10px;padding:6px 10px;font:inherit}' +
    '.tdpk .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:10px}' +
    '.tdpk .grid button{border:2px solid #e3dced;background:#fff;border-radius:12px;padding:6px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font:700 12px Nunito,sans-serif;color:#5d5269;min-height:92px}' +
    '.tdpk .grid button:hover,.tdpk .grid button:focus-visible{border-color:#1d1626;outline:none}' +
    '.tdpk .grid img{width:64px;height:64px;object-fit:contain}' +
    '.tdpk .emo{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 10px}' +
    '.tdpk .emo button{font-size:30px;width:52px;height:52px;border:2px solid #e3dced;background:#fff;border-radius:10px;cursor:pointer}' +
    '.tdpk .emo button:hover{border-color:#1d1626}' +
    '.tdpk h4{margin:8px 0 2px;font:800 14px Nunito,sans-serif;color:#5d5269}' +
    '.tdpk .note{color:#5d5269;font-size:13px;margin:8px 0 0}' +
    '.tdpk .btn{border:3px solid #1d1626;background:#ff6b4a;color:#fff;border-radius:12px;padding:6px 14px;min-height:42px;font:900 15px Nunito,sans-serif;cursor:pointer}' +
    '.tdpk .btn.gh{background:#fff;color:#1d1626}' +
    '.tdpk .x{border:none;background:none;font-size:22px;cursor:pointer;min-width:40px;min-height:40px}' +
    '.tdpic{width:40px;height:40px;object-fit:contain;display:inline-grid;place-items:center;vertical-align:middle}' +
    '.tdpic-emoji{font-size:30px;line-height:1}';
  var styled = false;
  function addCss() { if (styled) return; styled = true; var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }

  /* open({query, title, onPick(pic), allowNone}) */
  function open(opt) {
    opt = opt || {}; addCss();
    var back = document.createElement("div"); back.className = "tdpk-back";
    back.innerHTML = '<div class="tdpk" role="dialog" aria-modal="true" aria-label="Pick a picture">' +
      "<header><b>" + esc(opt.title || "Pick a picture") + '</b><button class="btn gh" data-none>No picture</button><button class="x" data-close aria-label="Close">✕</button></header>' +
      '<div class="tabs"><button data-tab="sym" aria-pressed="true">🔎 Picture symbols</button><button data-tab="emo" aria-pressed="false">😀 Emoji</button><button data-tab="album" aria-pressed="false">📁 My album</button><button data-tab="mine" aria-pressed="false">📷 My photo</button><button data-tab="link" aria-pressed="false">🔗 Picture link</button></div>' +
      '<div class="body"></div></div>';
    document.body.appendChild(back);
    var body = back.querySelector(".body");
    function done(p) { if (p !== undefined) { remember(p); opt.onPick && opt.onPick(p); } back.remove(); document.removeEventListener("keydown", onKey); }
    function onKey(e) { if (e.key === "Escape") done(); }
    document.addEventListener("keydown", onKey);
    back.addEventListener("click", function (e) {
      if (e.target === back || e.target.closest("[data-close]")) return done();
      if (e.target.closest("[data-none]")) return done("");
      var t = e.target.closest("[data-tab]");
      if (t) { back.querySelectorAll("[data-tab]").forEach(function (b) { b.setAttribute("aria-pressed", b === t); }); show(t.dataset.tab); return; }
      var p = e.target.closest("[data-pic]"); if (p) done(p.dataset.pic);
    });

    function show(tab) {
      if (tab === "sym") {
        var rc = recent();
        body.innerHTML = '<input type="text" id="tdpkQ" placeholder="Type a word, like lunch, math, bus, calm" value="' + esc(opt.query || "") + '" aria-label="Search picture symbols">' +
          (rc.length ? '<h4>Used lately</h4><div class="grid">' + rc.slice(0, 8).map(function (p) { return '<button data-pic="' + esc(p) + '">' + html(p, "") + "</button>"; }).join("") + "</div>" : "") +
          '<h4 id="tdpkH">Results</h4><div class="grid" id="tdpkR"></div><p class="note">Symbols by Sergio Palao, ARASAAC (arasaac.org), CC BY-NC-SA.</p>';
        var q = body.querySelector("#tdpkQ"), r = body.querySelector("#tdpkR"), tm;
        function run() {
          var w = q.value.trim();
          if (!w) { r.innerHTML = '<p class="note">Type a word to see symbols.</p>'; return; }
          r.innerHTML = '<p class="note">Looking…</p>';
          search(w).then(function (list) {
            if (q.value.trim() !== w) return;
            r.innerHTML = list.length ? list.map(function (x) { return '<button data-pic="' + esc(x.url) + '"><img src="' + esc(x.url) + '" alt="" loading="lazy">' + esc(x.name) + "</button>"; }).join("")
              : '<p class="note">No symbols for "' + esc(w) + '". Try a simpler word, or use Emoji or My photo.</p>';
          });
        }
        q.oninput = function () { clearTimeout(tm); tm = setTimeout(run, 300); };
        run(); setTimeout(function () { q.focus(); q.select(); }, 30);
      } else if (tab === "emo") {
        body.innerHTML = Object.keys(EMOJI).map(function (g) {
          return "<h4>" + esc(g) + '</h4><div class="emo">' + EMOJI[g].split(" ").map(function (e) { return '<button data-pic="' + e + '" aria-label="' + e + '">' + e + "</button>"; }).join("") + "</div>";
        }).join("") + '<p class="note">Want a different emoji? Type or paste it here:</p><div style="display:flex;gap:6px"><input type="text" id="tdpkE" maxlength="12" aria-label="Your own emoji" style="width:120px;font-size:24px"><button class="btn" id="tdpkEgo">Use it</button></div>';
        body.querySelector("#tdpkEgo").onclick = function () { var v = body.querySelector("#tdpkE").value.trim(); if (v) done(v); };
      } else if (tab === "album") {
        body.innerHTML = '<p class="note">Loading your album…</p>';
        withAlbum(function (err) {
          if (err || !window.TDAlbum) { body.innerHTML = '<p class="note">The album didn\'t load. Check your internet.</p>'; return; }
          TDAlbum.mount(body, function (pic) { done(pic); });
        });
      } else if (tab === "mine") {
        body.innerHTML = '<p>Use a photo of the real thing: your classroom, the bus, the lunch tray, a student\'s favorite toy.</p>' +
          '<label class="btn" style="display:inline-flex;align-items:center">📷 Take or choose a photo<input type="file" accept="image/*" hidden id="tdpkF"></label>' +
          '<p class="note">Photos are made small and saved only on this device (and in your backup). Each one is also kept in your 📁 album so you can use it again. To share a photo with everyone who opens your dash, put it in your repository or Google Drive and use Picture link instead.</p><p class="note" id="tdpkM"></p>';
        body.querySelector("#tdpkF").onchange = function (e) {
          var f = e.target.files[0]; if (!f) return;
          body.querySelector("#tdpkM").textContent = "Making it small…";
          withAlbum(function () { if (window.TDAlbum) TDAlbum.add(f, { from: "Uploaded" }).catch(function () {}); });
          shrink(f).then(done).catch(function () { body.querySelector("#tdpkM").textContent = "That file didn't open as a picture."; });
        };
      } else {
        body.innerHTML = '<p>Paste a link to any picture on the web, Google Drive or your repository.</p><input type="url" id="tdpkL" placeholder="https://…">' +
          '<p class="note">Google Drive: share the file as "Anyone with the link", then paste the share link. It is changed into a picture link for you.</p>' +
          '<div style="margin-top:10px"><button class="btn" id="tdpkLgo">Use this picture</button></div>';
        body.querySelector("#tdpkLgo").onclick = function () {
          var v = body.querySelector("#tdpkL").value.trim();
          var m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/.exec(v);
          if (m) v = "https://drive.google.com/thumbnail?id=" + m[1] + "&sz=w400";
          if (/^https?:\/\//i.test(v)) done(v);
        };
      }
    }
    show("sym");
  }

  window.TDPics = { album: withAlbum, open: open, html: html, search: search, autoFind: autoFind, isImg: isImg };
})();
