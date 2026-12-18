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
Seven Delhi NCR facilities link to their official sites in facilities.ts. Coordinates approximate neighbourhoods and department listings are incomplete. Availability is unknown. Never join training bookings or capacity to these records. Medulance handles ambulance requests externally. RGCIRC BillPay handles only its own bills. Neither returns transaction status to this app.
