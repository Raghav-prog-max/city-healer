# City Healer on Firebase

Live site [city-healer.web.app](https://city-healer.web.app/)

Firebase Authentication handles email registration, verification and password resets. Firestore stores consent, appointments, staff assignments, availability, sample orders and SOS records. The app screens emergency phrases locally. With verified patient login and consent, Express on Vercel processes submitted symptoms, checks emergency rules and runs TF-IDF and logistic regression or fallback rules. Use fictional inputs only. Health endpoint https://city-healer-ml-api.vercel.app/api/health

Use the Firebase project owner's registered email to create and verify the first admin account. Its assignment is already in the deployed database. All other verified accounts default to patients. The admin can assign a verified doctor or hospital staff member by email to one of the six training workspaces. Revoke an assignment to return the account to patient access. Do not assign unrelated accounts. Training workspaces have no relationship to the public directory. Use synthetic data only. There is no real dispatch, payment, medicine delivery or clinical validation.

## Build

Run npm ci from the repository root. Save the Firebase web app SDK config as cloud/web.json. Use the web app config only. Never store an Admin SDK service key here. From the root run

    npx esbuild cloud/backend.ts --bundle --platform=node --external:express --outfile=cloud/express/api/index.js
    # Link cloud/express to city-healer-inference before deploying
    npx vercel deploy cloud/express --prod
    npx esbuild cloud/app.jsx --bundle --minify --outfile=cloud/public/app.js
    cd cloud
    npx firebase deploy --project city-healer --only firestore:rules,hosting

Use this directory's firebase.json and firestore.rules for the public app. The repository root rules target the separate Express service and are incompatible with this site. Keep those deployments in separate Firebase projects.

## Test scope

Live synthetic users tested all four logins, patient consent, appointment creation, duplicate rejection, staff isolation, check-in, completion and SOS isolation. Test identities and documents were removed. This is an academic app. Independent Firestore rule review is still required before handling any actual patient information.


## Public directory
Seven Delhi NCR facilities link to their official sites in facilities.ts. Coordinates approximate neighbourhoods and department listings are incomplete. Availability is unknown. Never join training bookings or capacity to these records. 
## Scheduled transport
The live release defaults to unavailable. There is no fleet integration. The admin must arrange each transfer manually, agree the fare by phone, and record an operator reference. No emergency dispatch. Only completed trips can be billed. Razorpay checkout runs in the page. Express verifies order receipt, amount, signature and captured status against Razorpay on demand. No webhook reconciliation or automated refunds. Use the admin recovery option if order creation succeeds but Firestore fails.
Before enabling, arrange an operator, verify the merchant, review privacy notices, permissions, retention, support, cancellation and refund procedures and exercise the workflow in staging. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET only in Vercel server settings and redeploy. Do not enable real data on an academic deployment. A trusted project owner controls services/transport in Firestore with operator (string) and enabled (boolean). Only consenting patients and the project admin can read their respective transfers. Test the handler with Node 25 via node cloud/transport.test.cjs using local fixtures.

## Voice interviews
The Express endpoint /api/voice/turn calls Gemini 3.1 Flash-Lite directly with the current conversation. Set GEMINI_API_KEY only in protected server environment settings. Restrict the key to the Generative Language API. No Vercel AI Gateway account is needed. The free tier has quotas and inputs may be retained for model improvement. Use fictional examples only. Browser speech recognition may use an online service. The browser speaks responses one turn at a time. The user can correct the summary before confirming the existing ML review. This is not a clinical service.

## Live audio
POST /api/voice/session mints a single-use, model-constrained Gemini token after authentication and consent checks. The browser streams 16 kHz PCM via WebSocket to Google and plays 24 kHz responses. An interruption event clears queued audio. Use fictional samples only. Google may use inputs for model improvement. No app-level call timer. Hidden tabs pause mic capture. Connection rotation uses short-lived credentials and an in-memory resumption handle. If the handle is unavailable, recent transcript excerpts can restore partial context. Older turns may be lost. End live chat stops the microphone and retries. The standard voice option retains the separate guided review. Include public/mic.js and the WebSocket CSP entry when deploying.

