#!/bin/sh
# Chire Coffee — automatic deploy for Gojo cPanel.
# A cron job runs this every 5 minutes. If GitHub "main" has a new commit,
# it updates the cPanel Git copy and copies the site into public_html,
# exactly like cPanel's "Update from Remote" + "Deploy HEAD Commit".
# Log: ~/logs/autodeploy.log

REPO="$HOME/repositories/chire-coffee-export"
DEST="$HOME/public_html/"
LOG="$HOME/logs/autodeploy.log"
GIT=/usr/local/cpanel/3rdparty/bin/git
[ -x "$GIT" ] || GIT=git

say() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" >>"$LOG"; }

# one run at a time
if command -v flock >/dev/null 2>&1; then
  exec 9>"$HOME/.autodeploy.lock"
  flock -n 9 || exit 0
fi

cd "$REPO" || { say "repo missing: $REPO"; exit 1; }
"$GIT" fetch -q origin main 2>>"$LOG" || { say "fetch failed"; exit 1; }
OLD=$("$GIT" rev-parse HEAD)
NEW=$("$GIT" rev-parse origin/main)
[ "$OLD" = "$NEW" ] && exit 0

"$GIT" reset -q --hard "$NEW" 2>>"$LOG" || { say "checkout failed for $NEW"; exit 1; }

# Safety: never deploy without the ignore list that protects admin uploads.
grep -q '^/uploads/gallery/' .deployignore 2>/dev/null || { say "ABORT $NEW: .deployignore missing uploads protection"; exit 1; }

if /bin/rsync -rlt --omit-dir-times --delete --chmod=D755,F644 \
     --exclude=/uploads/gallery/ --exclude-from=.deployignore ./ "$DEST" 2>>"$LOG"; then
  say "deployed $NEW ($("$GIT" log -1 --format=%s))"
else
  say "rsync FAILED for $NEW"
  exit 1
fi
