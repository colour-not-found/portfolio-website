/* Photo dump lightbox: native <dialog>, keyboard (← → Esc), swipe, backdrop click.
   Without JS the thumbnails are plain links to the full-size image. */
(function () {
  "use strict";

  var dlg = document.querySelector("[data-lightbox]");
  var links = Array.from(document.querySelectorAll(".photo"));
  if (!dlg || !links.length || typeof dlg.showModal !== "function") return;

  var img = dlg.querySelector("[data-lb-img]");
  var count = dlg.querySelector("[data-lb-count]");
  var index = 0;

  function show(i) {
    index = (i + links.length) % links.length;
    var a = links[index];
    var thumb = a.querySelector("img");
    img.src = a.getAttribute("href");
    img.alt = thumb ? thumb.alt : "";
    count.textContent = (index + 1) + " / " + links.length;
    // warm the neighbours so next/prev feels instant
    [index + 1, index - 1].forEach(function (n) {
      var l = links[(n + links.length) % links.length];
      new Image().src = l.getAttribute("href");
    });
  }

  function open(i) {
    show(i);
    if (!dlg.open) {
      document.documentElement.classList.add("has-dialog-open");
      dlg.showModal();
    }
  }

  links.forEach(function (a, i) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; // let "open in new tab" work
      e.preventDefault();
      open(i);
    });
  });

  dlg.querySelector("[data-lb-close]").addEventListener("click", function () { dlg.close(); });
  dlg.querySelector("[data-lb-prev]").addEventListener("click", function () { show(index - 1); });
  dlg.querySelector("[data-lb-next]").addEventListener("click", function () { show(index + 1); });

  // click on the dark area closes
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
  });

  // swipe
  var x0 = null;
  dlg.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  dlg.addEventListener("close", function () {
    document.documentElement.classList.remove("has-dialog-open");
    img.removeAttribute("src");
  });
})();
