# QR App

Membership cards with QR codes, built with React and Firebase. Members carry a card on their phone. Admins scan it, look people up, and see how the membership is growing across the Philippines.

![Demo: a member creates a card, an admin scans it, then browses members and analytics](docs/demo.gif)

The people in the demo are made up.

- **Member site:** sign in with Google, fill in a short profile, get a card. Each of the 18 regions has its own woven pattern, after [banig](https://en.wikipedia.org/wiki/Banig) mats.
- **Admin site:** scan cards, search members, and see sign-ups, scans, regions, ages and genders.
- **Regional admins:** see only the members and scans in their own region.

## Try it

You need Node 22.12 or later and Java 25 or later. You don't need a Firebase account: this runs on local emulators with sample members.

```bash
npm install
npm run demo
```

| Site | Address | Sign in with |
| --- | --- | --- |
| Member | http://localhost:5173 | Any made-up Google account |
| Admin, all regions | http://localhost:5174 | `main@example.com`, `demo-password` |
| Admin, Davao only | http://localhost:5174 | `davao@example.com`, `demo-password` |

## Security

- **Two separate sites.** Members and admins use different domains, and the member site contains no admin code.
- **The database decides who sees what.** [firestore.rules](firestore.rules) checks every read and write, so changing the page in a browser gains nothing. The [tests](tests/rules.test.ts) cover each role.
- **Admins are added by hand** in the Firebase console. Nobody can become an admin through the app.
- **QR codes hold only a member ID,** never a name or email. A code identifies a member but doesn't prove who is holding it, so check the photo or name too.
- **Strict browser rules** in [vercel.json](vercel.json) limit which scripts can run and which services the sites can contact.

## Set up your own

1. Create a Firebase project. In **Authentication**, turn on **Google** (members) and **Email/Password** (admins). Then create a **Firestore** database.
2. Copy `.env.example` to `.env` and fill it in from **Project settings > Your apps**.
3. Publish the database rules and index:

   ```bash
   npx firebase-tools deploy --only firestore --project your-project-id
   ```

4. Add an admin. Create the user under **Authentication**, then add a Firestore document at `admins/{their user UID}`:

   | Field | Main admin | Regional admin |
   | --- | --- | --- |
   | `role` | `main` | `regional` |
   | `region` | leave out | a code from [regions.ts](src/shared/regions.ts), such as `davao` |

5. Run `npm run dev` for the member site and `npm run dev:admin` for the admin site.

### Deploy to Vercel

Create two projects from this repository, each with its own domain and the settings from `.env`. On the admin project, also set `SITE=admin`. Add the member domain under **Authentication > Settings > Authorized domains**.

A build stops if a setting is missing, so an incomplete setup never replaces a working site.

Automatic deployments are off. To deploy `main` on every push, set `deploymentEnabled` in [vercel.json](vercel.json) to `{ "**": false, "main": true }`.

## Good to know

- Opening the admin site reads every member the admin can see, plus up to 12 months of scans. Firestore bills per read, so this suits memberships in the thousands, not the hundreds of thousands.
- If your profiles aren't in a collection called `members`, set `VITE_USERS_COLLECTION` and change the name in `firestore.rules`.

## Development

```bash
npm run lint
npm test             # logic
npm run test:rules   # database rules, needs Java
npm run build        # member site
npm run build:admin  # admin site
```

```
src/member   member site
src/admin    admin site
src/shared   used by both
```

## License

[MIT](LICENSE)
