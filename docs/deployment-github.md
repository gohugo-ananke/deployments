# GitHub pages deployment

This deployment publishes the Ananke test site to
[gohugo-ananke.github.io/deployments](https://gohugo-ananke.github.io/deployments/)
with GitHub Pages and GitHub Actions.

The setup follows Hugo's
[Host on GitHub Pages](https://gohugo.io/host-and-deploy/host-on-github-pages/)
guide. Use GitHub Actions as the Pages source, keep generated `public/` output
out of git, and let the workflow upload the built site as a Pages artifact.

## Repository files

The GitHub Pages deployment is defined by two repository files:

* [`.github/workflows/deploy.yaml`](../.github/workflows/deploy.yaml) builds the
  site and deploys the `public/` artifact to GitHub Pages.
* [`config/github/hugo.toml`](../config/github/hugo.toml) contains the
  environment-specific Hugo cache configuration used by the workflow.

## GitHub settings

Open the repository settings in GitHub, then choose **Settings > Pages**. Under
**Build and deployment**, set **Source** to **GitHub Actions**.

![GitHub Pages source set to GitHub Actions](assets/github-pages/pages-source-github-actions.svg)

After the workflow finishes, the same settings page shows the live deployment
URL:

![GitHub Pages live deployment URL](assets/github-pages/pages-deployed-site.svg)

## Workflow

The workflow runs on pushes to `main` and can also be started manually with
`workflow_dispatch`. It installs the required toolchain, runs Hugo with the
`github` environment, uploads `./public`, and deploys the artifact to GitHub
Pages.

The workflow file is the only copy of these steps:

1. Install Go, Node.js, Dart Sass, and Hugo in the versions at the top of the file. Go is necessary, because Hugo uses it to download the theme module.
2. Install the npm packages.
3. Run the [tests](testing.md). A failed test stops the deployment.
4. Build the site with the address of GitHub Pages.
5. Upload and deploy the `public/` folder.

## Hugo configuration

The workflow builds with `--environment github`, so Hugo loads
`config/github/hugo.toml` in addition to the base configuration. The file moves
the image cache under Hugo's configured cache directory, matching Hugo's GitHub
Pages guidance for cached generated images.

```toml
[caches]
[caches.images]
dir = ':cacheDir/images'
```

## Search engines

Search engines must not index this site. `hugo.toml` sets `private = true` for all pages, so each page has the meta element `noindex, nofollow`. The site has no sitemap. `tests/site/production.test.ts` checks this before each deployment.

The `robots.txt` of this site is only an example of the theme feature: crawlers read only the file at the root of the domain, which belongs to another repository. Do not block `/deployments/` there, because crawlers must open a page to find `noindex`.

## Deployment procedure

1. Confirm the repository Pages source is set to **GitHub Actions**.
2. Commit changes to `main` and push them to GitHub.
3. Open the repository **Actions** tab and select the **Build and deploy**
   workflow run.
4. Wait for the build and deploy jobs to complete successfully.
5. Open
   [gohugo-ananke.github.io/deployments](https://gohugo-ananke.github.io/deployments/)
   to verify the deployed site.

Future pushes to `main` rebuild and redeploy the site automatically.
