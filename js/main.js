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

  const UNITE = { portes: 140, volets: 95 }, MINIMUM = 290;
  const nombre = { portes: 0, volets: 0 };
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

  function estimer() {
    const s = +$('#surface').value;
    const etat = document.querySelector('[name=etat]:checked').value;
    const seul = document.querySelector('[name=etendue]:checked').value === 'mur';
    const e = ETATS[etat], plafond = $('#plafond').checked;
    // Pièce carrée, 2,50 m sous plafond. Pour toute la pièce, 15 % de portes et fenêtres en moins
    const cote = Math.sqrt(s) * 2.5;
    const murs = Math.round(seul ? cote : cote * 4 * 0.85);
    const plus = nombre.portes * UNITE.portes + nombre.volets * UNITE.volets;
    const total = (m, p) => Math.max(MINIMUM, murs * m + (plafond ? s * p : 0) + plus);
    const min = total(e.min, PLAFOND.min), max = total(e.max, PLAFOND.max);
    const montant = euros(min) === euros(max) ? `${euros(min)} €` : `${euros(min)} à ${euros(max)} €`;
    const quoi = seul ? `Un mur, pièce de ${s} m²` : `Pièce de ${s} m²`;
    $('#surface-lue').textContent = `${s} m²`;
    $('#surface-aide').textContent = s < 9 ? 'La taille d’un bureau ou d’une salle de bains.' : s < 17 ? 'La taille d’une chambre.' : s < 32 ? 'La taille d’un salon.' : 'La taille d’une grande pièce de vie.';
    $('#t-piece').textContent = `${quoi}, en ${teinte.nom}`;
    $('#t-montant').textContent = montant;
    const lignes = [`Environ ${murs} m² de ${seul ? 'mur' : 'murs'}`, e.texte, plafond ? `Plafond de ${s} m² compris` : 'Plafond non compris'];
    if (nombre.portes) lignes.push(`${pluriel(nombre.portes, 'porte')}, avec le cadre`);
    if (nombre.volets) lignes.push(`${pluriel(nombre.volets, 'volet')}, ${nombre.volets > 1 ? 'décapés et repeints' : 'décapé et repeint'}`);
    lignes.push('Peinture, protection et nettoyage compris');
    $('#t-detail').innerHTML = lignes.map((x) => `<li>${x}</li>`).join('');
    $('#d-piece').textContent = seul ? 'Un seul mur' : `${s} m²${plafond ? ' + plafond' : ''}`;
    $('#d-montant').textContent = montant;
    // Lecteur d'écran : une seule annonce, une fois le réglage terminé
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { $('#annonce').textContent = `Estimation : ${montant}`; }, 700);
    // Texte du devis : prêt, mais posé seulement si le visiteur s'est servi de l'estimation
    const etats = { bon: 'murs sains', reprise: 'murs à reprendre', papier: 'papier peint à décoller' };
    const extras = [plafond && 'plafond', nombre.portes && pluriel(nombre.portes, 'porte'), nombre.volets && pluriel(nombre.volets, 'volet')].filter(Boolean);
    const texte = `${quoi}, ${etats[etat]}${extras.length ? `, avec ${extras.join(', ')}` : ''}. Teinte envisagée : ${teinte.nom}. Estimation du site : ${montant}.`;
    if (utilise && (projet.value === '' || projet.value === auto)) projet.value = texte;
    auto = texte;
  }
  let utilise = false;
  const servir = () => { utilise = true; estimer(); };
  $('#calcul').addEventListener('input', servir);
  $('#vers-devis').addEventListener('click', servir);
  $('#calcul').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pas]');
    if (!b) return;
    const n = b.dataset.pour;
    nombre[n] = Math.min(20, Math.max(0, nombre[n] + +b.dataset.pas));
    $('#' + n).textContent = nombre[n];
    servir();
  });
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

  // --- Sur mobile, les tarifs et les questions arrivent repliés. Sur ordinateur, tout reste ouvert
  const large = matchMedia('(min-width: 960px)');
  const plier = () => document.querySelectorAll('.pli').forEach((d) => { d.open = large.matches; });
  plier();
  large.addEventListener('change', plier);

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
