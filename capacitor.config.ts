import type { CapacitorConfig } from '@capacitor/cli';

/* Battle Master as an Android app: the whole dist/ build (game + art + music)
   ships inside the app, so it plays fully offline. The appId is permanent once
   the first AAB is uploaded to Google Play — change it before then or never. */
const config: CapacitorConfig = {
  appId: 'com.medhaneeka.battlemaster',
  appName: 'Battle Master',
  webDir: 'dist',
  android: {
    // the game is a single local page; no server, no cleartext
    allowMixedContent: false
  }
};

export default config;
