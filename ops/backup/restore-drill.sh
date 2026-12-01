#!/usr/bin/env bash
# OBS-03: monthly restore drill. Restores last night's backup to a scratch cluster on the
# staging VPS, runs sanity queries, and reports how long recovery took. Fails loudly.
set -euo pipefail

STANZA=plusmcq
TARGET=/var/lib/postgresql/17/drill
PORT=55432
STARTED=$(date +%s)

pg_ctlcluster 17 drill stop 2>/dev/null || true
rm -rf "$TARGET" && mkdir -p "$TARGET" && chown postgres:postgres "$TARGET"

sudo -u postgres pgbackrest --stanza="$STANZA" --pg1-path="$TARGET" --type=time \
  --target="$(date -u -d 'today 00:00' '+%Y-%m-%d %H:%M:%S+00')" --target-action=promote restore

sudo -u postgres /usr/lib/postgresql/17/bin/pg_ctl -D "$TARGET" -o "-p $PORT" -w start

q() { sudo -u postgres psql -p "$PORT" -d plusmcq -Atc "$1"; }
QUESTIONS=$(q "select count(*) from question where verified")
ATTEMPTS=$(q "select count(*) from attempt where created_at > now() - interval '2 days'")
PAYMENTS=$(q "select count(*) from payment where status = 'paid'")

sudo -u postgres /usr/lib/postgresql/17/bin/pg_ctl -D "$TARGET" -w stop
ELAPSED=$(( $(date +%s) - STARTED ))

echo "restore drill ok: ${ELAPSED}s, verified questions=${QUESTIONS}, recent attempts=${ATTEMPTS}, paid=${PAYMENTS}"
[ "$QUESTIONS" -gt 0 ] && [ "$PAYMENTS" -gt 0 ] || { echo "restore drill FAILED: empty tables" >&2; exit 1; }
