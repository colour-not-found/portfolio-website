/* Home: sets each project card's ambient glow from its thumbnail's dominant colour.
   NDA cards (.work--nda) stay intentionally grayed without a colour glow. */
(function () {
  "use strict";

  Array.from(document.querySelectorAll("[data-work]")).forEach(function (work) {
    if (work.classList.contains("work--nda")) return;

    var fallback = work.dataset.glow;
    if (fallback) work.style.setProperty("--glow", fallback);

    var thumb = work.querySelector(".work__thumb");
    if (thumb && window.CF && window.CF.dominantColour) {
      window.CF.dominantColour(thumb).then(function (hex) {
        if (hex) work.style.setProperty("--glow", hex);
      });
    }
  });
})();
