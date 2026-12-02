/* =========================================================
   Wilmar Filliatre — scripts communs à toutes les pages
   ========================================================= */
(function () {
  // Année du pied de page
  var annee = document.getElementById('annee');
  if (annee) annee.textContent = new Date().getFullYear();

  // ---------- Menu mobile déroulant ----------
  var btnMenu = document.getElementById('btn-menu-mobile');
  var menuMobile = document.getElementById('menu-mobile');
  var labelMenu = document.getElementById('label-menu-mobile');
  var iconeOuvrir = document.getElementById('icone-menu-ouvrir');
  var iconeFermer = document.getElementById('icone-menu-fermer');
  if (btnMenu && menuMobile) {
    var basculerMenu = function (forcerFermer) {
      var estOuvert = !menuMobile.classList.contains('hidden');
      var doitOuvrir = forcerFermer ? false : !estOuvert;
      menuMobile.classList.toggle('hidden', !doitOuvrir);
      btnMenu.setAttribute('aria-expanded', String(doitOuvrir));
      labelMenu.textContent = doitOuvrir ? 'Fermer' : 'Menu';
      iconeOuvrir.classList.toggle('hidden', doitOuvrir);
      iconeFermer.classList.toggle('hidden', !doitOuvrir);
    };
    btnMenu.addEventListener('click', function () { basculerMenu(false); });
    document.querySelectorAll('.lien-mobile').forEach(function (lien) {
      lien.addEventListener('click', function () { basculerMenu(true); });
    });
  }

  // ---------- En-tête : ombre + barre de progression au défilement ----------
  var entete = document.querySelector('header');
  var barre = document.getElementById('progression');
  var majDefilement = function () {
    var y = window.scrollY;
    if (entete) entete.classList.toggle('defile', y > 30);
    if (barre) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      barre.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
  };
  window.addEventListener('scroll', majDefilement, { passive: true });
  majDefilement();

  // ---------- Apparitions au défilement ----------
  // Les enfants d'un bloc [data-cascade] apparaissent l'un après l'autre
  document.querySelectorAll('[data-cascade]').forEach(function (groupe) {
    Array.prototype.forEach.call(groupe.children, function (enfant, i) {
      enfant.classList.add('reveal');
      enfant.style.setProperty('--delai', (i * 90) + 'ms');
    });
  });
  var elements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observateur = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (entree) {
        if (entree.isIntersecting) {
          entree.target.classList.add('visible');
          observateur.unobserve(entree.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    elements.forEach(function (el) { observateur.observe(el); });
  } else {
    elements.forEach(function (el) { el.classList.add('visible'); });
  }

  // ---------- Détourage du fond noir du logo ----------
  var logos = document.querySelectorAll('.logo-detoure');
  if (logos.length) {
    var source = new Image();
    source.src = 'logo.png';
    source.onload = function () {
      try {
        var canvas = document.createElement('canvas');
        canvas.width = source.naturalWidth;
        canvas.height = source.naturalHeight;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(source, 0, 0);
        var imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        var data = imgData.data;
        for (var i = 0; i < data.length; i += 4) {
          var lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
          if (lum < 55) data[i + 3] = 0;
          else if (lum < 145) data[i + 3] = Math.round(((lum - 55) / 90) * 255);
        }
        ctx.putImageData(imgData, 0, 0);
        var png = canvas.toDataURL('image/png');
        logos.forEach(function (img) { img.src = png; });
      } catch (e) {}
    };
  }

  // ---------- Avis Google (depuis avis_google.json, aucun avis inventé) ----------
  var conteneurAvis = document.getElementById('piste-avis-google') || document.getElementById('grille-avis-google');
  if (conteneurAvis) {
    var echapper = function (t) {
      return String(t).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    };
    var carte = function (avis, enGrille) {
      var nom = echapper(avis.auteur || avis.author || avis.name || 'Client Google');
      var texte = echapper(avis.texte || avis.commentaire || avis.text || avis.review || '');
      var date = echapper(avis.date || 'Avis Google vérifié');
      var largeur = enGrille ? 'reveal' : 'w-[330px] sm:w-[390px] shrink-0';
      return '<article class="' + largeur + ' bg-pierre border hairline p-7 flex flex-col justify-between">' +
        '<div><div class="flex items-center justify-between mb-4">' +
        '<span class="text-or text-xs tracking-widest">&#9733;&#9733;&#9733;&#9733;&#9733;</span>' +
        '<span class="text-[10px] uppercase tracking-[0.2em] text-brume/60">' + date + '</span></div>' +
        '<p class="text-sm text-ivoire/90 font-light leading-relaxed">&laquo;&nbsp;' + texte + '&nbsp;&raquo;</p></div>' +
        '<p class="mt-5 pt-4 border-t hairline text-xs uppercase tracking-[0.18em] text-or">' + nom + '</p></article>';
    };
    fetch('avis_google.json')
      .then(function (res) { return res.ok ? res.json() : Promise.reject(); })
      .then(function (data) {
        var liste = Array.isArray(data) ? data : (data.avis || data.reviews || []);
        if (!liste.length) return;
        if (conteneurAvis.id === 'grille-avis-google') {
          conteneurAvis.innerHTML = liste.map(function (a) { return carte(a, true); }).join('');
          conteneurAvis.querySelectorAll('.reveal').forEach(function (el, i) {
            el.style.setProperty('--delai', (i % 3) * 90 + 'ms');
            setTimeout(function () { el.classList.add('visible'); }, 60);
          });
        } else {
          var cartes = liste.map(function (a) { return carte(a, false); }).join('');
          conteneurAvis.innerHTML = cartes + '<div class="contents" aria-hidden="true">' + cartes + '</div>';
        }
      })
      .catch(function () {});
  }

  // ---------- Envoi des formulaires (FormSubmit) ----------
  var activerEnvoi = function (formId, btnId, statutId, texteInitial) {
    var form = document.getElementById(formId);
    if (!form) return;
    var btn = document.getElementById(btnId);
    var statut = document.getElementById(statutId);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      btn.disabled = true;
      btn.textContent = 'Envoi en cours...';
      statut.classList.add('hidden');
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error();
          statut.textContent = 'Votre message a bien été transmis à Wilmar Filliatre. Vous serez recontacté dans les meilleurs délais.';
          statut.classList.remove('hidden');
          form.reset();
        })
        .catch(function () {
          statut.textContent = 'Une erreur technique est survenue. Vous pouvez joindre directement Wilmar Filliatre au 06 72 03 17 12.';
          statut.classList.remove('hidden');
        })
        .finally(function () {
          btn.disabled = false;
          btn.textContent = texteInitial;
        });
    });
  };
  activerEnvoi('form-estimation', 'btn-estimation', 'statut-estimation', 'Transmettre ma demande');
  activerEnvoi('form-apporteur', 'btn-apporteur', 'statut-apporteur', 'Enregistrer ma recommandation');
})();
