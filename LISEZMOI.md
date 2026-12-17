# Agenda Cartes

Web app (PWA) qui transforme tes screens de confirmations et billets en cartes.
Les cartes sont enregistrées dans ton Google Agenda (titre, date, lieu, rappels,
et le reste en YAML dans la description).

## Contenu
- index.html, style.css, app.js : l'application
- sw.js : fonctionnement hors ligne + réception des images partagées
- manifest.webmanifest + icons/ : installation sur l'écran d'accueil
- lib/ : petites bibliothèques (YAML, QR code)

## Essayer sans rien configurer
Ajoute `?demo` à l'adresse (ex. https://TONNOM.github.io/agenda-cartes/?demo) :
des cartes fictives s'affichent, rien n'est envoyé à Google.

## Mise à jour
Remplace les fichiers sur GitHub. Pour forcer la mise à jour sur le téléphone,
change le numéro dans sw.js (agenda-cartes-v1 → v2).
