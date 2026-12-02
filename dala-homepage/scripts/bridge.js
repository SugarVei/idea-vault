/* Adapters for running the reference animation at a subpath or inside a standalone HTML file. */
(() => {
  const noticeKey = "dala-study:notice";
  let acceptedInMemory = false;
  let smoothScroll;
  const asset = (path) => window.dalaEmbeddedAssets?.[path] || path;
  for (const image of document.querySelectorAll("img[data-embedded-src]")) {
    image.src = asset(image.dataset.embeddedSrc);
  }

  function fallback() {
    document.documentElement.dataset.fallback = "";
    window.DalaFallback?.mount();
    window.dispatchEvent(new Event("dala:fallback"));
  }

  function createRenderer(factory) {
    const canvas = document.getElementById("canvas");
    const options = { alpha: false, antialias: false, stencil: false, powerPreference: "high-performance" };
    try {
      const context = canvas.getContext("webgl2", options) || canvas.getContext("webgl", options);
      if (!context || !context.getParameter(context.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) {
        fallback();
        return null;
      }
      const renderer = factory();
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        fallback();
      });
      return renderer;
    } catch {
      fallback();
      return null;
    }
  }

  function navigate(controller, element, updateHistory = false) {
    const name = element.getAttribute("anchor-target");
    const scroller = document.querySelector("[asscroll-container]");
    const nativeScroll =
      scroller &&
      /auto|scroll/.test(getComputedStyle(scroller).overflowY) &&
      scroller.scrollHeight > scroller.clientHeight + 1;
    // A browser may scroll the overflow-hidden wrapper on a fragment before ASScroll starts.
    // Keep desktop motion and its particle simulation on the same virtual scroll coordinate.
    if (scroller && !nativeScroll && scroller.scrollTop) scroller.scrollTop = 0;
    const contentRoot = scroller.querySelector("main") || scroller.firstElementChild;
    const offset = -contentRoot.getBoundingClientRect().top;
    let position = element.getBoundingClientRect().top + offset;
    if (name === "manifesto") {
      const title = element.querySelector("h2");
      const content = title?.parentElement;
      if (content) {
        const box = content.getBoundingClientRect();
        position = matchMedia("(min-width: 768px)").matches
          ? title.getBoundingClientRect().top + offset - innerHeight * 0.175
          : box.top + offset - Math.max(90, (innerHeight - box.height) / 2);
      }
    }
    position = Math.max(0, Math.min(position, contentRoot.scrollHeight - innerHeight));
    if (!nativeScroll) controller.currentPos = position;
    controller.scrollTo(position);
    if (nativeScroll) scroller.scrollTop = position;
    if (updateHistory && location.hash !== "#" + name) {
      try {
        history.pushState(null, "", "#" + name);
      } catch {
        location.hash = name;
      }
    }
  }

  function followHash() {
    const name = location.hash.slice(1);
    if (name === "cookies") {
      const banner = document.querySelector(".js-cookie-notice");
      if (banner) {
        banner.classList.add("is-open");
        banner.classList.remove("d-none");
        banner.style.display = "";
        const button = banner.querySelector(".js-cookie-notice-toggle");
        button?.addEventListener(
          "click",
          () => {
            window.dalaStudy.acceptNotice();
            banner.classList.remove("is-open");
            banner.style.display = "none";
          },
          { once: true },
        );
      }
    } else if (["manifesto", "team", "landing"].includes(name)) {
      const element = document.getElementById("section-" + name);
      if (element && smoothScroll) navigate(smoothScroll, element);
    }
  }

  function restoreInitialHash() {
    const hash = location.hash;
    if (!["#manifesto", "#team"].includes(hash)) {
      followHash();
      return;
    }
    const stop = new AbortController();
    const cancel = () => stop.abort();
    for (const event of ["pointerdown", "touchstart", "wheel", "keydown"]) {
      window.addEventListener(event, cancel, { signal: stop.signal, passive: true, once: true });
    }
    function alignIfNeeded() {
      if (stop.signal.aborted || location.hash !== hash) return;
      const title = document.getElementById("section-" + hash.slice(1))?.querySelector("h2");
      const box = title?.getBoundingClientRect();
      if (box && (box.top < 40 || box.bottom > innerHeight - 20)) followHash();
    }
    requestAnimationFrame(() => requestAnimationFrame(followHash));
    for (const delay of [350, 800, 1500, 2800]) setTimeout(alignIfNeeded, delay);
    setTimeout(cancel, 3000);
  }

  window.dalaStudy = {
    asset,
    createRenderer,
    navigate,
    acceptNotice() {
      acceptedInMemory = true;
      try {
        localStorage.setItem(noticeKey, "accepted");
      } catch {}
    },
    noticeAccepted() {
      if (acceptedInMemory || ["#manifesto", "#team"].includes(location.hash)) return true;
      try {
        return localStorage.getItem(noticeKey) === "accepted";
      } catch {
        return false;
      }
    },
    ready(controller) {
      smoothScroll = controller;
      controller.on("update", () => {
        if (document.documentElement.hasAttribute("data-fallback")) window.DalaFallback?.mount()?.update();
      });
      document.documentElement.dataset.dalaReady = "";
      restoreInitialHash();
      window.dispatchEvent(new Event("dala:ready"));
    },
  };
  window.addEventListener("hashchange", followHash);
  window.addEventListener("popstate", () => {
    if (!location.hash && smoothScroll) smoothScroll.scrollTo(0);
    else followHash();
  });
})();
