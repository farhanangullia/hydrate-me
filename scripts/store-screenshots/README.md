# App Store screenshots

Frames are composed from real simulator captures taken in demo mode.

1. Start Metro with demo data: `EXPO_PUBLIC_DEMO=1 npx expo start`
2. Capture on an iPhone 16 Plus and an iPad Pro 13-inch simulator, light and dark, Today and Settings.
   Set the status bar first: `xcrun simctl status_bar booted override --time 9:41 --batteryLevel 100 --cellularBars 4 --wifiBars 3`
   Save as `store/raw/{iphone,ipad}_{home,settings}_{light,dark}.png`.
3. Render: `node scripts/store-screenshots/build.js store/raw store/screenshots`

Output sizes: iPhone 6.5" 1284x2778, iPad 13" 2064x2752. Requires Google Chrome.

The `CROPS` rectangles in `build.js` are measured from the demo captures; re-measure if the Today layout changes.
