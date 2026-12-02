(() => {
  "use strict";
  const defaults = Object.fromEntries(
    ["hero", "mobile", "spark", "build", "team", "end"].map((key) => [
      key,
      "images/fallback/" + key + ".webp",
    ]),
  );
  let current;

  function mount(images = defaults) {
    if (current) return current;
    const canvas = document.querySelector("#canvas");
    if (!canvas?.parentElement) return;
    const root = document.createElement("div");
    root.setAttribute("aria-hidden", "true");
    root.className = "dala-fallback-art";
    root.style.cssText = "position:absolute;inset:0;overflow:hidden;background:#000;pointer-events:none;";
    canvas.insertAdjacentElement("beforebegin", root);
    const originalDisplay = canvas.style.display;
    canvas.style.display = "none";

    const layer = document.createElement("div");
    layer.style.cssText = "position:absolute;inset:-1.3%;pointer-events:none;";
    root.append(layer);
    const narrow = matchMedia("(max-width: 700px) and (orientation: portrait)");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const source = Object.assign({}, defaults, images);
    const cards = [...document.querySelectorAll(".manifesto--section")];
    const team = document.querySelector(".js-team-section");
    const footer = document.querySelector("footer.footer,.section.footer");
    const pictures = new Map();
    let pending = 0,
      shown = null,
      visibleImage = null;
    function show(key) {
      if (key === shown) return;
      shown = key;
      let img = pictures.get(key);
      if (!img) {
        img = new Image();
        img.alt = "";
        img.decoding = "async";
        const objectPosition = key === "spark" ? "29% 50%" : key === "build" ? "65% 50%" : "50% 50%";
        img.style.cssText =
          "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;object-position:" +
          objectPosition +
          ";";
        img.src = window.dalaStudy.asset(source[key]);
        pictures.set(key, img);
        layer.append(img);
      }
      img
        .decode()
        .then(() => {
          if (shown !== key || !root.isConnected) return;
          img.style.transition = reduce.matches ? "none" : "opacity 460ms ease";
          img.style.opacity = "1";
          if (visibleImage && visibleImage !== img) {
            visibleImage.style.transition = img.style.transition;
            visibleImage.style.opacity = "0";
          }
          visibleImage = img;
        })
        .catch(() => {
          if (!visibleImage && key !== "hero") show("hero");
        });
    }
    function update() {
      pending = 0;
      const cutoff = innerHeight * 0.63;
      const past = (el) => el && el.getBoundingClientRect().top < cutoff;
      let key = narrow.matches ? "mobile" : "hero";
      if (past(cards[0])) key = "spark";
      if (past(cards[1])) key = "build";
      if (past(team)) key = "team";
      if (past(footer)) key = "end";
      show(key);
      root.dataset.scene = key;
    }
    function schedule() {
      if (!pending) pending = requestAnimationFrame(update);
    }
    function pointer(event) {
      if (reduce.matches || event.pointerType === "touch") return;
      const dx = 7 * (event.clientX / innerWidth - 0.5);
      const dy = 5 * (event.clientY / innerHeight - 0.5);
      layer.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
    }
    function preference() {
      layer.style.transform = "";
      layer.style.transition = reduce.matches ? "none" : "transform 360ms ease-out";
      schedule();
    }
    document.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("pointermove", pointer, { passive: true });
    narrow.addEventListener("change", schedule);
    reduce.addEventListener("change", preference);
    preference();
    update();
    current = {
      update,
      destroy() {
        document.removeEventListener("scroll", schedule, true);
        window.removeEventListener("resize", schedule);
        window.removeEventListener("pointermove", pointer);
        narrow.removeEventListener("change", schedule);
        reduce.removeEventListener("change", preference);
        cancelAnimationFrame(pending);
        canvas.style.display = originalDisplay;
        root.remove();
        current = null;
      },
    };
    return current;
  }
  window.DalaFallback = { mount };
})();
