// Nuancier, estimation, formulaire. Aucune dépendance.
(function () {
  const $ = (s) => document.querySelector(s);

  // --- Nuancier : hex, couleur du texte posé dessus, conseil du peintre
  const TEINTES = [
    { nom: 'Bleu pastel', hex: '#3f6f94', sur: '#ffffff', conseil: 'le bleu de la plante qui a fait la richesse du Lauragais. Calme dans une chambre, froid dans une pièce au nord.' },
    { nom: 'Vert Agout', hex: '#4f7360', sur: '#ffffff', conseil: 'la rivière en juin. Très bien avec du bois clair et du blanc cassé.' },
    { nom: 'Brique d’Albi', hex: '#a4523c', sur: '#ffffff', conseil: 'une teinte forte. Je la conseille sur un seul mur, de préférence face à la fenêtre.' },
    { nom: 'Rose de Lautrec', hex: '#dfaaae', sur: '#1b2125', conseil: 'comme la peau de l’ail. Il réchauffe une pièce sombre sans la rétrécir.' },
    { nom: 'Ocre de blé', hex: '#e0ad4b', sur: '#1b2125', conseil: 'lumineux dans une entrée ou un couloir sans fenêtre. Prévoyez parfois une troisième couche.' },
    { nom: 'Gris Sidobre', hex: '#b9bfbd', sur: '#1b2125', conseil: 'le granit du Sidobre. Il tire sur le bleu le soir : essayez-le sous votre lampe.' },
    { nom: 'Blanc de chaux', hex: '#f7f2e6', sur: '#1b2125', conseil: 'un blanc un peu chaud. Il pardonne les murs anciens, là où un blanc pur montre tout.' }
  ];
  const racine = document.documentElement.style;
  const dessous = $('#dessous'), dessus = $('#dessus');
  let teinte = TEINTES[0];

  $('#pots').innerHTML = TEINTES.map((t, i) =>
    `<label style="--p:${t.hex}" title="${t.nom}"><input type="radio" name="teinte" value="${i}" aria-label="${t.nom}"${i ? '' : ' checked'}><span></span></label>`).join('');

  function afficher() {
    $('#nom-teinte').textContent = teinte.nom;
    $('#p-teinte').textContent = teinte.nom;
    $('#conseil').innerHTML = `<strong>${teinte.nom}</strong> : ${teinte.conseil}`;
  }
  function peindre(t) {
    dessous.style.background = teinte.hex;   // l'ancienne couleur reste dessous
    teinte = t;
    dessus.style.background = t.hex;
    dessus.classList.remove('roule');
    void dessus.offsetWidth;                 // relance l'animation
    dessus.classList.add('roule');
    racine.setProperty('--teinte', t.hex);
    racine.setProperty('--sur', t.sur);
    // Sous un lien, une teinte claire ne se verrait pas sur le blanc
    racine.setProperty('--trait-lien', t.sur === '#ffffff' ? t.hex : '#1b2125');
    afficher();
    estimer();
  }
  $('#pots').addEventListener('change', (e) => peindre(TEINTES[+e.target.value]));

  // --- Estimation : mêmes prix que le tableau
  const ETATS = {
    bon: { min: 26, max: 31, texte: 'Sous-couche et deux couches' },
    reprise: { min: 38, max: 46, texte: 'Rebouchage, enduit, ponçage, sous-couche et deux couches' },
    papier: { min: 43, max: 52, texte: 'Papier peint décollé, enduit, sous-couche et deux couches' }
  };
  const PLAFOND = { min: 28, max: 34 };
  let minuteur;
  const euros = (n) => (Math.round(n / 10) * 10).toLocaleString('fr-FR');
  const projet = $('#projet');
  let auto = '';

  function estimer() {
    const s = +$('#surface').value;
    const etat = document.querySelector('[name=etat]:checked').value;
    const e = ETATS[etat], plafond = $('#plafond').checked;
    // Pièce carrée, 2,50 m sous plafond, 15 % de portes et fenêtres
    const murs = Math.round(4 * Math.sqrt(s) * 2.5 * 0.85);
    const min = murs * e.min + (plafond ? s * PLAFOND.min : 0);
    const max = murs * e.max + (plafond ? s * PLAFOND.max : 0);
    $('#surface-lue').textContent = `${s} m²`;
    $('#surface-aide').textContent = s < 9 ? 'La taille d’un bureau ou d’une salle de bains.' : s < 17 ? 'La taille d’une chambre.' : s < 32 ? 'La taille d’un salon.' : 'La taille d’une grande pièce de vie.';
    $('#t-piece').textContent = `Pièce de ${s} m² en ${teinte.nom}`;
    $('#t-montant').textContent = `${euros(min)} à ${euros(max)} €`;
    $('#t-detail').innerHTML = [`Environ ${murs} m² de murs`, e.texte, plafond ? `Plafond de ${s} m² compris` : 'Plafond non compris', 'Peinture, protection et nettoyage compris']
      .map((x) => `<li>${x}</li>`).join('');
    $('#d-piece').textContent = `${s} m²${plafond ? ' + plafond' : ''}`;
    $('#d-montant').textContent = $('#t-montant').textContent;
    // Lecteur d'écran : une seule annonce, une fois le réglage terminé
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { $('#annonce').textContent = `Estimation : ${$('#t-montant').textContent}`; }, 700);
    // Le projet se remplit tout seul tant que le visiteur n'a rien écrit
    const etats = { bon: 'murs sains', reprise: 'murs à reprendre', papier: 'papier peint à décoller' };
    const texte = `Pièce de ${s} m², ${etats[etat]}, ${plafond ? 'avec' : 'sans'} le plafond. Teinte envisagée : ${teinte.nom}.`;
    if (projet.value === '' || projet.value === auto) projet.value = texte;
    auto = texte;
  }
  $('#calcul').addEventListener('input', estimer);
  $('#calcul').addEventListener('submit', (e) => e.preventDefault());

  // --- Formulaire
  const form = $('#form-devis'), retour = $('#retour');
  const MESSAGES = { nom: 'Indiquez votre nom.', telephone: 'Indiquez un numéro à 10 chiffres, par exemple 06 12 34 56 78.', commune: 'Indiquez votre commune.', projet: 'Décrivez votre projet en quelques mots.' };
  const valide = (c) => c.id === 'telephone' ? /^(\+33|0)[1-9]\d{8}$/.test(c.value.replace(/\(0\)|[\s.\-]/g, '')) : c.value.trim() !== '';
  function controler(c) {
    const ok = valide(c), err = $('#e-' + c.id);
    err.textContent = ok ? '' : MESSAGES[c.id];
    if (ok) { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); }
    else { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', err.id); }
    return ok;
  }
  const montrer = () => retour.scrollIntoView({ block: 'center' });
  const champs = Object.keys(MESSAGES).map((id) => $('#' + id));
  champs.forEach((c) => c.addEventListener('input', () => { if (c.getAttribute('aria-invalid')) controler(c); }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    retour.textContent = '';
    const faux = champs.filter((c) => !controler(c));
    if (faux.length) { faux[0].focus(); return; }
    if (form.action.includes('VOTRE_ID')) {
      retour.textContent = 'Démonstration : rien n’a été envoyé. Sur le vrai site, votre demande arriverait directement chez l’entreprise.';
      montrer();
      return;
    }
    const bouton = form.querySelector('button');
    bouton.disabled = true;
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      retour.textContent = 'Demande bien reçue. Je vous rappelle sous deux jours ouvrés.';
    } catch (_) {
      retour.textContent = 'L’envoi n’a pas marché. Appelez-moi au 06 39 98 14 27.';
    } finally { bouton.disabled = false; montrer(); }
  });

  // --- Menu mobile : se referme après un choix ou avec Échap
  const menu = $('#menu');
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });

  // --- Barre mobile : elle s'efface devant le formulaire
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([x]) => $('#barre').classList.toggle('cachee', x.isIntersecting)).observe($('#devis'));
  }

  afficher();
  estimer();
})();
