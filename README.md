# Fogo Institutional Website (First Pass)

Premium multi-page institutional site for Fogo with ember/lava visual language.

## Pages
- `/` Home
- `/pages/about.html` About Us
- `/pages/team.html` Team
- `/pages/stats.html` Fogo Treasury Stats (integrated live dashboard)
- `/pages/docs.html` Docs Explorer (formatted from docs.fogo.io)
- `/pages/contact.html` Contact

## Run locally
```bash
cd docs
python3 -m http.server 8080
# open http://localhost:8080
```

## Deploy (GitHub Pages)
1. Push repo to GitHub
2. Set Pages source to `main` branch, `/docs` folder
3. Live URL will be `https://<user>.github.io/<repo>/`

## Deploy script
```bash
./deploy.sh
```

## Notes
- Stats page uses the live dashboard: `https://marcus-ziproom.github.io/fogo-cfo-dashboard/`
- Contact form posts to FormSubmit (can be replaced with internal backend/API later).
