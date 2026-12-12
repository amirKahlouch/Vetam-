/* VETAM : message de bienvenue pour les visiteurs proches d'El Eulma */
(function () {
  var CENTER = { lat: 36.147, lon: 5.687 };
  var RADIUS_KM = 15;
  var PHONE = '+213 44 765 858';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('VETAM Bazer Sakhra El Eulma');

  function km(a, b, c, d) {
    var R = 6371, r = Math.PI / 180;
    var dLat = (c - a) * r, dLon = (d - b) * r;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }

  function near(lat, lon) {
    return typeof lat === 'number' && typeof lon === 'number' &&
      km(lat, lon, CENTER.lat, CENTER.lon) <= RADIUS_KM;
  }

  function seenToday() {
    try {
      return localStorage.getItem('vetam_geo') === new Date().toDateString();
    } catch (e) {
      return false;
    }
  }

  function markSeen() {
    try {
      localStorage.setItem('vetam_geo', new Date().toDateString());
    } catch (e) {}
  }

  var css = document.createElement('style');
  css.textContent =
    '.vg{position:fixed;left:16px;right:16px;bottom:100px;max-width:430px;margin:0 auto;background:#fff;border-radius:18px;' +
    'box-shadow:0 14px 40px rgba(2,6,23,.28);padding:18px 18px 16px;z-index:10000;border-top:5px solid #0284c7;' +
    'transform:translateY(40px);opacity:0;transition:.4s}.vg.on{transform:none;opacity:1}' +
    '.vg h4{margin:0 0 4px;color:#0f172a;font-size:1.05rem}.vg p{margin:0 0 12px;color:#475569;font-size:.93rem;line-height:1.5}' +
    '.vg .ar{direction:rtl;font-weight:700;color:#0284c7;margin-bottom:12px}' +
    '.vg a,.vg button{display:inline-block;border:0;border-radius:30px;padding:10px 16px;font-weight:700;font-size:.85rem;' +
    'text-decoration:none;cursor:pointer;margin-right:8px;font-family:inherit}' +
    '.vg .p{background:#0284c7;color:#fff}.vg .s{background:#e2e8f0;color:#0f172a}' +
    '.vg .x{position:absolute;top:8px;right:10px;background:none;color:#64748b;font-size:1.2rem;padding:4px 8px;margin:0}' +
    '.vgchip{position:fixed;left:16px;bottom:100px;background:#0f172a;color:#fff;border:0;border-radius:30px;padding:10px 16px;' +
    'font-size:.8rem;z-index:9998;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.25);font-family:inherit}' +
    '@media(min-width:700px){.vg{left:auto;right:24px;bottom:110px;margin:0}.vgchip{bottom:24px}}';
  document.head.appendChild(css);

  function banner() {
    if (document.querySelector('.vg') || seenToday()) return;
    var d = document.createElement('div');
    d.className = 'vg';
    d.setAttribute('role', 'dialog');
    d.innerHTML =
      '<button class="x" aria-label="Fermer">&times;</button>' +
      '<h4>📍 Vous êtes tout près de VETAM !</h4>' +
      '<p class="ar">مرحبا بك! أنت قريب منا في العلمة</p>' +
      '<p>Bienvenue à El Eulma. Passez nous voir : notre équipe se fera un plaisir de vous conseiller.</p>' +
      '<a class="p" target="_blank" rel="noopener" href="' + MAPS + '">Itinéraire</a>' +
      '<a class="s" href="tel:' + PHONE.replace(/\s/g, '') + '">Appeler</a>';
    document.body.appendChild(d);
    requestAnimationFrame(function () { d.classList.add('on'); });
    d.querySelector('.x').onclick = function () { d.remove(); };
    markSeen();
    var c = document.querySelector('.vgchip');
    if (c) c.remove();
  }

  function gps(silent) {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(function (p) {
      if (near(p.coords.latitude, p.coords.longitude)) {
        try { localStorage.removeItem('vetam_geo'); } catch (e) {}
        banner();
      } else {
        var c = document.querySelector('.vgchip');
        if (c) c.remove();
      }
    }, function () {}, {
      enableHighAccuracy: false,
      timeout: 8000,
      maximumAge: 600000
    });
  }

  function chip() {
    if (document.querySelector('.vgchip') || !navigator.geolocation) return;
    var b = document.createElement('button');
    b.className = 'vgchip';
    b.textContent = '📍 Vous êtes à El Eulma ? Activer';
    b.onclick = function () { gps(false); };
    document.body.appendChild(b);
  }

  function start() {
    fetch('/api/geo', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (g) {
        var byCity = g.city && /eul?ma|العلمة/i.test(g.city);
        if (byCity || near(g.lat, g.lon)) {
          banner();
          return;
        }
        precise();
      })
      .catch(precise);

    function precise() {
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: 'geolocation' })
          .then(function (s) {
            if (s.state === 'granted') gps(true);
            else if (s.state === 'prompt') chip();
          })
          .catch(chip);
      } else {
        chip();
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
