# Rupkotha Weddings — Android app

Native React Native app for Rupkotha Weddings, built with **Expo SDK 58** and
**Expo Router**. It talks to the same live Next.js backend as the website.

## What's included

- **5 native tabs**: Home, Browse, Matches, Inbox, Membership
- Login / register with secure token storage (`expo-secure-store`, localStorage on web)
- Browse with gender/city filters, profile cards, shortlist and send-interest
- Matches tabs (New / Daily / My Matches / Near Me)
- Inbox with received/sent interests and accept/decline
- Membership plans with demo checkout
- Profile creation/editing screen (new profiles go to admin review)

## Run locally

```bash
cd D:\rupkotha-mobile
npm install
npx expo start
```

- Scan the QR with **Expo Go** (works because this app only uses Expo Go modules)
- Press `w` for the browser preview — useful for quick checks
- `npx expo lint` and `npx tsc --noEmit` both pass

The API base URL defaults to
`https://rupkotha-weddings-production.up.railway.app`. Override it with
`EXPO_PUBLIC_API_URL` if you run the backend elsewhere.

## Build an Android APK / AAB (no Android Studio needed)

The native `android/` folder is intentionally not committed — Expo generates it
(CNG). Use Expo Build in the cloud:

```bash
npm install -g eas-cli        # once
eas login                     # your Expo account
eas build -p android --profile preview    # shareable APK for testing
eas build -p android --profile production # signed AAB for Play Store
```

Profiles live in `eas.json`. `preview` produces an APK you can install directly;
`production` produces an AAB for the Play Store.

## Submit to Google Play

1. Create the app in Google Play Console (package: `com.rupkotha.weddings`).
2. Create a Google Play service account and upload its JSON key to Expo, or set
   `serviceAccountKeyPath` in `eas.json`.
3. Publish a privacy policy URL — Play requires one for account-backed apps.
4. Run:

```bash
eas submit -p android --profile production
```

The `production` submit profile uses the **internal** track, so you can test the
release before rolling it out.

## Notes

- The app uses bearer tokens from `/api/auth/login` and `/api/auth/register`;
  the web backend accepts `Authorization: Bearer <token>` on every API route.
- CORS headers on the backend allow the Expo web build to call the API too.
- Photos use `/api/media/<filename>` and respect the same privacy rules as the site.
