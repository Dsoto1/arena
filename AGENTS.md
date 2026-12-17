# Flavius Rule Arena

Read [CLAUDE.md](CLAUDE.md) for the game, build and owner rules. Follow [docs/PROCESS.md](docs/PROCESS.md) for **every** session, including Astra, Claude and delegated builders. Start with the current queue on GitHub, even when the checked-out branch has an older copy.

```sh
git fetch origin refs/heads/wip/astra-oversight:refs/remotes/origin/wip/astra-oversight refs/heads/claude/flavius-game-improvements-yg8qx0:refs/remotes/origin/claude/flavius-game-improvements-yg8qx0
git show origin/wip/astra-oversight:docs/QUEUE.md
git show origin/claude/flavius-game-improvements-yg8qx0:tools/plans/BATON
sh tools/baton.sh status
```

Read the latest integration handoff and decisions, the release notes for your item and [Astra's review](docs/audits/astra/MASTER.md). Confirm the owner approved the work. Check the queue and baton together before editing. If the fetch fails, resolve the stale state before claiming work. Coordinate overlapping files through the lead. Keep reviews, fixes and releases distinct. Publish evidence and the next action when handing off.
