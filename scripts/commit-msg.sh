#!/bin/sh
# This hook refuses a commit message that has a bad shape.
# Argument 1 is the path of the file that contains the message.

MAX=72

# Git removes the comment lines later. Remove them here too.
SUBJECT=$(grep -v '^#' "$1" | sed -n '1p')
SECOND=$(grep -v '^#' "$1" | sed -n '2p')

# Git and its tools write these subjects. Do not check them.
case "$SUBJECT" in
  Merge\ * | Revert\ * | fixup!\ * | squash!\ * | amend!\ *) exit 0 ;;
esac

LENGTH=$(printf '%s' "$SUBJECT" | wc -m | tr -d ' ')

if [ "$LENGTH" -gt "$MAX" ]; then
  echo "commit-msg: the subject has $LENGTH characters. The maximum is $MAX." >&2
  echo "Write a short subject, then an empty line, then the details in the body." >&2
  exit 1
fi

if [ -n "$SECOND" ]; then
  echo "commit-msg: line 2 must be empty. It divides the subject from the body." >&2
  exit 1
fi
