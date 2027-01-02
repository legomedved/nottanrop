// Geometry of the lantern's beam. Pure: no DOM. Tested by tools/lys-geo-test.js
(function (rot, lag) {
  if (typeof module === "object" && module.exports) module.exports = lag();
  else rot.NanLysGeo = lag();
})(typeof window === "undefined" ? this : window, function () {
  // from the lamp to a box: angle, distance, and the ellipse of light the beam ends in
  function maal(origo, boks) {
    var cx = boks.x + boks.w / 2, cy = boks.y + boks.h / 2;
    return {
      vinkel: Math.atan2(cy - origo.y, cx - origo.x), lengde: Math.hypot(cx - origo.x, cy - origo.y),
      cx: cx, cy: cy, rx: boks.w / 2 + 24, ry: boks.h / 2 + 18
    };
  }
  // the same direction as til, at most half a turn away from fra
  function kortesteVei(fra, til) {
    return til - Math.round((til - fra) / (2 * Math.PI)) * 2 * Math.PI;
  }
  function mykt(a, b, t) { // smoothstep; a may be larger than b
    t = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  // how far the product's colour has taken over, t = share of the way to the item
  function blanding(t) { return mykt(.72, .98, t); }
  return { maal: maal, kortesteVei: kortesteVei, mykt: mykt, blanding: blanding, HVILE: Math.PI + 0.35 };
});
