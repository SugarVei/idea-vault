/* In an ordinary static deployment the source paths are already usable. */
window.slushMediaURL ||= (path) => path;
(() => {
  const video = document.querySelector("video[data-hq]");
  if (video) {
    video.muted = true;
    if (video.dataset.poster) video.poster = window.slushMediaURL(video.dataset.poster);
    const alt = video.dataset.compatible;
    let fallback = false;
    function useFallback() {
      if (fallback || !alt) return;
      fallback = true;
      video.autoplay = false;
      video.src = window.slushMediaURL(alt);
      let visible = false;
      const sync = () => {
        if (visible && !document.hidden) video.play().catch(() => {});
        else video.pause();
      };
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      }).observe(video);
      document.addEventListener("visibilitychange", sync);
    }
    video.addEventListener("error", useFallback);
    video.src = window.slushMediaURL(video.dataset.hq);
  }
  document.addEventListener("click", (event) => {
    const newsletter = event.target.closest("a[data-subscribe]");
    if (newsletter) {
      event.preventDefault();
      newsletter.closest("form").requestSubmit();
      return;
    }
    const top = event.target.closest("a[data-home-link]");
    if (top) {
      event.preventDefault();
      const menuButton = document.getElementById("menuButton");
      if (matchMedia("(max-width: 991px)").matches && menuButton?.style.transform === "rotate(90deg)")
        menuButton.click();
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  });
})();
