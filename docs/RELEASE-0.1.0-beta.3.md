# Waystile 0.1.0 beta 3

This release updates dependencies with known security issues. It keeps existing routing rules and settings.

- Update configuration validation to Zod 4.
- Replace the type generator and preserve URL, regular expression, and callback types.
- Update the Go text and system libraries.
- Update JavaScript build and test tools.

Marketing version: `0.1.0`. Build number: `8`. Release version: `0.1.0-beta.3`.

Validation passed: 87 configuration tests, 51 interface tests, the Go race suite, and a universal router build.
The release still needs signing, notarization, and checks of the final downloads.

Build from the final clean source commit:

```sh
RELEASE_VERSION=0.1.0-beta.3 BUILD_UNIVERSAL=1 ./scripts/build-fork.sh --integrations
```

Follow [Distribution](DISTRIBUTION.md) to sign and notarize both apps before public release.
