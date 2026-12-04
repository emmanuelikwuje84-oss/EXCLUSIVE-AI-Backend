/* Portfolio admin — project logos and hero photograph.
   Writes straight to the GitHub repository that Render deploys from. */

(function () {
  'use strict';

  var OWNER = 'emmanuelikwuje84-oss';
  var REPO = 'portfolio_website';
  var BRANCH = 'main';
  var MANIFEST_PATH = 'static/logos.json';
  var TOKEN_KEY = 'pf_admin_gh_token';
  var MAX_BYTES = 2 * 1024 * 1024;

  var EXT = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
    'image/svg+xml': 'svg'
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------------------------------------------------------------- auth */

  function token() { return localStorage.getItem(TOKEN_KEY) || ''; }

  function headers() {
    return {
      Authorization: 'Bearer ' + token(),
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
  }

  function apiUrl(path) {
    return 'https://api.github.com/repos/' + OWNER + '/' + REPO + path;
  }

  function setStatus(el, message, kind) {
    if (!el) return;
    el.textContent = message || '';
    el.className = 'status' + (kind ? ' ' + kind : '');
  }

  /* ------------------------------------------------------------- helpers */

  function toBase64(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var result = String(reader.result);
        resolve(result.slice(result.indexOf(',') + 1));
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function b64EncodeUnicode(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64DecodeUnicode(b64) {
    var bin = atob(String(b64).replace(/\n/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  async function getSha(path) {
    var res = await fetch(apiUrl('/contents/' + path + '?ref=' + BRANCH), {
      headers: headers(), cache: 'no-store'
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Cannot read ' + path + ' (' + res.status + ')');
    return (await res.json()).sha;
  }

  async function putFile(path, base64, message) {
    var body = { message: message, content: base64, branch: BRANCH };
    var sha = await getSha(path);
    if (sha) body.sha = sha;

    var res = await fetch(apiUrl('/contents/' + path), {
      method: 'PUT',
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers()),
      body: JSON.stringify(body)
    });

    if (res.status === 409) {
      var retry = Object.assign({}, body, { sha: await getSha(path) });
      res = await fetch(apiUrl('/contents/' + path), {
        method: 'PUT',
        headers: Object.assign({ 'Content-Type': 'application/json' }, headers()),
        body: JSON.stringify(retry)
      });
    }

    if (!res.ok) {
      var detail = '';
      try { detail = (await res.json()).message || ''; } catch (e) { /* ignore */ }
      throw new Error('GitHub refused the upload (' + res.status + ')' + (detail ? ': ' + detail : ''));
    }
    return res.json();
  }

  async function readManifest() {
    var res = await fetch(apiUrl('/contents/' + MANIFEST_PATH + '?ref=' + BRANCH), {
      headers: headers(), cache: 'no-store'
    });
    if (!res.ok) throw new Error('Cannot read the logo manifest (' + res.status + ')');
    var json = await res.json();
    return { data: JSON.parse(b64DecodeUnicode(json.content)), sha: json.sha };
  }

  async function saveManifest(data, sha) {
    data.updated = new Date().toISOString().slice(0, 10);
    var res = await fetch(apiUrl('/contents/' + MANIFEST_PATH), {
      method: 'PUT',
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers()),
      body: JSON.stringify({
        message: 'Update logo manifest from admin dashboard',
        content: b64EncodeUnicode(JSON.stringify(data, null, 2) + '\n'),
        sha: sha,
        branch: BRANCH
      })
    });
    if (!res.ok) {
      var detail = '';
      try { detail = (await res.json()).message || ''; } catch (e) { /* ignore */ }
      throw new Error('Could not save the manifest (' + res.status + ')' + (detail ? ': ' + detail : ''));
    }
  }

  function siteUrl(relPath) {
    return '../' + relPath + '?v=' + Date.now();
  }

  /* ------------------------------------------------------- auth UI wiring */

  var authStatus = $('#auth-status');
  var tokenInput = $('#token');

  function refreshAuthStatus() {
    if (!token()) {
      setStatus(authStatus, 'No token saved — you can preview, but uploads need a token.');
      return;
    }
    fetch('https://api.github.com/user', { headers: headers(), cache: 'no-store' })
      .then(function (r) {
        if (r.status === 401) throw new Error('401');
        return r.json();
      })
      .then(function (user) {
        setStatus(authStatus, 'Connected as ' + (user.login || 'unknown') + ' — uploads enabled.', 'ok');
      })
      .catch(function () {
        setStatus(authStatus, 'That token was rejected by GitHub. Check it and save again.', 'err');
      });
  }

  if (token()) tokenInput.value = token();

  $('#save-token').addEventListener('click', function () {
    var value = tokenInput.value.trim();
    if (!value) { setStatus(authStatus, 'Paste a token first.', 'err'); return; }
    localStorage.setItem(TOKEN_KEY, value);
    setStatus(authStatus, 'Token saved in this browser. Checking…');
    refreshAuthStatus();
  });

  $('#forget-token').addEventListener('click', function () {
    localStorage.removeItem(TOKEN_KEY);
    tokenInput.value = '';
    setStatus(authStatus, 'Token removed from this browser.');
  });

  refreshAuthStatus();

  /* ------------------------------------------------------------ tile logic */

  function previewImg(tile) { return $('.preview img', tile); }

  function paintPreview(tile, url) {
    var img = previewImg(tile);
    var box = $('.preview', tile);
    if (!img) return;
    if (url) {
      img.src = url;
      img.hidden = false;
      box.classList.remove('empty');
    } else {
      img.removeAttribute('src');
      img.hidden = true;
      box.classList.add('empty');
    }
  }

  function paintPath(tile, text) {
    var p = $('.path', tile);
    if (p) p.textContent = text;
  }

  // show what is live right now
  fetch('../js/logos.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (!data) return;
      $$('.tile').forEach(function (tile) {
        var slug = tile.getAttribute('data-slug');
        if (slug === 'portrait') {
          if (data.portrait) {
            paintPreview(tile, siteUrl(data.portrait));
            paintPath(tile, data.portrait);
          }
          return;
        }
        var logos = data.logos || {};
        var url = logos[slug];
        if (url) {
          paintPreview(tile, siteUrl(url));
          paintPath(tile, url);
        } else {
          paintPreview(tile, null);
          paintPath(tile, 'no logo uploaded — showing a neutral placeholder');
        }
      });
    })
    .catch(function () { /* previews simply stay empty */ });

  $$('.tile').forEach(function (tile) {
    var slug = tile.getAttribute('data-slug');
    var label = tile.getAttribute('data-label');
    var isPortrait = tile.getAttribute('data-portrait') === '1';
    var fileInput = $('input[type="file"]', tile);
    var statusEl = $('.status', tile);
    var uploadBtn = $('[data-action="upload"]', tile);
    var removeBtn = $('[data-action="remove"]', tile);
    var chosen = null;

    fileInput.addEventListener('change', function () {
      chosen = fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
      if (!chosen) return;

      if (!EXT[chosen.type]) {
        setStatus(statusEl, 'That file type is not supported. Use PNG, JPEG, WebP or SVG.', 'err');
        chosen = null;
        return;
      }
      if (chosen.size > MAX_BYTES) {
        setStatus(statusEl, 'That file is ' + Math.round(chosen.size / 1024) + ' KB. Keep it under 2 MB.', 'err');
        chosen = null;
        return;
      }

      paintPreview(tile, URL.createObjectURL(chosen));
      setStatus(statusEl, chosen.name + ' selected — press ' + (isPortrait ? 'Replace' : 'Upload') + '.');
    });

    uploadBtn.addEventListener('click', async function () {
      if (!token()) { setStatus(statusEl, 'Save a GitHub token first.', 'err'); return; }
      if (!chosen) { setStatus(statusEl, 'Choose a file first.', 'err'); return; }

      var ext = EXT[chosen.type];
      var target = isPortrait
        ? 'static/img/portrait-upload.' + ext
        : 'static/img/logos/' + slug + '.' + ext;
      var sitePath = target.replace(/^static\//, '');

      uploadBtn.disabled = true;
      removeBtn.disabled = true;
      setStatus(statusEl, 'Uploading…');

      try {
        await putFile(target, await toBase64(chosen), 'Update ' + label + ' from admin dashboard');

        var manifest = await readManifest();
        if (isPortrait) {
          manifest.data.portrait = sitePath;
        } else {
          manifest.data.logos = manifest.data.logos || {};
          manifest.data.logos[slug] = sitePath;
        }
        await saveManifest(manifest.data, manifest.sha);

        paintPath(tile, sitePath);
        setStatus(statusEl, 'Saved. Live on the site in about a minute, once Render redeploys.', 'ok');
      } catch (err) {
        setStatus(statusEl, err.message || 'Upload failed.', 'err');
      } finally {
        uploadBtn.disabled = false;
        removeBtn.disabled = false;
      }
    });

    removeBtn.addEventListener('click', async function () {
      if (!token()) { setStatus(statusEl, 'Save a GitHub token first.', 'err'); return; }

      uploadBtn.disabled = true;
      removeBtn.disabled = true;
      setStatus(statusEl, 'Updating…');

      try {
        var manifest = await readManifest();
        if (isPortrait) {
          manifest.data.portrait = 'img/portrait.webp';
          paintPath(tile, 'img/portrait.webp');
        } else {
          manifest.data.logos = manifest.data.logos || {};
          manifest.data.logos[slug] = null;
          paintPath(tile, 'no logo uploaded — showing a neutral placeholder');
        }
        await saveManifest(manifest.data, manifest.sha);

        if (isPortrait) {
          paintPreview(tile, siteUrl('img/portrait.webp'));
          setStatus(statusEl, 'Reverted to the original photograph.', 'ok');
        } else {
          paintPreview(tile, null);
          setStatus(statusEl, 'Removed. The card will show the neutral placeholder.', 'ok');
        }
      } catch (err) {
        setStatus(statusEl, err.message || 'Could not update.', 'err');
      } finally {
        uploadBtn.disabled = false;
        removeBtn.disabled = false;
      }
    });
  });
})();
