/* =====================================================================
   RÉGLAGES DE CONNEXION (Supabase)
   Supabase est le service gratuit qui fait passer les messages
   d'un téléphone à l'autre, en direct, pendant la partie.

   - SUPABASE_URL : l'adresse de votre projet Supabase (https://xxxx.supabase.co)
   - SUPABASE_KEY : la clé « anon » / « publishable » du projet.
     Cette clé est faite pour être publique (elle est visible par tous
     les joueurs), il n'y a donc aucun risque à la laisser ici.
     ⚠️ Ne mettez JAMAIS ici la clé « service_role » / « secret ».

   Si ces deux valeurs restent vides, le jeu fonctionne en « mode test » :
   il ne relie que des onglets ouverts sur le MÊME appareil (pratique pour essayer).
   ===================================================================== */
window.CONFIG = {
  SUPABASE_URL: 'https://qwwumdwcwjogxzvltfka.supabase.co',
  SUPABASE_KEY: 'sb_publishable_NEAOjo4nm7c3TeePJX_yCA_k47SSAwt'
};
