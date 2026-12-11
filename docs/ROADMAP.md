# Forge Four roadmap

Goal: a reliable workout tracker for the owner and invited family.

## Decisions
- Name: Forge Four
- Invite only
- Every merge is approved by the owner; each change gets an issue and a draft PR
- Host on Vercel; add Supabase sync later

## Rules for agents
- Work in the order below, one issue per PR
- Run `npm test` and `npm run build` before opening a PR
- Never rename the `forge-four:` storage keys or change saved data shape without a migration
- Do not deploy while a workout is in progress

## Completed
Four-day program with cool-downs, set logging, rest and round timers, history, new-week reset, JSON import, copy backup.

## In order

1. [Put the app in its repo (#1)](https://github.com/denkoregroup/forge-four/issues/1)
2. [Deploy to a permanent address (#2)](https://github.com/denkoregroup/forge-four/issues/2)
3. [Fix logging gaps (#5)](https://github.com/denkoregroup/forge-four/issues/5)
4. [Set a goal and training level (#18)](https://github.com/denkoregroup/forge-four/issues/18)
5. [Suggest program adjustments from logged sessions (#44)](https://github.com/denkoregroup/forge-four/issues/44)
6. [Suggest safe next targets (#19)](https://github.com/denkoregroup/forge-four/issues/19)
7. [Show progress for each exercise (#20)](https://github.com/denkoregroup/forge-four/issues/20)
8. [Improve the look and feel (#6)](https://github.com/denkoregroup/forge-four/issues/6)
9. [Install on the phone and work offline (#3)](https://github.com/denkoregroup/forge-four/issues/3)
10. [Check timers on the real phone (#4)](https://github.com/denkoregroup/forge-four/issues/4)
11. [Sync to the cloud (#7)](https://github.com/denkoregroup/forge-four/issues/7)
12. [Add invite-only accounts (#13)](https://github.com/denkoregroup/forge-four/issues/13)
13. [Give each account its own program (#14)](https://github.com/denkoregroup/forge-four/issues/14)

## Backlog
- Coach chat inside the app (#15), optional since plans can be made in a Claude session
