/* ────────────────────────────────────────────────────────────────
   월곡중학교 업무수첩 — 브라우저판 연결 다리 (bridge.js)

   클로드 아티팩트 없이 GitHub Pages 에서 그대로 돌아가도록,
   아티팩트가 대신 해 주던 두 가지를 브라우저 기능으로 바꿔 끼운다.

     · downloads : 화면 코드가 dl.save({filename, data}) 로 부르면
                   <a download> 로 파일을 저장한다 (PDF·PNG·CSV·백업·HTML)
     · 저장소     : config.js 의 apiUrl(구글 Apps Script)로 암호화된 자료를 POST 한다.
                   불러오기는 GET. apiUrl 이 비어 있으면 저장소 없음(null).

   이 파일과 config.js 는 index.html 맨 앞(본문 스크립트보다 먼저)에서 불러온다.
   ──────────────────────────────────────────────────────────────── */
(function(){
"use strict";

function cfg(){ return (window.WOLGOK_BOARD_CONFIG || {}); }
function apiUrl(){
  var u = cfg().apiUrl;
  return (typeof u === "string") ? u.trim() : "";
}

/* ── 파일 내려받기 ── */
function mimeFor(name){
  var n = String(name || "").toLowerCase();
  if (/\.pdf$/.test(n)) return "application/pdf";
  if (/\.png$/.test(n)) return "image/png";
  if (/\.jpe?g$/.test(n)) return "image/jpeg";
  if (/\.csv$/.test(n)) return "text/csv;charset=utf-8";
  if (/\.json$/.test(n)) return "application/json;charset=utf-8";
  if (/\.html?$/.test(n)) return "text/html;charset=utf-8";
  if (/\.txt$/.test(n)) return "text/plain;charset=utf-8";
  return "application/octet-stream";
}
function toBlob(data, name){
  if (typeof Blob !== "undefined" && data instanceof Blob) return data;
  if (data instanceof ArrayBuffer) return new Blob([data], {type: mimeFor(name)});
  if (typeof ArrayBuffer !== "undefined" && ArrayBuffer.isView(data)) {
    return new Blob([data], {type: mimeFor(name)});
  }
  return new Blob([String(data == null ? "" : data)], {type: mimeFor(name)});
}
function download(opt){
  return new Promise(function(resolve, reject){
    try{
      var name = String((opt && opt.filename) || "file");
      var blob = toBlob(opt && opt.data, name);
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = name; a.rel = "noopener";
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(function(){
        URL.revokeObjectURL(url);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 4000);
      resolve();
    }catch(e){ reject(e); }
  });
}

/* ── 저장소(구글 드라이브 · Apps Script) ── */
/* 최신 자료 받아오기 — 없거나 실패하면 null 을 돌려주고, 화면은 data/plans.json 으로 넘어간다 */
function loadRemote(){
  var u = apiUrl();
  if (!u) return Promise.resolve(null);
  var sep = u.indexOf("?") < 0 ? "?" : "&";
  return fetch(u + sep + "t=" + Date.now(), {cache:"no-store", redirect:"follow"})
    .then(function(r){ return r.ok ? r.text() : null; })
    .then(function(t){
      if (!t) return null;
      var d;
      try{ d = JSON.parse(t); }catch(e){ return null; }
      if (!d || typeof d !== "object" || d.ok === false || d.empty) return null;
      return d;
    })
    .catch(function(){ return null; });
}

/* 자료 올리기 — 암호로 잠근 페이로드(enc/iv/salt/ct/seq)를 그대로 보낸다 */
function pushRemote(payload){
  var u = apiUrl();
  if (!u) return Promise.reject({code:"no_api"});
  return fetch(u, {
    method: "POST",
    /* CORS 사전요청(preflight)을 피하려고 text/plain 으로 보낸다. Apps Script 가 그대로 받는다 */
    headers: {"Content-Type": "text/plain;charset=utf-8"},
    body: payload,
    cache: "no-store",
    redirect: "follow"
  }).then(function(r){
    return r.text().then(function(t){ return {status:r.status, text:t}; });
  }).then(function(res){
    var d = null;
    try{ d = JSON.parse(res.text); }catch(e){}
    if (!d) throw {code:"bad_response", status:res.status};
    if (d.ok === false) throw {code:(d.code || "upstream_error"), seq:d.seq, message:d.message};
    return d;
  }).catch(function(err){
    if (err && err.code) throw err;
    throw {code:"offline", cause:String((err && err.message) || err)};
  });
}

window.WG_STORE = {
  hasApi: function(){ return !!apiUrl(); },
  apiUrl: apiUrl,
  load: loadRemote,
  push: pushRemote,
  /* 아티팩트 artifactNS.publish({"data/plans.json": payload}) 와 같은 모양으로도 부를 수 있게 */
  publish: function(files){
    var payload = files && files["data/plans.json"];
    if (!payload) return Promise.reject({code:"no-page"});
    return pushRemote(payload);
  }
};

/* 아티팩트 흉내 — 화면 코드가 부르는 claude.use(...) 를 브라우저 기능으로 받아 준다 */
var ART = { publish: window.WG_STORE.publish };
if (!window.claude){
  window.claude = {
    use: function(k){
      if (k === "downloads") return Promise.resolve({save: download});
      if (k === "artifact") return apiUrl() ? Promise.resolve(ART) : Promise.resolve(null);
      return Promise.resolve(null);
    }
  };
}
window.WG_ART = ART;
})();
