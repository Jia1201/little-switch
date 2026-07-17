---
name: publish-github-pages
description: Publish or update a local project as a GitHub repository and a verified GitHub Pages site. Use when the user asks to publish, deploy, host, or update a website on GitHub Pages; create a GitHub repository and push the current project; make a static frontend publicly accessible; or diagnose an incomplete GitHub Pages deployment.
---

# Publish GitHub Pages

Publish the current project without leaking secrets, targeting the wrong account, or declaring success before the live site works.

## Core rules

- Treat the Git commit identity and the GitHub login as separate identities.
- Verify the repository owner on GitHub's create/settings page. Do not infer it from `git config`, an avatar label, or a profile URL.
- State the exact owner, repository name, visibility, branch, and Pages URL before creating external resources. If any value is ambiguous or conflicts with the user's request, stop and ask.
- Never print, copy, inspect, or store passwords, tokens, cookies, private keys, or browser session data.
- Preserve unrelated user changes. Never reset, clean, force-push, or overwrite a remote history unless the user explicitly requests it.
- Prefer existing project commands, Git conventions, and browser/CLI authentication. Do not install tooling unless needed and approved.
- Do not report completion until the repository and live Pages site are both verified.

## 1. Inspect the project

Read repository guidance and inspect the current state before changing anything:

```powershell
git status --short --branch
git remote -v
git log -5 --oneline --decorate
git config --get user.name
git config --get user.email
rg --files -g '!node_modules' -g '!dist' -g '!build'
```

If the directory is not a Git repository, note that and continue with the new-repository path. Inspect `README.md`, package/build configuration, `.gitignore`, and the entry page.

Search tracked candidates for likely secrets before staging. Use focused patterns for API keys, tokens, passwords, authorization headers, private keys, and environment files. Treat matches as leads, inspect them, and stop before publishing any real credential.

Determine the deployment type:

- **Static root:** `index.html` and its assets work directly from the repository root. Publish the selected branch from `/ (root)`.
- **Static subdirectory:** the complete site lives in a stable directory such as `docs/`. Publish that directory only when GitHub Pages supports it and asset paths work under the project base URL.
- **Build required:** the project produces `dist/`, `build/`, or equivalent. Use a GitHub Actions Pages workflow that installs dependencies, runs the build, uploads the artifact, and deploys it. Respect the framework's base-path configuration for `/<repository>/`.

## 2. Validate locally

Run the project's existing tests and build or static-server check. Do not invent a package manager when the repository already declares one.

For a static site, verify that the entry page loads through HTTP, assets resolve, the primary UI or canvas visibly renders, and the browser console has no deployment-blocking errors.

If tests or a build fail, diagnose and report the failure. Do not publish a known-broken build unless the user explicitly accepts that risk.

## 3. Confirm the publication target

Resolve the owner or organization, repository name, visibility, initial-publication versus update path, source branch, and Pages source from the user's request and the authenticated GitHub surface.

Use `gh auth status` when GitHub CLI is available. Otherwise use an approved browser-control skill and the existing signed-in session. On the repository creation page, treat the **Owner** field as authoritative.

For GitHub Pages on a standard free account, a public repository is normally required. Do not silently change visibility.

## 4. Prepare Git history

For a new repository:

```powershell
git init -b main
git add -A
git status --short
git diff --cached --stat
git commit -m "Initial commit"
```

Review the staged file list before committing. Ensure generated directories, local environment files, temporary assets, and secrets are ignored.

For an existing repository, keep its current branch and history unless the user requests a change. Stage only intended changes, review the diff, and create a meaningful commit. Do not create an empty commit or amend a user commit without explicit approval.

## 5. Create or verify the GitHub repository

Prefer GitHub CLI when it is installed and authenticated. Otherwise use GitHub's web UI.

When creating a repository for an existing local commit, use the confirmed owner, name, description, and visibility. Do not auto-create a README, `.gitignore`, or license. Verify the resulting URL and visibility before pushing.

If the repository already exists, inspect its default branch and whether it contains commits. Stop before combining unrelated or divergent histories.

## 6. Configure the remote and push

Reuse a correct existing `origin`. Add one only when absent:

```powershell
git remote add origin <confirmed-clone-url>
git push -u origin <branch>
```

Prefer the authentication method already configured on the machine. If SSH fails only because the sandbox cannot read `~/.ssh/known_hosts`, retry the same push with the required permission instead of changing credentials. If SSH authentication itself fails, use HTTPS with the normal Git credential flow or ask the user to configure access.

After pushing, verify:

```powershell
git status --short --branch
git rev-parse HEAD
git rev-parse origin/<branch>
git remote -v
```

The local and remote-tracking commit IDs must match.

## 7. Enable GitHub Pages

For a static-root project, open repository **Settings > Pages** and select:

- Source: `Deploy from a branch`
- Branch: the pushed branch, normally `main`
- Folder: `/ (root)`

Save and verify GitHub reports that the Pages source was saved and the site is building.

For a build-required project, create or update a narrowly scoped Pages workflow using the project's real install and build commands. Commit and push the workflow, then inspect the Actions run. Do not guess the output directory.

The expected project-site URL is `https://<owner-lowercase>.github.io/<repository>/`. Use the URL shown by GitHub settings when it differs.

## 8. Wait for deployment and verify

A transient Pages 404 immediately after enabling the site is expected. Poll at reasonable intervals and inspect the Pages or Actions status. Do not treat the first 404 as a permanent failure.

Verify that the final URL no longer returns the GitHub Pages 404 page, the title and primary content belong to this project, assets render under the repository base path, interactive UI or canvas is visibly nonblank, and no blocking console or network errors remain.

Keep the live site open as the user-facing deliverable when browser tooling supports it.

## Completion report

Report only verified facts:

- repository URL and visibility;
- live Pages URL;
- pushed branch and commit ID;
- test or build result;
- confirmation that local `HEAD` matches the remote-tracking branch;
- confirmation that the live page rendered successfully.

If any step is incomplete, name the blocker and the exact remaining action instead of saying the project is published.
