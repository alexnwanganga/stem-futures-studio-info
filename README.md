# STEM Futures Studio: Info Site

Public marketing site for STEM Futures Studio (the Career Explorer app). Plain static HTML/CSS/JS, no build step, hosted on GitHub Pages.

## Files

- `index.html`: the page
- `assets/style.css`: styles and scroll transitions
- `assets/main.js`: scroll effects (progress bar, sticky Career World map, horizontal cards, pipeline, safety layers, starfield)

## Preview locally

```bash
python -m http.server 8000   # then open http://localhost:8000
```

## Publish on GitHub Pages

1. Push to `main`.
2. Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.

## Custom domain

1. Add a `CNAME` file containing the domain (e.g. `www.example.com`), or set it in Settings > Pages.
2. At your DNS provider: a `CNAME` record for `www` pointing to `alexnwanganga.github.io`, and for the apex domain `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
3. Tick "Enforce HTTPS" once the certificate is issued.
