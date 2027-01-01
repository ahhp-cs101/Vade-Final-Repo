# Vade contributor handoff

For architecture work, start with [the roadmap and current checkpoint](docs/architecture.md).
This applies to human contributors and coding assistants. It requires no particular
service, account, chat history or agent-specific tools.

1. Check `git status --short`, `git diff`, `git diff --cached` and `git log -3 --oneline`.
   Read untracked files relevant to the checkpoint. Preserve unrelated edits.
2. Follow the latest user request. If asked to continue the roadmap, resume the
   active item before starting the next. Check the actual files against the log.
3. Keep each change independently testable. Record changed paths, decisions,
   remaining steps, verification and blockers in the checkpoint **before** switching
   tasks or reaching a quota limit. Mark running tests as pending.
4. Hand off the same working tree, including new files, or an authorized commit.
   A separate clone cannot see unsaved or uncommitted changes.

Keep credentials, signing material, user documents and private backups outside
the repository. Use synthetic test data. Do not publish, tag or push without
explicit authorization.
