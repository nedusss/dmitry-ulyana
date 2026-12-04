{
  const envelope = document.querySelector(".envelope-intro");
  const openButton = envelope.querySelector(".envelope-open");
  const flap = envelope.querySelector(".envelope-flap");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const music = document.querySelector("#wedding-music");

  async function waitForAnimation(element, limit) {
    const animations = element.getAnimations?.() || [];
    if (!animations.length) return;
    let timer;
    try {
      await Promise.race([
        Promise.allSettled(animations.map(animation => animation.finished)),
        new Promise(resolve => { timer = setTimeout(resolve, limit); })
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  function finishOpening() {
    envelope.close();
    const section = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    const destination = section && !envelope.contains(section) ? section : document.querySelector("#names");
    destination.setAttribute("tabindex", "-1");
    destination.classList.add("envelope-destination");
    destination.focus({ preventScroll: true });
    if (section === destination) destination.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }

  async function openInvitation(withMusic = false) {
    if (openButton.getAttribute("aria-disabled") === "true") return;
    openButton.setAttribute("aria-disabled", "true");
    if (withMusic) music.preload = "auto";
    const animate = !reducedMotion.matches;
    if (animate) {
      envelope.classList.add("envelope-opening");
      await waitForAnimation(flap, 1650);
    }
    if (withMusic) {
      music.play().catch(() => {
        // The invitation remains available if the browser blocks audio.
      });
    }
    if (animate) {
      document.querySelector("main").classList.add("cover-reveal");
      envelope.classList.add("envelope-exiting");
      await waitForAnimation(envelope, 850);
    }
    finishOpening();
  }

  openButton.addEventListener("click", () => openInvitation(true));
  envelope.addEventListener("cancel", event => {
    event.preventDefault();
    openInvitation();
  });
  if (typeof envelope.showModal === "function") envelope.showModal();
}
