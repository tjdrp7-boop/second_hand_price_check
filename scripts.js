// ===== Helpers =====
const $ = (sel, root = document) => root.querySelector(sel);

// ===== Footer year =====
const yearEl = $("#year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== Smooth scroll (anchor) =====
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;

  const id = a.getAttribute("href");
  if (!id || id === "#") return;

  const el = document.querySelector(id);
  if (!el) return;

  e.preventDefault();
  el.scrollIntoView({ behavior: "smooth", block: "start" });
});

// ===== Tally embed loader (dynamicHeight 대응) =====
(function loadTally() {
  const widgetScriptSrc = "https://tally.so/widgets/embed.js";

  const hasEmbed = document.querySelector('iframe[data-tally-src]');
  if (!hasEmbed) return;

  const load = () => {
    if (typeof Tally !== "undefined") {
      Tally.loadEmbeds();
      return;
    }

    document
      .querySelectorAll('iframe[data-tally-src]:not([src])')
      .forEach((iframeEl) => {
        iframeEl.src = iframeEl.dataset.tallySrc;
      });
  };

  if (typeof Tally !== "undefined") {
    load();
    return;
  }

  if (document.querySelector(`script[src="${widgetScriptSrc}"]`) === null) {
    const script = document.createElement("script");
    script.src = widgetScriptSrc;
    script.async = true;
    script.onload = load;
    script.onerror = load;
    document.body.appendChild(script);
    return;
  }

  load();
})();

// ===== HERO VIDEO: 자동재생 시도 + 성공하면 video 레이어 사용 =====
(function heroVideo() {
  const media = $("#heroMedia");
  const video = $("#heroVideo");
  const ctrl = $("#mediaCtrl");
  const ctrlText = $("#mediaCtrlText");

  if (!media || !video) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return; // 모션 최소화면 영상 비활성

  const setCtrlState = (playing) => {
    if (!ctrlText) return;
    ctrlText.textContent = playing ? "PAUSE" : "PLAY";
    if (ctrl) ctrl.setAttribute("aria-label", playing ? "영상 일시정지" : "영상 재생");
  };

  const tryPlay = async () => {
    try {
      video.muted = true;
      video.playsInline = true;

      await video.play();
      media.classList.add("is-video");
      if (ctrl) ctrl.style.display = "flex";
      setCtrlState(true);
    } catch (err) {
      if (ctrl) ctrl.style.display = "none";
    }
  };

  // 뷰포트 밖이면 pause (퍼포먼스)
  const io = new IntersectionObserver(
    (entries) => {
      const ent = entries[0];
      if (!ent) return;

      if (!ent.isIntersecting) {
        if (!video.paused) {
          video.pause();
          setCtrlState(false);
        }
      } else {
        if (media.classList.contains("is-video") && video.paused) {
          video.play().then(() => setCtrlState(true)).catch(() => {});
        }
      }
    },
    { threshold: 0.25 }
  );
  io.observe(media);

  // 컨트롤 토글
  if (ctrl) {
    ctrl.addEventListener("click", async () => {
      if (video.paused) {
        try {
          await video.play();
          media.classList.add("is-video");
          setCtrlState(true);
        } catch (e) {}
      } else {
        video.pause();
        setCtrlState(false);
      }
    });
  }

  tryPlay();
})();


