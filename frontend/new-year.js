(() => {
  "use strict";

  // Hide the seasonal 2027 showcase after 00:00 Türkiye time on 7 January 2027.
  // 2027-01-07 00:00 at UTC+03:00 equals 2027-01-06 21:00 UTC.
  const seasonalShowcase = document.getElementById("new-year-showcase");
  const showcaseExpiry = Date.parse("2027-01-06T21:00:00.000Z");
  const hideExpiredShowcase = () => {
    if (!seasonalShowcase || Date.now() < showcaseExpiry) return false;
    seasonalShowcase.style.display = "none";
    return true;
  };
  if (hideExpiredShowcase()) return;


  const output = document.getElementById("newYearCountdown");
  if (!output) return;

  const target = new Date(2027, 0, 1, 0, 0, 0, 0);
  const isEnglish = () => document.documentElement.lang.toLowerCase().startsWith("en");
  let countdownInterval;
  const render = () => {
    if (hideExpiredShowcase()) {
      if (countdownInterval) window.clearInterval(countdownInterval);
      return;
    }
    const remaining = target.getTime() - Date.now();
    if (remaining <= 0) {
      output.textContent = isEnglish() ? "Happy New Year!" : "Mutlu yıllar!";
      return;
    }

    const totalSeconds = Math.floor(remaining / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = value => String(value).padStart(2, "0");
    output.textContent = isEnglish()
      ? `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`
      : `${days}g ${pad(hours)}sa ${pad(minutes)}dk ${pad(seconds)}sn`;
  };

  render();
  countdownInterval = window.setInterval(render, 1000);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();


  // Interactive New Year surprise: accessible modal + 3-2-1 reveal.
  const trigger = document.getElementById("newYearSurpriseBtn");
  const experience = document.getElementById("newYearExperience");
  const closeExperience = document.getElementById("closeNewYearExperience");
  const count = document.getElementById("nyExperienceCount");
  const reveal = document.getElementById("nyExperienceReveal");
  let countdownTimers = [];
  let previousFocus = null;

  if (trigger && experience && closeExperience && count && reveal) {
    const clearCountdown = () => {
      countdownTimers.forEach(window.clearTimeout);
      countdownTimers = [];
    };

    const close = () => {
      clearCountdown();
      experience.setAttribute("aria-hidden", "true");
      experience.classList.remove("is-revealed");
      count.hidden = false;
      count.textContent = "3";
      reveal.hidden = true;
      document.body.classList.remove("ny-experience-open");
      if (previousFocus) previousFocus.focus();
    };

    const open = () => {
      previousFocus = document.activeElement;
      clearCountdown();
      reveal.hidden = true;
      count.hidden = false;
      count.textContent = "3";
      experience.classList.remove("is-revealed");
      experience.setAttribute("aria-hidden", "false");
      document.body.classList.add("ny-experience-open");
      closeExperience.focus();

      [2, 1].forEach((number, index) => {
        countdownTimers.push(window.setTimeout(() => {
          count.textContent = String(number);
          count.style.animation = "none";
          void count.offsetWidth;
          count.style.animation = "";
        }, (index + 1) * 850));
      });
      countdownTimers.push(window.setTimeout(() => {
        count.hidden = true;
        reveal.hidden = false;
        experience.classList.add("is-revealed");
      }, 2550));
    };

    trigger.addEventListener("click", open);
    closeExperience.addEventListener("click", close);
    experience.addEventListener("click", event => {
      if (event.target === experience) close();
    });
    document.addEventListener("keydown", event => {
      if (experience.getAttribute("aria-hidden") !== "false") return;
      if (event.key === "Escape") close();
      if (event.key === "Tab") {
        event.preventDefault();
        closeExperience.focus();
      }
    });
  }
