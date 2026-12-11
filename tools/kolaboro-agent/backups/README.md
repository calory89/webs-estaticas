# Kolaboro backups: not stored here

Removed from `main` on 11 Dec 2026 (security review).

This repository is public, and the database snapshots (`YYYY-MM-DD.json.gz`) and evidence files contain personal data
(client emails, phones, cases and messages), so they must not live here.

- The newest snapshot (2026-11-29) and its evidence files are kept in the private repo `calory89/claude-ops`,
  folder `data/kolaboro/backups`.
- The workflow `kolaboro-backup.yml` now stops at its first step while this repository is public.
- Older snapshots are still in the git history of this repository until the owner decides to purge it
  (or to make the repository private again). See `coord/SEGURIDAD-2026-12-11.md` in `calory89/claude-ops`.
- `restore_drill.py` needs a snapshot: run it against a copy taken from the private repo.
