# Firebase Authentication

The seller account flow can use Firebase Authentication for email/password
sign-in and password-reset emails. Shop, product, and profile data still live
in this browser's demo storage; Firebase Auth does not make that data shared
between devices.

## Set up Firebase

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Register a Web app in Project settings and copy its web configuration.
3. In **Authentication → Sign-in method**, enable **Email/Password**.
4. In **Authentication → Settings → Authorized domains**, add `localhost` and
   the domain where SuroCraft is deployed.
5. Copy `.env.example` to `.env` and replace the four values with the Web app's
   `apiKey`, `authDomain`, `projectId`, and `appId`.
6. Restart the Vite dev server after changing `.env`.

The `.env` file is ignored by Git. Firebase web configuration is used by the
browser SDK; never put service-account credentials or private keys in the
frontend.

## Password reset

The **Lupa kata sandi** form sends Firebase's password-reset email to the
seller's registered email address. Gmail users receive it in their Gmail inbox.
The sender and message branding are configured under **Authentication →
Templates** in Firebase; this does not send mail through the seller's Gmail
account.

New seller registrations are also created in Firebase Authentication. Existing
browser-only seller accounts are added to Firebase the first time they sign in
successfully after Firebase is configured. Demo admin and sample accounts
continue to use the local demo login.

Without Firebase configuration, the application retains its browser-only demo
login and displays a setup error if a password-reset email is requested.