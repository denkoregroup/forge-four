# Accounts

Forge Four is invite-only. There is no public signup and no password.

- The owner invites people by email from the Supabase dashboard.
- To sign in, a person enters their email and then the code sent to it. The phone stays signed in afterward.
- Each person has a profile with a role (owner or member) and an on/off switch. An account that is turned off is signed out the next time the app is online.
- The database rules let each person read only their own profile. Owners can read all profiles and change roles. Workouts will follow the same rule when sync arrives, with no owner exception.
- Without the Supabase settings (local work), the app skips sign-in and uses only on-device data.

The email template for the sign-in code must show the code, not only a link. Database changes live in `supabase/migrations` and go through a pull request like any other change.