// ===== Footer policy modal =====
(function policyModal(){
  const modal = document.getElementById("policyModal");
  const titleEl = document.getElementById("policyModalTitle");
  const bodyEl = document.getElementById("policyModalBody");
  if (!modal || !titleEl || !bodyEl) return;

  const content = {
    brand: {
      title: "브랜드 정보",
      html: `
        <p><b>아크리니아(Arclinea)</b>는 1925년 이탈리아에서 시작된 하이엔드 주방 브랜드로, 주방을 ‘가구’가 아닌 거주를 위한 건축 시스템으로 설계해 왔습니다.</p>
        <h4>쇼룸 상담 안내</h4>
        <ul>
          <li>상담은 예약제로 운영됩니다.</li>
          <li>현장 조건(평면/치수/일정/선호 마감)을 남겨주시면 더 정확히 안내드립니다.</li>
        </ul>
        <p class="muted">* 본 문구는 운영 안내용 템플릿입니다. 최종 내용은 아크리니아 측 공식 정보로 교체해 주세요.</p>
      `
    },
    business: {
      title: "사업자정보",
      html: `
        <h4>회사 정보</h4>
        <ul>
          <li>상호: (기입 필요)</li>
          <li>대표자: (기입 필요)</li>
          <li>사업자등록번호: (기입 필요)</li>
          <li>통신판매업 신고번호: (해당 시 기입)</li>
        </ul>
        <h4>연락처</h4>
        <ul>
          <li>주소: 서울 강남구 삼성로149길 5</li>
          <li>대표 상담 번호: 02-6335-6314</li>
          <li>이메일: (기입 필요)</li>
        </ul>
      `
    },
    privacy: {
      title: "개인정보처리방침",
      html: `
        <p>아래 내용은 랜딩페이지/예약 폼 운영을 위한 <b>기본 템플릿</b>입니다. 아크리니아의 실제 운영 기준(수집 항목/보관 기간/위탁사 등)에 맞춰 반드시 수정 후 사용해 주세요.</p>
        <h4>1. 수집 항목</h4>
        <ul>
          <li>필수: 성함, 연락처, 방문 희망일 등</li>
          <li>선택: 주소, 예산/일정 등(폼 구성에 따라)</li>
        </ul>
        <h4>2. 이용 목적</h4>
        <ul>
          <li>쇼룸 방문 예약 접수 및 상담 안내</li>
          <li>문의 응대 및 서비스 제공</li>
        </ul>
        <h4>3. 보유 및 이용기간</h4>
        <ul>
          <li>(예: 상담 종료 후 3개월 보관 후 파기) — 운영 기준에 따라 기입</li>
        </ul>
        <h4>4. 처리 위탁</h4>
        <ul>
          <li>(예: Tally를 통한 설문 수집/보관) — 사용 서비스 기입</li>
        </ul>
        <h4>5. 문의처</h4>
        <ul>
          <li>개인정보 보호 책임자/문의 이메일: (기입 필요)</li>
        </ul>
      `
    },
    terms: {
      title: "이용약관",
      html: `
        <p>아래 내용은 <b>예약/문의 랜딩페이지용 템플릿</b>입니다. 아크리니아의 정책에 맞춰 조정해 주세요.</p>
        <h4>1. 서비스 제공</h4>
        <ul>
          <li>본 페이지는 쇼룸 방문 예약 접수 및 상담 안내를 위한 목적입니다.</li>
        </ul>
        <h4>2. 예약 안내</h4>
        <ul>
          <li>예약 접수 후 담당자가 확인하여 연락드립니다(확정 안내).</li>
          <li>운영 시간/휴무일은 상황에 따라 변경될 수 있습니다.</li>
        </ul>
        <h4>3. 유의사항</h4>
        <ul>
          <li>허위 정보 입력 시 예약이 제한될 수 있습니다.</li>
          <li>기재된 콘텐츠는 예고 없이 변경될 수 있습니다.</li>
        </ul>
      `
    }
  };

  let lastFocus = null;

  function openModal(key, triggerEl){
    const c = content[key];
    if (!c) return;
    lastFocus = triggerEl || document.activeElement;

    titleEl.textContent = c.title;
    bodyEl.innerHTML = c.html;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    // focus close button
    const closeBtn = modal.querySelector("[data-modal-close]");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(){
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-modal]");
    if (btn) {
      e.preventDefault();
      openModal(btn.getAttribute("data-modal"), btn);
      return;
    }

    if (modal.classList.contains("is-open")) {
      const closer = e.target.closest("[data-modal-close]");
      if (closer) closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });
})();
