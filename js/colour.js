/* Dominant colour of an image.
   Quantises pixels into 4096 colour bins, weights saturated pixels higher (so a
   mostly-white or grey thumbnail with one strong colour still glows with that
   colour), ignores near-white/near-black/transparent pixels, and returns the
   average of the winning bin as a CSS hex string.
   NOTE: canvas pixel reads need the image to be same-origin (or CORS-enabled).
   Opening the site via file:// will fail -> callers fall back to data-glow. */
(function () {
  "use strict";

  function toHex(r, g, b) {
    return "#" + [r, g, b].map(function (v) {
      return Math.round(v).toString(16).padStart(2, "0");
    }).join("");
  }

  function analyse(data, strict) {
    var bins = new Map();
    for (var i = 0; i < data.length; i += 4) {
      var r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      if (a < 128) continue;
      var max = Math.max(r, g, b), min = Math.min(r, g, b);
      if (strict && (min > 235 || max < 24)) continue;
      var sat = max === 0 ? 0 : (max - min) / max;
      var key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      var w = 1 + 3 * sat;
      var e = bins.get(key);
      if (!e) { e = { w: 0, r: 0, g: 0, b: 0 }; bins.set(key, e); }
      e.w += w; e.r += r * w; e.g += g * w; e.b += b * w;
    }
    var best = null;
    bins.forEach(function (e) { if (!best || e.w > best.w) best = e; });
    return best ? toHex(best.r / best.w, best.g / best.w, best.b / best.w) : null;
  }

  var SIZE = 48;

  function pixelsOf(img) {
    var canvas = document.createElement("canvas");
    canvas.width = SIZE; canvas.height = SIZE;
    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    function viaCanvas() {
      ctx.drawImage(img, 0, 0, SIZE, SIZE);
      return ctx.getImageData(0, 0, SIZE, SIZE).data;
    }
    // Decode + downscale off the main thread where supported
    if (window.createImageBitmap) {
      return createImageBitmap(img, { resizeWidth: SIZE, resizeHeight: SIZE, resizeQuality: "low" })
        .then(function (bmp) {
          ctx.drawImage(bmp, 0, 0);
          if (bmp.close) bmp.close();
          return ctx.getImageData(0, 0, SIZE, SIZE).data;
        })
        .catch(viaCanvas);
    }
    return Promise.resolve().then(viaCanvas);
  }

  function ready(img) {
    return new Promise(function (resolve, reject) {
      if (img.complete && img.naturalWidth) resolve();
      else {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", reject, { once: true });
      }
    });
  }

  // One image at a time, each in an idle slot, so extraction never competes
  // with first paint or scrolling. Callers already show a fallback colour.
  var chain = Promise.resolve();
  function idle() {
    return new Promise(function (r) {
      if ("requestIdleCallback" in window) requestIdleCallback(r, { timeout: 1500 });
      else setTimeout(r, 50);
    });
  }

  function fromImage(img) {
    var job = chain.then(function () {
      return ready(img).then(idle).then(function () { return pixelsOf(img); }).then(function (data) {
        return analyse(data, true) || analyse(data, false);
      });
    }).catch(function () { return null; }); // tainted canvas (file://) or decode error
    chain = job;
    return job;
  }

  window.CF = window.CF || {};
  window.CF.dominantColour = fromImage;
})();
