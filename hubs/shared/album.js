/* =====================================================================
   Visuals Album: one place for every picture you upload.
   Shared by Teacher Dash, My Home, Screens, Adapt and Adapt Studio.

   Pictures are kept in this browser (IndexedDB), which holds far more
   than the normal page storage. Each picture keeps a big copy for
   viewing and printing and a small copy for worksheets and schedules.
   Use "Download a backup" on the album page to move it to another device.
   ===================================================================== */
(function () {
  if (window.TDAlbum) return;
  var DB = "td-album", ST = "pics", FKEY = "td:albumFolders", db = null;
  function open() {
    if (db) return Promise.resolve(db);
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(ST, { keyPath: "id" }); };
      r.onsuccess = function () { db = r.result; res(db); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function tx(mode, fn) {
    return open().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(ST, mode), s = t.objectStore(ST), out = fn(s);
        t.oncomplete = function () { res(out && out.result !== undefined ? out.result : out); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function all() { return tx("readonly", function (s) { return s.getAll(); }).then(function (a) { return (a || []).sort(function (x, y) { return (y.added || 0) - (x.added || 0); }); }); }
  function put(rec) { return tx("readwrite", function (s) { s.put(rec); }).then(function () { ping(); return rec; }); }
  function del(id) { return tx("readwrite", function (s) { s.delete(id); }).then(ping); }
  function get(id) { return tx("readonly", function (s) { return s.get(id); }); }
  var subs = [];
  function ping() { subs.forEach(function (f) { try { f(); } catch (e) {} }); try { localStorage.setItem("td:albumPing", String(Date.now())); } catch (e) {} }
  function onChange(f) { subs.push(f); }

  function folders() { try { return JSON.parse(localStorage.getItem(FKEY) || "null") || ["Schedules", "Students' things", "Classroom", "Food", "Activities", "Rewards"]; } catch (e) { return []; } }
  function setFolders(a) { try { localStorage.setItem(FKEY, JSON.stringify(a)); } catch (e) {} ping(); }

  /* make a picture smaller: max side in px, keeps see-through PNGs as PNG */
  function shrink(src, max, q) {
    return new Promise(function (res, rej) {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
        var g = c.getContext("2d"); g.drawImage(im, 0, 0, c.width, c.height);
        var alpha = /^data:image\/(png|webp|gif)/.test(src), u;
        if (alpha) { u = c.toDataURL("image/webp", q || .85); if (u.indexOf("data:image/webp") !== 0) u = c.toDataURL("image/png"); }
        else { var c2 = document.createElement("canvas"); c2.width = c.width; c2.height = c.height; var g2 = c2.getContext("2d"); g2.fillStyle = "#fff"; g2.fillRect(0, 0, c.width, c.height); g2.drawImage(c, 0, 0); u = c2.toDataURL("image/jpeg", q || .82); }
        res({ url: u, w: c.width, h: c.height });
      };
      im.onerror = rej; im.src = src;
    });
  }
  function readFile(f) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(f); }); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i += 7) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + s.length.toString(36); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* add a picture: a File or a data: picture. Same picture twice is kept once. */
  function add(src, meta) {
    meta = meta || {};
    var p = (src instanceof Blob) ? readFile(src) : Promise.resolve(src);
    return p.then(function (data) {
      if (!/^data:image\//.test(data || "")) throw new Error("not a picture");
      return Promise.all([shrink(data, 1400, .82), shrink(data, 420, .82)]).then(function (r) {
        var key = hash(r[1].url);
        return all().then(function (list) {
          var dup = list.find(function (x) { return x.key === key; });
          if (dup) return dup;
          var name = meta.name || (src && src.name ? src.name.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ") : "");
          return put({ id: uid(), key: key, img: r[0].url, sm: r[1].url, w: r[0].w, h: r[0].h, name: name.trim(), folder: meta.folder || "", tags: meta.tags || [], from: meta.from || "", added: Date.now() });
        });
      });
    });
  }
  /* find pictures already uploaded in other parts of the site on this device */
  function gather() {
    var found = [], seen = {};
    function scan(text, from) {
      var re = /data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]{400,}/g, m;
      while ((m = re.exec(text))) { if (!seen[m[0]]) { seen[m[0]] = 1; found.push([m[0], from]); } }
    }
    var names = { "td:recentPics": "Picture picker", "td:notes": "Home notes", "td:cfg": "Teacher Dash settings" };
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i); if (/^td:album/.test(k)) continue;
      scan(localStorage.getItem(k) || "", names[k] || (/adapt/i.test(k) ? "Adapt" : /home/i.test(k) ? "My Home" : "This device"));
    }
    var added = 0;
    return found.reduce(function (p, f) { return p.then(function () { return all().then(function (before) { return add(f[0], { from: f[1] }).then(function (r) { if (!before.some(function (x) { return x.id === r.id; })) added++; }).catch(function () {}); }); }); }, Promise.resolve())
      .then(function () { return { found: found.length, added: added }; });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* a small album browser for pickers: folders, search, tap to choose */
  var CSS = ".tdal{font-family:inherit}.tdal .tdal-f{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.tdal .tdal-f button{border:2px solid #1d1626;background:#fff;border-radius:99px;padding:3px 10px;font-weight:800;font-size:13px;cursor:pointer}" +
    ".tdal .tdal-f button[aria-pressed=true]{background:#ffcf3f}.tdal input[type=search]{width:100%;min-height:38px;border:2px solid #1d1626;border-radius:10px;padding:4px 10px;font:inherit}" +
    ".tdal .tdal-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:8px;max-height:46vh;overflow:auto}" +
    ".tdal .tdal-g button{border:2px solid #ddd;background:#fff;border-radius:10px;padding:4px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;font-weight:700;color:#333}" +
    ".tdal .tdal-g button:hover{border-color:#5b3c88}.tdal .tdal-g img{width:80px;height:70px;object-fit:contain}.tdal .tdal-g span{max-width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".tdal .tdal-empty{color:#666;font-size:14px;padding:8px 0}";
  function mount(el, onPick, opts) {
    opts = opts || {};
    if (!document.getElementById("tdalCss")) { var s = document.createElement("style"); s.id = "tdalCss"; s.textContent = CSS; document.head.appendChild(s); }
    /* keep the picker's clicks inside it, so the page around it doesn't react to them */
    if (!el._tdalStop) { el._tdalStop = 1; el.addEventListener("click", function (e) { e.stopPropagation(); }); }
    var F = "", Q = String(opts.query || "").toLowerCase().trim(), auto = !!Q;
    function draw() {
      all().then(function (list) {
        var fs = folders(), used = {};
        list.forEach(function (x) { if (x.folder) used[x.folder] = 1; });
        Object.keys(used).forEach(function (f) { if (fs.indexOf(f) < 0) fs.push(f); });
        var show = list.filter(function (x) { return (!F || (F === "_none" ? !x.folder : x.folder === F)) && (!Q || ((x.name || "") + " " + (x.tags || []).join(" ") + " " + (x.folder || "")).toLowerCase().indexOf(Q) >= 0); });
        if (auto && !show.length) { auto = false; Q = ""; return draw(); }
        el.innerHTML = '<div class="tdal"><input type="search" placeholder="Search your album" value="' + esc(Q) + '">' +
          '<div class="tdal-f"><button data-f="" aria-pressed="' + (!F) + '">All (' + list.length + ')</button>' + fs.filter(function (f) { return list.some(function (x) { return x.folder === f; }); }).map(function (f) { return '<button data-f="' + esc(f) + '" aria-pressed="' + (F === f) + '">' + esc(f) + '</button>'; }).join("") + (list.some(function (x) { return !x.folder; }) ? '<button data-f="_none" aria-pressed="' + (F === "_none") + '">Not sorted</button>' : "") + '</div>' +
          (list.length ? '<div class="tdal-g">' + show.map(function (x) { return '<button data-id="' + x.id + '" title="' + esc(x.name || "") + '"><img src="' + x.sm + '" alt="" loading="lazy"><span>' + esc(x.name || "") + '</span></button>'; }).join("") + '</div>' + (show.length ? "" : '<div class="tdal-empty">Nothing matches.</div>')
            : '<div class="tdal-empty">Your album is empty. Pictures you upload are saved here, or open the Visuals Album to add many at once.</div>') +
          (opts.link !== false ? '<p class="tdal-empty"><a href="' + albumUrl() + '" target="_blank" rel="noopener">📁 Open the Visuals Album to sort and add pictures ↗</a></p>' : "") + '</div>';
        var q = el.querySelector("input[type=search]"); q.oninput = function () { auto = false; Q = q.value.toLowerCase().trim(); var pos = q.selectionStart; draw(); setTimeout(function () { var n = el.querySelector("input[type=search]"); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 0); };
        el.querySelectorAll("[data-f]").forEach(function (b) { b.onclick = function () { F = b.dataset.f; draw(); }; });
        el.querySelectorAll("[data-id]").forEach(function (b) { b.onclick = function () { var x = list.find(function (y) { return y.id === b.dataset.id; }); if (x) { x.used = Date.now(); put(x); onPick(opts.big ? x.img : x.sm, x); } }; });
      });
    }
    draw();
  }
  var me = document.currentScript && document.currentScript.src;
  function albumUrl() { return me ? me.replace(/shared\/album\.js.*$/, "album/index.html") : "hubs/album/index.html"; }

  window.TDAlbum = { all: all, get: get, put: put, del: del, add: add, gather: gather, folders: folders, setFolders: setFolders, mount: mount, onChange: onChange, url: albumUrl, shrink: shrink };
})();
