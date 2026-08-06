# GitHub pages deployment

This deployment publishes the sample Ananke site to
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

```yaml
name: Build and deploy
on:
  push:
    branches:
      - main
  workflow_dispatch:
permissions:
  contents: read
concurrency:
  group: pages
  cancel-in-progress: false
defaults:
  run:
    shell: bash
jobs:
  build:
    runs-on: ubuntu-latest
    env:
      # Define tool versions
      DART_SASS_VERSION: 1.101.0
      GO_VERSION: 1.26.4
      HUGO_VERSION: 0.164.0
      NODE_VERSION: 24.18.0

      # Set the build time zone
      TZ: Europe/Oslo
    steps:
      - name: Checkout
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7
        with:
          submodules: recursive
          fetch-depth: 0
          lfs: false
          persist-credentials: false

      - name: Setup Pages
        id: pages
        uses: actions/configure-pages@45bfe0192ca1faeb007ade9deae92b16b8254a0d # v6

      - name: Create a local tools directory
        run: |
          mkdir -p "${HOME}/.local"

      - name: Install Go
        if: hashFiles('go.mod') != ''
        uses: actions/setup-go@924ae3a1cded613372ab5595356fb5720e22ba16 # v6
        with:
          go-version: ${{ env.GO_VERSION }}
          cache: false

      - name: Install Node.js
        if: hashFiles('package-lock.json') != ''
        uses: actions/setup-node@249970729cb0ef3589644e2896645e5dc5ba9c38 # v6
        with:
          node-version: ${{ env.NODE_VERSION }}

      - name: Install Dart Sass
        run: |
          echo "Installing Dart Sass ${DART_SASS_VERSION}..."
          curl -sfL --output-dir "${{ runner.temp }}" -O "https://github.com/sass/dart-sass/releases/download/${DART_SASS_VERSION}/dart-sass-${DART_SASS_VERSION}-linux-x64.tar.gz"
          tar -C "${HOME}/.local" -xf "${{ runner.temp }}/dart-sass-${DART_SASS_VERSION}-linux-x64.tar.gz"
          echo "${HOME}/.local/dart-sass" >> "${GITHUB_PATH}"

      - name: Install Hugo
        run: |
          echo "Installing Hugo ${HUGO_VERSION}..."
          curl -sfL --output-dir "${{ runner.temp }}" -O "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_${HUGO_VERSION}_linux-amd64.tar.gz"
          mkdir "${HOME}/.local/hugo"
          tar -C "${HOME}/.local/hugo" -xf "${{ runner.temp }}/hugo_${HUGO_VERSION}_linux-amd64.tar.gz"
          echo "${HOME}/.local/hugo" >> "${GITHUB_PATH}"

      - name: Log tool versions
        run: |
          echo "Logging tool versions..."
          command -v sass &> /dev/null && echo "Dart Sass: $(sass --version)" || echo "Dart Sass: not installed"
          command -v go &> /dev/null && echo "Go: $(go version)" || echo "Go: not installed"
          command -v hugo &> /dev/null && echo "Hugo: $(hugo version)" || echo "Hugo: not installed"
          command -v node &> /dev/null && echo "Node.js: $(node --version)" || echo "Node.js: not installed"

      - name: Configure Git
        run: |
          echo "Configuring Git..."
          git config --global core.quotepath false

      - name: Fetch full Git history
        run: |
          if [[ $(git rev-parse --is-shallow-repository) == true ]]; then
            echo "Fetching full Git history..."
            git fetch --unshallow
          fi

      - name: Initialize Git submodules
        run: |
          if [[ -f .gitmodules ]]; then
            echo "Initializing Git submodules..."
            git submodule update --init --recursive
          fi

      - name: Install Node.js dependencies
        run: |
          if [[ -f package-lock.json ]]; then
            echo "Installing Node.js dependencies..."
            npm ci
          fi

      - name: Cache restore
        id: cache-restore
        uses: actions/cache/restore@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6
        with:
          path: ${{ runner.temp }}/.cache/hugo
          key: hugo-${{ github.run_id }}
          restore-keys: hugo-

      - name: Build
        env:
          BASE_URL: ${{ steps.pages.outputs.base_url }}
        run: |
          echo "Building the project..."
          hugo build \
            --gc \
            --minify \
            --baseURL "${BASE_URL}/" \
            --cacheDir "${{ runner.temp }}/.cache/hugo" \
            --environment github

      - name: Cache save
        uses: actions/cache/save@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6
        with:
          path: ${{ runner.temp }}/.cache/hugo
          key: ${{ steps.cache-restore.outputs.cache-primary-key }}

      - name: Upload artifact
        uses: actions/upload-pages-artifact@fc324d3547104276b827a68afc52ff2a11cc49c9 # v5
        with:
          include-hidden-files: false
          path: ./public
  deploy:
    runs-on: ubuntu-latest
    needs: build
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@cd2ce8fcbc39b97be8ca5fce6e763baed58fa128 # v5
```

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
