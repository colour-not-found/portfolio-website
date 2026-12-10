/* Playground: glow from each thumbnail's dominant colour.
   Cards are plain links — they open the project in the same tab. */
(function () {
  "use strict";

  Array.from(document.querySelectorAll("[data-play]")).forEach(function (play) {
    var thumb = play.querySelector(".play__thumb");

    if (play.dataset.glow) play.style.setProperty("--glow", play.dataset.glow);
    if (thumb && window.CF && window.CF.dominantColour) {
      window.CF.dominantColour(thumb).then(function (hex) {
        if (hex) play.style.setProperty("--glow", hex);
      });
    }

    // Placeholder links (href="#") shouldn't jump to the top of the page
    play.querySelectorAll('a[href="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); });
    });
  });
})();
