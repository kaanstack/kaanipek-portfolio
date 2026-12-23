(() => {
  "use strict";

  const output = document.getElementById("newYearCountdown");
  if (!output) return;

  const target = new Date(2027, 0, 1, 0, 0, 0, 0);
  const isEnglish = () => document.documentElement.lang.toLowerCase().startsWith("en");
  const render = () => {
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
  window.setInterval(render, 1000);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
