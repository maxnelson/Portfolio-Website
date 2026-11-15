# Roadmap

Open items, roughly in priority order. Completed work is documented in git history.

## 1. Rotate the Firebase Admin service-account key

**Why:** `.env` holds the key for `firebase-adminsdk-nkflh@portfolio-website-410901.iam.gserviceaccount.com`
(base64-encoded JSON in `GOOGLE_CLOUD_CREDENTIALS`). Until 2026-11-14 it was uploaded with every
App Engine deploy. There is no evidence it was ever exposed (never served, never committed, no
unusual activity in audit logs) and the old versions holding copies have been deleted, but rotating
it is cheap insurance. The account also has two active keys; the one from 2024-09-08 is probably unused.

**Scope:** the account only has roles in `portfolio-website-410901`. Only the `npm run upload*`
scripts use this key; the live site does not, so a mistake here cannot take the site down.

**Steps (in this order):**

1. See which key `.env` currently holds:
   ```bash
   node --env-file=.env -e 'console.log(JSON.parse(Buffer.from(process.env.GOOGLE_CLOUD_CREDENTIALS,"base64").toString()).private_key_id)'
   ```
2. Create a new key:
   ```bash
   gcloud iam service-accounts keys create ~/portfolio-admin-key.json --iam-account firebase-adminsdk-nkflh@portfolio-website-410901.iam.gserviceaccount.com --project portfolio-website-410901
   ```
3. Encode it and paste the output as the new value of `GOOGLE_CLOUD_CREDENTIALS=` in `.env`:
   ```bash
   base64 -i ~/portfolio-admin-key.json | tr -d '\n'
   ```
4. Prove the new key works (re-uploads content that is already in Firestore):
   ```bash
   npm run uploadAboutPageData
   ```
5. Delete both old keys:
   ```bash
   gcloud iam service-accounts keys delete c2077090c50b7caa2351849d78f32465be33b58e --iam-account firebase-adminsdk-nkflh@portfolio-website-410901.iam.gserviceaccount.com --project portfolio-website-410901
   gcloud iam service-accounts keys delete 449592a1c92e7ae28ab3605dc955dc526a3ff95b --iam-account firebase-adminsdk-nkflh@portfolio-website-410901.iam.gserviceaccount.com --project portfolio-website-410901
   ```
6. Remove the plaintext key file:
   ```bash
   rm ~/portfolio-admin-key.json
   ```

## 2. Enable the react-hooks and react-refresh lint rules

Both plugins are installed but not wired into `eslint.config.js`, so neither has run since the
flat-config migration. Enabling them surfaces 20 findings (4 hooks disguised as `get…` functions,
5 effect/state issues in the sketchblog pages, 11 JSX-in-try/catch in `SinglePageResume.tsx`).
Started as its own session on 2026-11-15.

## 3. Google Analytics hygiene

- Check whether Tag Manager container `GTM-5XVMK64Z` also fires a GA4 tag for `G-1638H8T4HJ`
  (if so, every page view is counted twice).
- Exclude the home IP: GA Admin → Data streams → web stream → Configure tag settings → Define
  internal traffic (add the IP, IPv4 and IPv6 if both exist), then Admin → Data filters → set
  *Internal Traffic* from Testing to Active. Not retroactive; re-check if the home IP changes.

## 4. Dependency workarounds to remove later

- `@eslint/compat` wrapper and the `eslint-plugin-react` → `eslint` override in `package.json`:
  remove once `eslint-plugin-react` declares ESLint 10 support.
- `@grpc/grpc-js` override: remove once `@firebase/firestore` stops pinning the unpatched `~1.9` line.
- `minimatch` override under `@typescript-eslint/typescript-estree`: remove once it requires ≥ 11.0.1.
- `.npmrc` `prefer-dedupe=true`: needed while `firebase` pins an exact `@firebase/app` that its
  sub-packages only declare as a `0.x` peer.
