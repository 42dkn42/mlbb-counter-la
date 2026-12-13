# DKN MLBB Counter Lab — iOS

This branch wraps the existing Turkish web application in Capacitor for iOS. The web/PWA deployment remains separate and unchanged.

## Build architecture

- Capacitor 8 / WKWebView
- Native app ID: `com.dkninnovasyon.mlbbcounterlab`
- Bundled local web UI and same-origin JSON data snapshot
- The native build downloads a fresh MLBBDex snapshot before packaging.
- Service-worker registration is skipped inside the native WebView; the web PWA keeps its existing behavior.

## Cloud build

GitHub Actions workflow: `.github/workflows/ios-build.yml`

The workflow uses a macOS runner, prepares the web bundle, creates the Capacitor iOS project and compiles an iOS Simulator build without code signing. This validates compilation but is not an installable iPhone IPA.

## Required to produce an installable IPA

iOS apps must be signed for installation. For direct installation on a specific iPhone, create an Apple Development or Ad Hoc signing certificate and a provisioning profile that includes the device UDID. For TestFlight/App Store distribution, use an Apple Distribution certificate and App Store Connect provisioning/distribution configuration.

Never commit signing certificates, private keys, provisioning profiles, Apple account passwords, or API keys to this repository. Store them as encrypted GitHub Actions secrets.

Official references:
- https://capacitorjs.com/docs/ios
- https://developer.apple.com/documentation/xcode/distributing-apps-to-registered-devices
- https://docs.github.com/en/actions/how-tos/deploy/deploy-to-third-party-platforms/sign-xcode-applications
