// Reads the GPX file named in #map[data-gpx] and draws it on a map.
(function () {
  var el = document.getElementById('map');
  function km(a, b) {
    var R = 6371, r = Math.PI / 180;
    var dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    var h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  fetch(el.dataset.gpx).then(function (r) { return r.text(); }).then(function (txt) {
    var doc = new DOMParser().parseFromString(txt, 'application/xml');
    var pts = [], eles = [];
    doc.querySelectorAll('trkpt').forEach(function (p) {
      pts.push([parseFloat(p.getAttribute('lat')), parseFloat(p.getAttribute('lon'))]);
      var e = p.querySelector('ele'); eles.push(e ? parseFloat(e.textContent) : null);
    });
    if (!pts.length) { el.textContent = 'No track found in GPX file.'; return; }
    var dist = 0, gain = 0, last = null;
    for (var i = 1; i < pts.length; i++) dist += km(pts[i - 1], pts[i]);
    eles.forEach(function (e) {
      if (e == null) return;
      if (last != null && e - last > 0) gain += e - last; // noisy data may overstate ascent
      last = e;
    });
    var s = '<span><b>' + dist.toFixed(1) + ' km</b> distance</span>';
    if (eles.some(function (e) { return e != null; })) s += '<span><b>' + Math.round(gain) + ' m</b> ascent</span>';
    document.getElementById('stats').innerHTML = s;

    var map = L.map(el, { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    var line = L.polyline(pts, { color: '#d9480f', weight: 4 }).addTo(map);
    L.circleMarker(pts[0], { radius: 6, color: '#fff', fillColor: '#2b8a3e', fillOpacity: 1 }).addTo(map);
    L.circleMarker(pts[pts.length - 1], { radius: 6, color: '#fff', fillColor: '#c92a2a', fillOpacity: 1 }).addTo(map);
    map.fitBounds(line.getBounds(), { padding: [20, 20] });
  }).catch(function () { el.textContent = 'Could not load the route.'; });
})();
