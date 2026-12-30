import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const manifestPath = path.join(rootDir, "android", "app", "src", "main", "AndroidManifest.xml");
const stylesPath = path.join(rootDir, "android", "app", "src", "main", "res", "values", "styles.xml");

if (!fs.existsSync(manifestPath)) {
  console.error("[configure-android] AndroidManifest.xml tidak ditemukan. Jalankan `npx cap add android` dulu.");
  process.exit(1);
}

// 1. Lock MainActivity orientation to sensorLandscape
let manifest = fs.readFileSync(manifestPath, "utf8");
const activityRegex = /<activity\b([\s\S]*?)android:name="\.MainActivity"([\s\S]*?)>/;
if (activityRegex.test(manifest)) {
  manifest = manifest.replace(activityRegex, (fullMatch) => {
    if (fullMatch.includes("android:screenOrientation=")) {
      return fullMatch.replace(
        /android:screenOrientation="[^"]*"/,
        'android:screenOrientation="sensorLandscape"'
      );
    }
    return fullMatch.replace(
      "<activity",
      '<activity\n            android:screenOrientation="sensorLandscape"'
    );
  });
  fs.writeFileSync(manifestPath, manifest, "utf8");
  console.log('[configure-android] Orientasi dikunci ke "sensorLandscape" di AndroidManifest.xml');
} else {
  console.warn("[configure-android] Tag .MainActivity tidak ditemukan di AndroidManifest.xml");
}

// 2. Enable true fullscreen in styles.xml (hide Android status bar & navigation action bar)
if (fs.existsSync(stylesPath)) {
  let styles = fs.readFileSync(stylesPath, "utf8");
  if (!styles.includes("android:windowFullscreen")) {
    styles = styles.replace(
      /(<style\s+name="AppTheme\.NoActionBar"[^>]*>)/,
      `$1\n        <item name="android:windowFullscreen">true</item>\n        <item name="android:windowContentOverlay">@null</item>`
    );
    fs.writeFileSync(stylesPath, styles, "utf8");
    console.log("[configure-android] Mode fullscreen diaktifkan di styles.xml");
  }
}

console.log("[configure-android] Konfigurasi Android selesai.");
