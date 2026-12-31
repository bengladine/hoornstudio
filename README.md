# Hoorn Studio — hoornstudio.com

Website van Hessel: gitaarles, online coaching, songwriting en mix & mastering.

Statische site (HTML/CSS/JS, geen build nodig). Open `index.html` lokaal om te bekijken.

## Structuur
- `index.html` — alle inhoud (Over mij, Tarieven, Online coaching, Songwriting, Mix & mastering, Contact)
- `gitaarles-kortrijk.html` — landingspagina gitaarles regio Kortrijk (prijzen en contactformulier staan ook in `index.html`; pas ze op beide plaatsen aan)
- `assets/css/style.css` — styling (kleuren bovenaan in `:root`)
- `assets/js/main.js` — animaties, mobiel menu, contactformulier (opent mailprogramma; adres in `CONTACT_EMAIL`)
- `assets/img/` — foto's
- `CNAME` — domein voor GitHub Pages

## Online zetten (GitHub Pages)
1. Repo → Settings → Pages → Deploy from branch → `main` / root.
2. Bij je domeinregistrar voor `hoornstudio.com`: vier A-records naar 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 en een CNAME `www` → `<gebruikersnaam>.github.io`.
3. In Pages-instellingen "Enforce HTTPS" aanvinken.
