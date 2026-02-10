# Imposter Game

A React + TypeScript party game for GitHub Pages.

## Development

```bash
npm install
npm run dev
```

## Build for GitHub Pages

```bash
npm run build
```

The production files are generated in `dist/`.

## Deploy to GitHub Pages

1. Push this repository to GitHub on the `main` branch.
2. In GitHub, go to **Settings → Pages** and set **Build and deployment** to **GitHub Actions**.
3. The included workflow at `.github/workflows/deploy.yml` will build and publish the site on every push to `main`.
4. After the workflow completes, your site will be available at the Pages URL shown in the deployment summary.
