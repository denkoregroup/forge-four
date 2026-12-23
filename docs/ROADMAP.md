# Forge Four roadmap

Goal: a reliable workout tracker for the owner and invited family.

## Decisions
- Name: Forge Four
- Invite only
- Every merge is approved by the owner; each change gets an issue and a draft PR
- Host on Vercel; add Supabase sync later
- Finished work is tracked in a private changelog, updated after each merge. This roadmap only lists what is next.

## Rules for agents
- Work in the order below, one issue per PR
- Run `npm test` and `npm run build` before opening a PR
- Never rename the `forge-four:` storage keys or change saved data shape without a migration
- Do not deploy while a workout is in progress
- After a merge, add a row to the private changelog

## In order

1. [Sync to the cloud (#7)](https://github.com/denkoregroup/forge-four/issues/7)
2. [Add invite-only accounts (#13)](https://github.com/denkoregroup/forge-four/issues/13)
3. [Deploy to a permanent address (#2)](https://github.com/denkoregroup/forge-four/issues/2)
4. [Add a Done button to the number picker (#29)](https://github.com/denkoregroup/forge-four/issues/29)
5. [Edit which option you did in a past session (#30)](https://github.com/denkoregroup/forge-four/issues/30)
6. [Show what you logged on a collapsed exercise (#31)](https://github.com/denkoregroup/forge-four/issues/31)
7. [Hint last time's option on either/or exercises (#32)](https://github.com/denkoregroup/forge-four/issues/32)
8. [Install on the phone and work offline (#3)](https://github.com/denkoregroup/forge-four/issues/3)
9. [Check timers on the real phone (#4)](https://github.com/denkoregroup/forge-four/issues/4)
10. [Store the program in app data (#23)](https://github.com/denkoregroup/forge-four/issues/23)
11. [Give each account its own program (#14)](https://github.com/denkoregroup/forge-four/issues/14)
12. [Edit an exercise in the app (#24)](https://github.com/denkoregroup/forge-four/issues/24)
13. [Add, remove and reorder exercises in a day (#25)](https://github.com/denkoregroup/forge-four/issues/25)
14. [Edit the options on either/or exercises (#26)](https://github.com/denkoregroup/forge-four/issues/26)
15. [Swap an exercise for just today (#27)](https://github.com/denkoregroup/forge-four/issues/27)
16. [Change which weekday each workout falls on (#28)](https://github.com/denkoregroup/forge-four/issues/28)

Items 10 and 12 to 16 belong to [Epic: Customize your program (#34)](https://github.com/denkoregroup/forge-four/issues/34).

## Backlog
- Coach chat inside the app ([#15](https://github.com/denkoregroup/forge-four/issues/15)), optional since plans can be made in a Claude session
- Send workouts to Apple Health ([#60](https://github.com/denkoregroup/forge-four/issues/60)), on hold until the owner says to start
