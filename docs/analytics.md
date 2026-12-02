# Analytics

GoatCounter counts pageviews and a few clicks. The public site code is
`nextrend-wmp`, so the count endpoint is
`https://nextrend-wmp.goatcounter.com/count`.

Bolt hosting cannot reliably set build env vars, and `.env.*` files are
gitignored. When `VITE_GOATCOUNTER_CODE` is unset or empty, the app uses
`nextrend-wmp`. Set the variable to another site code to override that.
Set `VITE_GOATCOUNTER_CODE=off` to load no analytics script and send no
pageviews.

The script is `https://gc.zgo.at/count.js`. It counts a pageview on load.
Clicks on the /links page call `goatcounter.count({ path, event: true })`
for `sponsored-click`, `cta-app`, and each outbound NexTrend link
(`outbound-lushlands`, `outbound-daily-pulse`).

There is no first-party `/collect` beacon and no Netlify Function for
analytics.
