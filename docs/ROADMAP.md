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
4. [Improve the look and feel (#6)](https://github.com/denkoregroup/forge-four/issues/6)
5. [Install on the phone and work offline (#3)](https://github.com/denkoregroup/forge-four/issues/3)
6. [Check timers on the real phone (#4)](https://github.com/denkoregroup/forge-four/issues/4)
7. [Sync to the cloud (#7)](https://github.com/denkoregroup/forge-four/issues/7)
8. [Add invite-only accounts (#13)](https://github.com/denkoregroup/forge-four/issues/13)
9. [Give each account its own program (#14)](https://github.com/denkoregroup/forge-four/issues/14)
10. [Coach chat that drafts a workout plan (#15)](https://github.com/denkoregroup/forge-four/issues/15)

## Backlog
- Progress charts
- Personal record badges
- Edit the program inside the app
