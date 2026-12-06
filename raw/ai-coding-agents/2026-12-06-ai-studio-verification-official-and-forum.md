# Google AI Studio Account Verification: Official Docs, assetlinks & Forum Reports

> Source: https://aistudio.google.com/docs/verification ; https://support.google.com/recaptcha/answer/16609652 ; https://aistudio.google.com/docs/available-regions ; https://recaptcha.net/.well-known/assetlinks.json ; https://discuss.ai.google.dev/t/account-verification/200393 ; https://discuss.ai.google.dev/t/unexpected-account-verification-required-unable-to-restore-google-ai-studio-access/199351 ; https://discuss.ai.google.dev/t/stuck-in-ai-studio-verification-loop-we-couldnt-verify-your-account-with-this-device/201665 ; https://discuss.ai.google.dev/t/ai-studio-account-verification-loop-mobile-qr-verification-redirects-to-recaptcha-help-page-manual-review-requested/205041 ; https://discuss.grapheneos.org/d/35332-recaptcha-update-adds-mobile-verification-requiring-google-play-services/11 ; https://discuss.grapheneos.org/d/35428-recaptcha-mobile-verification-is-bringing-the-play-integrity-api-to-desktops/1
> Collected: 2026-12-06
> Published: Unknown

## Official AI Studio Verification Docs (aistudio.google.com/docs/verification)

Account-level verification flow:
1. Open `aistudio.google.com/verify-account` while signed in to the affected Google Account.
2. Click `Verify device` and scan the QR code with your Android phone or iPhone camera.
3. Follow the prompt on your phone, then click `Go to AI Studio` once verification succeeds.

Device requirements:
> Mobile device verification uses Google reCAPTCHA to check device integrity on a physical phone:
- Android: An Android phone with Google Play services and an internet connection. Rooted phones or phones with unlocked bootloaders do not pass.
- iPhone: An iPhone running iOS 16.4 or later with an internet connection and App Clips turned on. Scanning the QR code opens a lightweight App Clip without installing an app.
- Desktop computers, emulators, and virtual devices cannot complete verification.
- Each mobile device has a verification limit within a rolling period.
- SMS, voice calls, and hardware security keys are not supported.
- Alternative: set up billing and use a paid tier API key in Google AI Studio instead.

Troubleshooting table excerpts:
- `We couldn't verify your account with this device`: Cause: `Your phone reached its recent verification limit or failed device security checks.`
- `Something went wrong while verifying your device`: Cause: `A network rule or browser extension blocked Google reCAPTCHA scripts.` Resolution: `Allow google.com and gstatic.com`.

Supported regions (`aistudio.google.com/docs/available-regions`): Mainland China, Hong Kong, and Macao are not in the official supported regions list.

## reCAPTCHA Mobile Verification Help (support.google.com/recaptcha/answer/16609652)

Supported environments:
- Android Devices: `Google Play Services version 25.41.30 or greater.`
- iOS/iPadOS devices for QR Code Scan: `Version 15.0 or greater.`
- iOS/iPadOS devices for "Click to Verify" Button: `Version 16.4 or greater.` (`Version 15.0-16.4 with the reCAPTCHA app installed.`)
- Note on help page: `Visual and audio challenges are available as alternatives for users who can't complete mobile verification.` (In AI Studio's deployment, official support in thread 200393 #2 stated visual/audio challenges are not supported, and users in threads 204579, 203611, 205041, 206703 observed no Visual/Audio buttons on the AI Studio verification page.)

## recaptcha.net App Links (https://recaptcha.net/.well-known/assetlinks.json)

```json
[
  {
    "relation": [
      "delegate_permission/common.handle_all_urls"
    ],
    "target": {
      "namespace": "android_app",
      "package_name": "com.google.android.gms",
      "sha256_cert_fingerprints": [
        "F0:FD:6C:5B:41:0F:25:CB:25:C3:B5:33:46:C8:97:2F:AE:30:F8:EE:74:11:DF:91:04:80:AD:6B:2D:60:DB:83",
        "19:75:B2:F1:71:77:BC:89:A5:DF:F3:1F:9E:64:A6:CA:E2:81:A5:3D:C1:D1:D5:9B:1D:14:7F:E1:C8:2A:FA:00"
      ]
    }
  }
]
```

## Forum & Community Observations

- `discuss.ai.google.dev/t/account-verification/200393` #2: Official support confirmed AI Studio account verification does not support visual/audio challenges.
- `discuss.ai.google.dev/t/account-verification/200393` #3: A mainland China Redmi Turbo 3 user completed QR verification and restored generation (listed Play Services version and certification status; did not specify GMS installation method).
- `discuss.ai.google.dev/t/unexpected-account-verification-required-unable-to-restore-google-ai-studio-access/199351`: #145 reported topping up $30 on paid API and still hitting verification (config details omitted); #154 reported completing verification with spouse's phone and her account; #194 and #261 official replies (Payal Sharma) confirmed engineering/product teams are investigating with no timeline.
- `discuss.ai.google.dev/t/stuck-in-ai-studio-verification-loop-we-couldnt-verify-your-account-with-this-device/201665`: #11 reported an HONOR phone with GMS `26.45.31` and Play Protect certified still receiving `We couldn't verify your account with this device`; other posts reported S25 Ultra and Redmi K90 Pro Max passing all three Play Integrity checks yet still rejected.
- `discuss.ai.google.dev/t/ai-studio-account-verification-loop-mobile-qr-verification-redirects-to-recaptcha-help-page-manual-review-requested/205041`: Play Protect certified OnePlus with GMS `26.11` also redirected to the reCAPTCHA help page.
- GrapheneOS (`35332/11`, `35428/1`): Official GrapheneOS post stated `reCAPTCHA Mobile Verification will currently work with sandboxed Google Play on GrapheneOS`. Community testing notes it requires Network permission for Play Services and setting Play Services as the `Open by default` handler for `recaptcha.net` links. Sandboxed Google Play on GrapheneOS passes `MEETS_BASIC_INTEGRITY` only (not `MEETS_DEVICE_INTEGRITY`).
