# How I used AI

I used AI as a tool throughout the task — mostly to move faster on boilerplate, think through edge cases, and get a second opinion on implementation decisions. Final calls on data model, scope, UX behavior, and structure were mine.

## Where AI helped

- Scoping: breaking the brief into a realistic feature list for the available time
- Scaffolding repetitive parts: initial drafts of some hooks, dialog components, and repository functions
- Edge case review: running through upload, rename, and deletion flows to catch things I might skip
- Test suggestions: naming which pure functions were worth testing
- Documentation: first draft of the README structure

## Example prompts

- "Break this take-home into a realistic 4–6 hour scope. Prioritize working flows over extra features."
- "Suggest a data model for nested folders that would map cleanly to PostgreSQL later."
- "Review this folder deletion logic — can nested files survive as orphans in IndexedDB?"
- "Check the rename flow for files. What happens if the user types the name without the .pdf extension?"
- "This modal animation briefly jumps when opening. What's the issue?"

## Where AI was wrong or needed correction

**Overengineered the folder model.** The first suggestion stored `null` for root items. That caused an awkward special case in the Dexie compound index (`[dataRoomId+parentId]` doesn't behave well with `null`). I switched to a `__root__` string sentinel, which kept root and nested queries on the same code path.

**Suggested react-pdf early on.** The requirement is preview only, so I dropped it. The browser's built-in PDF renderer via an object URL is lighter, more reliable, and doesn't need a Web Worker. Less is more here.

**Modal animation conflict.** An early version animated both position and opacity on the same element. That caused a visible jump when the dialog opened. The fix was to put centering on a wrapper element and only animate opacity and scale on the dialog itself. Large modals (PDF preview) skip the scale entirely and just fade.

**Scaffolded unused test libraries.** The initial devDependencies included `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, and `jsdom`. None of those ended up being used — the tests cover pure functions and only need vitest. I removed them.

## How I verified the result

- Manually walked through the main flows: create room, create folders, upload PDFs, rename, delete, preview, reload
- Checked edge cases by hand: empty names, duplicate names, recursive delete, non-PDF files, navigating to a deleted room URL
- Ran `npm run check` (tests + typecheck + lint + production build)
- Verified `npm install` on a clean setup produces no errors and resolves only from the public npm registry
