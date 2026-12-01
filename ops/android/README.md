# Play Store app (OFF-05, APB-01)

The Android app is the same web app wrapped as a Trusted Web Activity with
[Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap).

1. `npm i -g @bubblewrap/cli`, then `bubblewrap init --manifest https://plusmcq.app/manifest.webmanifest`
   and answer with the values in `twa-manifest.json` (or copy it in and run `bubblewrap update`).
2. `bubblewrap build` makes the signed `.aab` for Play Console.
3. In Play Console → Setup → App signing, copy the **app signing key SHA-256** into
   `apps/web/public/.well-known/assetlinks.json` (it holds a placeholder until then) and deploy.
   Without the right fingerprint the app opens with a browser bar instead of full screen.
4. Play Billing: `features.playBilling.enabled` adds the Digital Goods bridge. Create the
   subscriptions in Play Console with the SKUs the web app asks for (`plus_1m`, `plus_3m`,
   `plus_6m`, `plus_12m`, `family_12m`; see `skuFor` in `apps/web/src/lib/play-billing.ts`).
   The server verifies each purchase token with the Play Developer API before turning Plus on.
5. The app opens the site with an `android-app://io.plusmcq.app` referrer; the web app remembers
   that for the visit and shows Play Billing instead of bKash/Nagad checkout (APB-02).
   To preview that path in a browser, open `/plans?app=android` (and `?app=web` to go back).
