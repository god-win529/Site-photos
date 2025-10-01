# Site de vente de photos — PayPal + AdSense (prototype)

Avant déploiement, remplace :
- `YOUR_PAYPAL_CLIENT_ID` dans `src/App.jsx` par ta PayPal Client ID (sandbox ou live).
- `ca-pub-XXXXXXXXXXXXXXXX` dans `src/App.jsx` par ton ID Google AdSense.

Notes :
- Le paiement PayPal est géré côté client ici (prototype). Pour la sécurité, implémente un serveur/webhook PayPal pour vérifier les paiements avant la livraison des fichiers.
- Pour AdSense, ton site doit respecter les règles Google et être validé pour afficher des annonces réelles.
- Images sont stockées localement (localStorage) — pour production, utilise un stockage cloud (S3, Supabase Storage, Firebase Storage).
