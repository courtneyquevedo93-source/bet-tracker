BET TRACKER — personal sports-betting log
=========================================

Quick start
-----------
1. Unzip this folder anywhere.
2. Double-click  start.bat   (Windows). The app opens in your browser.
   (Needs nothing installed: it uses Node or Python if present, otherwise
   just opens the pages. One thing to know: data only syncs between the
   two pages when you launch it via start.bat, not by double-clicking an
   html file directly.)

It's 100% local. Nothing is uploaded or synced; all data is saved in your
own browser and never leaves your machine. Manual tracking only — no
bookmaker or payment connection.

What it does
------------
Two pages, both with team/venue auto-fill suggestions:

  index.html   — Bet ledger: log each bet (stake, decimal odds, win/loss/
                 push/void), track profit, ROI, and search. Export CSV.
                 You can tie a bet to a logged game; the ledger then shows
                 how your linked bets are doing as a group.
  sports.html  — Game log: record any game with prediction context —
                 sport, teams, venue, date, rest days, weather, injuries,
                 matchup notes, referee fields — plus your call on the
                 winner, against the spread, and over/under. It computes
                 honest win-rate patterns from YOUR logged games (a row
                 only "counts" once it has enough samples). Export CSV.

Sports & venues included: NFL, NBA, NHL, WNBA, MLB, MLS/soccer, and
college football + basketball (2026 Power Four, Group of Six, and major
basketball mid-majors).

Saved in this browser only. Clearing browser data removes your logs.
