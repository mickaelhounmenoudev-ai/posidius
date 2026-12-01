/* ==========================================================================
   Posidius Production — script principal
   Aucune dépendance. Chaque bloc est indépendant : si l'un échoue, le reste
   du site continue de fonctionner.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Configuration
     À CONFIRMER avec le client avant la mise en ligne.
     ------------------------------------------------------------------ */
  // Numéro WhatsApp au format international, sans « + » ni espaces.
  var WHATSAPP_NUMBER = '22963929828';
  var DEFAULT_MESSAGE = 'Bonjour Posidius Production, je souhaite demander un devis.';

  // Pages « Posidius Production » sur les réseaux sociaux.
  var SOCIAL = {
    facebook: 'https://www.facebook.com/PosidiusProductionOfficiel',
    instagram: 'https://www.instagram.com/posidiusproduction/'
  };

  function whatsappUrl(text) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  /* ------------------------------------------------------------------
     1. Liens WhatsApp : message d'accroche adapté à la prestation
     ------------------------------------------------------------------ */
  function setupWhatsappLinks() {
    each(document.querySelectorAll('[data-wa]'), function (link) {
      var service = link.getAttribute('data-service');
      var intent = link.getAttribute('data-intent');
      var text = DEFAULT_MESSAGE;

      if (service && intent === 'info') {
        text = 'Bonjour Posidius Production, je souhaite des informations sur ' + service + '.';
      } else if (service) {
        text = 'Bonjour Posidius Production, je souhaite un devis pour ' + service + '.';
      }
      link.href = whatsappUrl(text);
    });
  }

  /* ------------------------------------------------------------------
     2. Réseaux sociaux
     ------------------------------------------------------------------ */
  function setupSocial() {
    each(document.querySelectorAll('[data-social]'), function (link) {
      var url = SOCIAL[link.getAttribute('data-social')];
      if (url) {
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
      } else {
        link.addEventListener('click', function (event) { event.preventDefault(); });
      }
    });
  }

  /* ------------------------------------------------------------------
     3. En-tête : ombre légère après le défilement
     ------------------------------------------------------------------ */
  function setupHeader() {
    var header = document.querySelector('.site-header');
    if (!header) return;

    function update() {
      var topbar = document.querySelector('.topbar');
      var offset = topbar ? topbar.offsetHeight : 0;
      header.classList.toggle('is-scrolled', window.scrollY > offset);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ------------------------------------------------------------------
     4. Menu mobile
     ------------------------------------------------------------------ */
  function setupMenu() {
    var button = document.querySelector('.menu-btn');
    var nav = document.getElementById('menu');
    if (!button || !nav) return;

    function setOpen(open) {
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      nav.classList.toggle('is-open', open);
    }

    button.addEventListener('click', function () {
      setOpen(button.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        button.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1020) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------
     5. Apparition douce au défilement
     ------------------------------------------------------------------ */
  function setupReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      each(items, function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    each(items, function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------
     6. Chiffres clés : compteur au moment où ils apparaissent
     ------------------------------------------------------------------ */
  function setupCounters() {
    var counters = document.querySelectorAll('[data-count]');
    if (!counters.length || reduceMotion || !('IntersectionObserver' in window)) return;

    function run(el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      if (isNaN(target)) return;
      var duration = 900;
      var start = null;

      function frame(now) {
        if (start === null) start = now;
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(frame);
      }
      el.textContent = '0';
      requestAnimationFrame(frame);
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          run(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    each(counters, function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------
     7. Réalisations : filtre par catégorie
     ------------------------------------------------------------------ */
  function setupFilters() {
    var buttons = document.querySelectorAll('.filter');
    var works = document.querySelectorAll('.work');
    if (!buttons.length || !works.length) return;

    each(buttons, function (button) {
      button.addEventListener('click', function () {
        var value = button.getAttribute('data-filter');

        each(buttons, function (b) { b.setAttribute('aria-pressed', String(b === button)); });
        each(works, function (work) {
          work.hidden = !(value === 'all' || work.getAttribute('data-cat') === value);
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     8. Formulaire : validation puis ouverture de WhatsApp
     ------------------------------------------------------------------ */
  function setupForm() {
    var form = document.getElementById('form-devis');
    if (!form) return;

    var nom = form.elements.nom;
    var service = form.elements.service;

    // Présélection du service via l'adresse : contact.html?service=photographie
    try {
      var wanted = new URLSearchParams(window.location.search).get('service');
      if (wanted) {
        for (var i = 0; i < service.options.length; i++) {
          if (service.options[i].value === wanted) { service.selectedIndex = i; break; }
        }
      }
    } catch (err) { /* sans conséquence */ }

    function setError(input, hasError) {
      input.closest('.field').classList.toggle('has-error', hasError);
      input.setAttribute('aria-invalid', String(hasError));
    }

    [nom, service].forEach(function (input) {
      input.addEventListener(input.tagName === 'SELECT' ? 'change' : 'input', function () {
        if (input.value.trim()) setError(input, false);
      });
    });

    function formatDate(value) {
      var parts = value.split('-');
      return parts.length === 3 ? parts[2] + '/' + parts[1] + '/' + parts[0] : value;
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var nameOk = nom.value.trim() !== '';
      var serviceOk = service.value !== '';
      setError(nom, !nameOk);
      setError(service, !serviceOk);

      if (!nameOk || !serviceOk) {
        (nameOk ? service : nom).focus();
        return;
      }

      var serviceLabel = service.options[service.selectedIndex].text;
      var lines = ['Bonjour Posidius Production,', 'Je souhaite demander un devis.', ''];
      lines.push('Nom : ' + nom.value.trim());
      lines.push('Service souhaité : ' + serviceLabel);
      if (form.elements.date.value) lines.push('Date envisagée : ' + formatDate(form.elements.date.value));
      if (form.elements.lieu.value.trim()) lines.push('Lieu : ' + form.elements.lieu.value.trim());
      if (form.elements.message.value.trim()) {
        lines.push('');
        lines.push(form.elements.message.value.trim());
      }

      var url = whatsappUrl(lines.join('\n'));
      var opened = window.open(url, '_blank');
      if (opened) {
        opened.opener = null; // équivalent de « noopener », sans perdre la valeur de retour
      } else {
        window.location.href = url; // nouvel onglet bloqué : on ouvre WhatsApp ici
      }
    });
  }

  /* ------------------------------------------------------------------
     9. Bouton flottant (mobile) : visible une fois le haut de page dépassé
     ------------------------------------------------------------------ */
  function setupFloatingCta() {
    var cta = document.getElementById('cta-float');
    var top = document.querySelector('.hero, .page-hero');
    if (!cta || !top || !('IntersectionObserver' in window)) return;

    var topVisible = true;
    var ctaBandVisible = false;

    function update() {
      var show = !topVisible && !ctaBandVisible;
      cta.classList.toggle('is-visible', show);
      cta.setAttribute('aria-hidden', String(!show));
      cta.tabIndex = show ? 0 : -1;
    }

    new IntersectionObserver(function (entries) {
      topVisible = entries[0].isIntersecting;
      update();
    }).observe(top);

    // Le bandeau d'appel à l'action contient déjà un bouton : on masque le flottant à ce moment-là.
    var band = document.querySelector('.cta');
    if (band) {
      new IntersectionObserver(function (entries) {
        ctaBandVisible = entries[0].isIntersecting;
        update();
      }, { threshold: 0.2 }).observe(band);
    }
  }

  /* ------------------------------------------------------------------
     10. Année du pied de page
     ------------------------------------------------------------------ */
  function setupYear() {
    var el = document.getElementById('annee');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------
     11. Images : tant qu'une photo n'est pas déposée dans assets/img,
         on masque l'image cassée et l'emplacement gris reste visible.
     ------------------------------------------------------------------ */
  function setupImages() {
    document.querySelectorAll('.ph > img').forEach(function (img) {
      function missing() { img.classList.add('is-missing'); }
      if (img.complete && img.naturalWidth === 0) missing();
      else img.addEventListener('error', missing);
    });
  }

  /* ------------------------------------------------------------------
     Démarrage
     ------------------------------------------------------------------ */
  [setupWhatsappLinks, setupSocial, setupHeader, setupMenu, setupReveal, setupCounters,
   setupFilters, setupForm, setupFloatingCta, setupYear, setupImages].forEach(function (fn) {
    try { fn(); } catch (err) { if (window.console) console.error(fn.name, err); }
  });
})();
