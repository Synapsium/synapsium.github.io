// Synapsium — menu mobile et formulaire de contact
(function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // En-tête : ombre légère dès qu'on fait défiler
  var top = document.querySelector('.top');
  function onScroll() { if (top) top.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Apparition progressive des blocs au défilement, en cascade dans chaque groupe
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var groups = ['.head', '.grid2 > *', '.grid3 > *', '.domains > .domain', '.steps > li', '.logos > .logo', '.checks > li', '.closing', '.doors > *'];
  var items = [];
  groups.forEach(function (sel) {
    var parents = new Map();
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('.hero')) return;
      var p = el.parentNode, i = parents.get(p) || 0;
      parents.set(p, i + 1);
      el.style.setProperty('--rd', Math.min(i, 6) * 90 + 'ms');
      el.classList.add('reveal');
      items.push(el);
    });
  });
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  // Adresse du service d'envoi (Formspree, Brevo…). Vide : le formulaire ouvre la messagerie.
  var ENDPOINT = form.getAttribute('data-endpoint') || '';

  function show(kind, text) {
    status.className = 'status ' + kind;
    status.textContent = text;
    status.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var data = new FormData(form);
    if (data.get('site_web')) return; // piège à robots
    if (!ENDPOINT) {
      var body = 'Nom : ' + data.get('nom') + '\nEntreprise : ' + (data.get('entreprise') || '') +
        '\nTéléphone : ' + (data.get('telephone') || '') + '\nSujet : ' + data.get('sujet') +
        '\n\n' + data.get('message');
      window.location.href = 'mailto:contact@synapsium.com?subject=' +
        encodeURIComponent('Contact site : ' + data.get('sujet')) + '&body=' + encodeURIComponent(body);
      return;
    }
    var submit = form.querySelector('button[type=submit]');
    submit.disabled = true;
    submit.textContent = 'Envoi en cours…';
    fetch(ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error();
        form.reset();
        show('ok', 'Message envoyé. Je vous réponds sous 48 heures ouvrées.');
      })
      .catch(function () {
        show('err', "Le message n'est pas parti. Réessayez, ou écrivez directement à contact@synapsium.com.");
      })
      .finally(function () {
        submit.disabled = false;
        submit.textContent = 'Envoyer le message';
      });
  });
})();
