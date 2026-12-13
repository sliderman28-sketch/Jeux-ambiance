/* =====================================================================
   BASE COMMUNE DES THÈMES
   - « lignes » transforme un bloc de texte en liste (une ligne = un thème)
   - « THEMES » contiendra les thèmes de chaque langue (rempli par fr.js, en.js…)
   - « LETTRES » : les lettres du jeu et leur difficulté (éclairs)
   ===================================================================== */
const lignes = t => t.trim().split('\n').map(s => s.trim()).filter(Boolean);
const THEMES = {};

/* Les lettres et leurs éclairs (difficulté) :
   1 éclair = lettre facile, 2 = moyenne, 3 = difficile.
   « poids » = combien de fois la lettre revient dans la pioche. */
const LETTRES = [
  ...'ABCDLMPRST'.split('').map(l => ({ l, e: 1, poids: 4 })),
  ...'EFGHIJNOUV'.split('').map(l => ({ l, e: 2, poids: 3 })),
  ...'KQWXYZ'.split('').map(l => ({ l, e: 3, poids: 1 }))
];
