# Usernames

Visiting by link works on its own. Visiting by username needs a small shared store. The free Firebase plan is enough, and no card is needed.

1. Go to https://console.firebase.google.com and create a project. Google Analytics can stay off.
2. **Build → Authentication → Get started → Anonymous → Enable.**
3. **Build → Firestore Database → Create database**, in production mode, with any location.
4. On its **Rules** tab, replace everything with `firestore.rules` from this folder, then **Publish**.
5. **Project settings → General → Your apps → Web (`</>`)**. Register an app and copy `projectId` and `apiKey`.
6. Put both into `POST` at the top of `visit.js`.

The `apiKey` only names the project and is meant to be public. The rules are what protect the gardens.

What is stored for each username: flowers, weather, outfits, brick builds, the house, and a face emoji. Never photos, letters, special days, messages or real names.
