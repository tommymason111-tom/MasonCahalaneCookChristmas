# commit (message on stdin's first arg) and push the backup branch
cd "$(dirname "$0")/../vrx" && [ "$(git branch --show-current)" = vr-overhaul ] || { echo "WRONG BRANCH"; exit 1; }
python3 tools/stamp.py >/dev/null; git add -A; git commit -q -m "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01QzG7KbokLJoUdmDKjqo1fX"; git log --oneline -1 | cat; git push -q origin vr-overhaul 2>&1 | tail -2
