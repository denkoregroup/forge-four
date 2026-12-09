# Forge Four roadmap

Goal: a reliable workout tracker on one phone, for personal use.

## Decisions
- Name: Forge Four
- Personal use only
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
3. [Install on the phone and work offline (#3)](https://github.com/denkoregroup/forge-four/issues/3)
4. [Check timers on the real phone (#4)](https://github.com/denkoregroup/forge-four/issues/4)
5. [Fix logging gaps (#5)](https://github.com/denkoregroup/forge-four/issues/5)
6. [Improve the look and feel (#6)](https://github.com/denkoregroup/forge-four/issues/6)
7. [Sync to the cloud (#7)](https://github.com/denkoregroup/forge-four/issues/7)

## Backlog
- Progress charts
- Personal record badges
- Edit the program inside the app
