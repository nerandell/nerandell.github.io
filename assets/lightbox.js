(function () {
  var links = [].slice.call(document.querySelectorAll('.photos a'));
  if (!links.length) return;

  var i = 0;
  var box = document.createElement('div');
  box.className = 'lb';
  box.hidden = true;
  box.innerHTML =
    '<button class="lb-close" aria-label="Close">×</button>' +
    '<button class="lb-prev" aria-label="Previous photo">‹</button>' +
    '<img alt="">' +
    '<button class="lb-next" aria-label="Next photo">›</button>' +
    '<div class="lb-count"></div>';
  document.body.appendChild(box);

  var img = box.querySelector('img');
  var count = box.querySelector('.lb-count');
  if (links.length < 2) box.classList.add('lb-single');

  function show(n) {
    i = (n + links.length) % links.length;
    img.src = links[i].href;
    img.alt = links[i].querySelector('img').alt;
    count.textContent = (i + 1) + ' / ' + links.length;
    new Image().src = links[(i + 1) % links.length].href; // preload next
  }
  function open(n) { box.hidden = false; document.body.style.overflow = 'hidden'; show(n); }
  function close() { box.hidden = true; document.body.style.overflow = ''; img.removeAttribute('src'); }

  links.forEach(function (a, n) {
    a.addEventListener('click', function (e) { e.preventDefault(); open(n); });
  });
  box.querySelector('.lb-prev').addEventListener('click', function () { show(i - 1); });
  box.querySelector('.lb-next').addEventListener('click', function () { show(i + 1); });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });

  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(i - 1);
    else if (e.key === 'ArrowRight') show(i + 1);
  });

  var startX = null;
  box.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(dx > 0 ? i - 1 : i + 1);
    startX = null;
  });
})();