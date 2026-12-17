# City Healer full-stack service

Deploy the repository root with the Dockerfile and railway.json. Use a dedicated Railway service and one replica with a volume mounted at /data. Do not link the GoStudy service. Set DB_PATH=/data/city_healer.db and DEMO_MODE=false. The server reads PORT from the host.

Create or select the intended Firebase project, enable email/password sign-in and configure verification emails. Enable phone authentication only after configuring its provider and SMS limits. Add the deployed hostname to authorized domains. Create the default Firestore database. Deploy the included rules and indexes with an explicit --project argument. The local default in .firebaserc is for emulation only. Configure TTL for serverQuotas.expiresAt.

Configure FIREBASE_PROJECT_ID and server-side application default credentials or a secret named FIREBASE_SERVICE_ACCOUNT_JSON containing the matching service account JSON. Keep credentials out of Git, Docker build arguments, frontend variables and chat. Grant the server only the Firebase Authentication management and Firestore data access it requires.

Supply VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID and VITE_FIREBASE_APP_ID to the build from the Firebase web app configuration. Rebuild when those change. Do not set any emulator variables in production.

The trained model and deterministic emergency rules run in the backend without a cloud LLM. Leave GEMINI_API_KEY unset unless external processing has been authorized. Seeded facility and clinician listings are illustrative. Clinical use, real emergency response and provider availability require separate validation.

## Verification

Confirm /api/health reports the correct Firebase project, emulators false, demoMode false and the expected model list. Check /api/records returns 401 without a token. Verify email sign-in, consent, role boundaries, concurrent booking and data persistence across a restart using synthetic test records. Staff accounts must first sign up and verify their emails. Assign claims through dist/set-role.cjs in the service environment using verified account UIDs and approved facility or doctor IDs. Public registration is for patients. Never assign a staff role from a client-provided role field.

The patient dashboard is at /en/dashboard, doctor workspace at /en/provider, hospital desk at /en/hospital and admin tools at /en/admin/providers and /en/admin/hospitals. Replace en with hi for Hindi.
