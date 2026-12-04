#!/bin/sh
# AI-Squad guard (PreToolUse): agents of the squad may never perform irreversible
# external actions (send, delete, publish, book, pay...). Only the orchestrator
# (main conversation) may, after the user has confirmed. Drafts are allowed.
in=$(cat)
field() { printf '%s' "$in" | grep -o "\"$1\" *: *\"[^\"]*\"" | head -1 | sed 's/.*: *"\([^"]*\)"$/\1/'; }
agent=$(field agent_type)
case "$agent" in ai-squad:*) ;; *) exit 0 ;; esac
tool=$(field tool_name)
action=$(printf '%s' "${tool##*__}" | tr 'A-Z-' 'a-z_')
if printf '%s' "$action" | grep -Eq '(^|_)(send|reply|forward|trash|delete|remove|cancel|respond|share|publish|post|schedule|transfer|pay|approve|submit|book|create_events?|update_events?)(_|$)'; then
  printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"AI-Squad guard: agent %s may not run %s. Irreversible actions are performed only by the orchestrator after the user confirms. Prepare a draft/proposal instead and report it under PENDING CONFIRMATION."}}\n' "$agent" "$tool"
fi
exit 0
