/* ────────────────────────────────────────────────────────────────
   월곡중학교 업무수첩 — 연결 설정 (config.js)

   ① 구글 드라이브에 저장하도록 쓰려면 apiUrl 에 Apps Script 웹 앱 주소를 넣습니다.
        apiUrl: "https://script.google.com/macros/s/AKfycb..../exec"
      (Apps Script 배포 → 웹 앱 → 액세스 권한 '모든 사용자' 로 배포했을 때 나오는 주소)

   ② apiUrl 을 비워 두면 읽기 전용으로 열립니다. 화면은 그대로 보이고
      '저장'만 잠깁니다. (data/plans.json 사본을 읽어서 보여 줍니다)

   ※ 이 파일만 고치면 됩니다. index.html 은 건드리지 않아도 됩니다.
   ──────────────────────────────────────────────────────────────── */
window.WOLGOK_BOARD_CONFIG = {
  apiUrl: "https://script.google.com/macros/s/AKfycbw3GuB6W3J7iGu6YoH-Iygw3QSC_GWDGel-a8INdnZhRnX9GyHh-e520w98nfPMWM8FiA/exec"
};
