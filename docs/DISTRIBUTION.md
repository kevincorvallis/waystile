# Distribution

Waystile supports macOS 13 and later. Public releases include universal apps for Intel and Apple silicon Macs.
The [public source](https://github.com/kevincorvallis/waystile) and release downloads belong to this project.
Local builds and CI builds are development artifacts until the release checks pass.

## Reproduce a build

Use full Xcode, XcodeGen, Go 1.25 or later, and Node.js 22.12 or later.
Beta 3 uses release version `0.1.0-beta.3`, marketing version `0.1.0`, and internal build `8`.

1. Commit the final source and version changes.
2. Check out that exact commit in a clean folder.
3. Install the locked dependencies in `packages/config-api` and `packages/finicky-ui`.
4. Build both universal apps:

```sh
RELEASE_VERSION=0.1.0-beta.3 BUILD_UNIVERSAL=1 ./scripts/build-fork.sh --integrations
```

The router appears at `apps/finicky/build/Waystile.app`.
The companion appears at `dist/integrations/Waystile Actions.app`.
These builds use ad hoc signatures. The repository contains no signing certificate or Apple credentials.

Set `RELEASE_VERSION` to the tag version without its leading `v`.
The build embeds the full release version and source revision in the router.
Its numeric version must match the app's marketing version.

Tag the same source commit that produced the apps. Do not attach apps from uncommitted source to a different tag.
Create the source archive from that tag:

```sh
git archive --format=zip --prefix=waystile-0.1.0-beta.3/ \
  --output=/private/release-dir/Waystile-0.1.0-beta.3-source.zip \
  v0.1.0-beta.3
```

## Sign and notarize

Use an existing Developer ID identity and notary profile. Keep a separate private release folder for each app.
Keep release products separate from test and debug products.

```sh
RELEASE_VERSION=0.1.0-beta.3 SIGNING_IDENTITY='Developer ID Application: YOUR IDENTITY' \
  ./scripts/release.sh sign '/absolute/path/Waystile.app' '/private/router-release'
RELEASE_VERSION=0.1.0-beta.3 NOTARY_KEYCHAIN_PROFILE='YOUR_EXISTING_PROFILE' \
  ./scripts/release.sh notarize '/absolute/path/Waystile.app' '/private/router-release'

RELEASE_VERSION=0.1.0-beta.3 SIGNING_IDENTITY='Developer ID Application: YOUR IDENTITY' \
  ./scripts/release.sh sign-companion '/absolute/path/Waystile Actions.app' '/private/actions-release'
RELEASE_VERSION=0.1.0-beta.3 NOTARY_KEYCHAIN_PROFILE='YOUR_EXISTING_PROFILE' \
  ./scripts/release.sh notarize '/absolute/path/Waystile Actions.app' '/private/actions-release'
```

Signing uses hardened runtime and Apple's timestamp service.
The companion's extensions need their declared sandbox entitlements and the same signing team.
Release signatures must omit `get-task-allow`.
See the [companion guide](../apps/integrations/README.md) for setup and limits.

The notary step requires an Accepted result. It staples the app, checks Gatekeeper, and creates the public ZIP and checksum.
Keep notary logs private. If a run stops, inspect its saved result before submitting it again.
The script does not install an app or create credentials.

Chrome and Firefox add-ons have separate release paths. An unsigned Firefox build has no Mozilla store approval.

## App Store status

This release has no Mac App Store submission.
The router needs local profile discovery and supports executable JavaScript configuration.
A Store version needs a separate sandbox design, access model, integration package, and update path.
Thanos is a separate local tool.

Apple documents [distribution outside the Mac App Store](https://developer.apple.com/macos/distribution/) and the [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/#hardware-compatibility).
Developer ID notarization does not verify the app's features or grant App Store approval.
