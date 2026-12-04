const scheduleRoute = document.querySelector(".schedule-route");
const routeMask = scheduleRoute.querySelector(".route-mask-window");
const routeHeart = scheduleRoute.querySelector(".route-heart");
const scheduleSteps = [...scheduleRoute.querySelectorAll("li")];
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");

let routeAnimationFrame;
let routeFinished = false;
let lastRouteProgress;
let stepObserver;

function updateRoute() {
  routeAnimationFrame = undefined;
  const bounds = scheduleRoute.getBoundingClientRect();
  const visibleHeight = window.innerHeight * 0.79 - bounds.top;
  const progress = Math.min(1, Math.max(0, visibleHeight / (bounds.height * 0.95)));
  if (progress === lastRouteProgress) return;
  lastRouteProgress = progress;
  routeMask.style.setProperty("--route-progress", progress);

  if (progress === 1 && !routeFinished) {
    routeFinished = true;
    routeHeart.classList.add("route-heart-visible");
  } else if (progress < 0.96 && routeFinished) {
    routeFinished = false;
    routeHeart.classList.remove("route-heart-visible");
  }
}

function requestRouteUpdate() {
  routeAnimationFrame ??= requestAnimationFrame(updateRoute);
}

function configureScheduleMotion() {
  const animated = !motionPreference.matches && "IntersectionObserver" in window;
  scheduleRoute.classList.toggle("route-animated", animated);
  if (!animated) {
    window.removeEventListener("scroll", requestRouteUpdate);
    window.removeEventListener("resize", requestRouteUpdate);
    stepObserver?.disconnect();
    return;
  }

  stepObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("step-visible");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -14% 0px", threshold: 0.12 });
  for (const step of scheduleSteps) {
    if (!step.classList.contains("step-visible")) stepObserver.observe(step);
  }

  updateRoute();
  window.addEventListener("scroll", requestRouteUpdate, { passive: true });
  window.addEventListener("resize", requestRouteUpdate);
}

motionPreference.addEventListener("change", configureScheduleMotion);
configureScheduleMotion();

if ("IntersectionObserver" in window && !motionPreference.matches) {
  const ribbon = document.querySelector(".invite-track");
  new IntersectionObserver(([entry]) => {
    ribbon.classList.toggle("is-offscreen", !entry.isIntersecting);
  }).observe(ribbon.parentElement);

  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-revealed");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -24px 0px" });

  document.querySelector("main").classList.add("scroll-reveal");
  for (const section of document.querySelectorAll("[data-reveal]")) {
    revealObserver.observe(section);
  }
}
