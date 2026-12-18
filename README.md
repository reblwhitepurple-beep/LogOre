# Log Ore

Log Ore is deployed as a web game at https://reblwhitepurple-beep.github.io/LogOre/ and uses Supabase for account-based cloud saves.

## Windows desktop app
This repository also builds two Windows downloads:
- **Log Ore Setup**: installs the app and creates Start Menu / Desktop shortcuts.
- **Log Ore Portable**: one EXE that runs without installing.

The desktop app opens the live GitHub Pages game in a dedicated Log Ore window. Game updates are reflected automatically when the website is updated. An internet connection is required.

### Desktop Google sign-in
The app opens Google sign-in in the system browser, then returns to Log Ore via the `logore://auth/callback` deep link using Supabase PKCE.

In Supabase Dashboard → Authentication → URL Configuration → Redirect URLs, add:
```
logore://auth/callback
```

The Google Cloud OAuth client remains a **Web application**. Its authorized redirect URI remains:
```
https://swsslijqnzntwduwxyhj.supabase.co/auth/v1/callback
```

Do not add the desktop deep link to Google Cloud's authorized redirect URIs; it belongs in Supabase's redirect allow-list.

## Supabase setup
1. Configure `supabase-config.js` with the project URL and public Publishable key.
2. Run `supabase/schema.sql` in Supabase SQL Editor.
3. Enable Google in Authentication → Sign In / Providers.
4. Add both the GitHub Pages URL and `logore://auth/callback` to Authentication → URL Configuration → Redirect URLs.

Never use a Supabase `secret` or `service_role` key in the browser or desktop client.
