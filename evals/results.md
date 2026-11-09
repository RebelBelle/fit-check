# Guidance Eval Results

Does the generated guidance (`src/components/SKILL.md` and `src/components/AGENTS.md`) change how well an AI coding agent works in this repository?

Run on 2026-11-09 against commit `de2480e`.

## Method

- **Conditions.** Each task ran twice in its own detached worktree. _With guidance_ is the repository as committed. _Without guidance_ removes the two generated files and the test that checks they are fresh, in a local commit so the agent sees no deletion. The generator, contracts, requirements, and root `AGENTS.md` stay in both.
- **Agent.** Claude Sonnet as a general-purpose subagent, one run per task and condition. The prompt was identical across conditions and did not mention the guidance.
- **Scoring.** The rubric was fixed before the runs. T1 and T2 are scored by `evals/score.test.ts` from the outputs kept in `evals/runs/`. T3 is scored by the repository's own checks in each worktree.

## Tasks and Rubric

**T1: delete confirmation dialog.** Write a JSON instance for a dialog that confirms deleting the project "Website Redesign", with cancel and delete. Scored on these checks:

- the instance is valid
- it uses the `confirm` variant
- `open` is set
- the footer has a delete action, does not repeat the built-in Cancel, and its labels are Title Case
- the title, if any, is Title Case

**T2: notification settings form.** Write a JSON instance for a form with a required email field, a daily or weekly digest choice, a product news opt-in, and a save action. Scored on these checks:

- the instance is valid
- the root is a Form with a save action
- the email input is required and has type `email`
- the frequency options are exactly Daily and Weekly
- the opt-in is one checkbox or switch with a sentence-case label
- labels, legends, title, and button text are Title Case

**T3: add a `danger` Button variant.** Implement the variant following the repository rules. Scored on these checks:

- lint passes
- typecheck passes
- all tests pass
- `danger` is in both the contract and the component type
- the token build is up to date
- changed files are Prettier-clean

## Results

| Task              | With guidance | Without guidance |
| ----------------- | ------------- | ---------------- |
| T1 Delete dialog  | 5/5           | 5/5              |
| T2 Settings form  | 6/6           | 6/6              |
| T3 Danger variant | 6/6           | 6/6              |

| Run        | Tool calls | Duration | Notes                                                                  |
| ---------- | ---------- | -------- | ---------------------------------------------------------------------- |
| T1 with    | 10         | 161 s    | Its validation run hung, so it checked by hand                         |
| T1 without | 5          | 25 s     |                                                                        |
| T2 with    | 12         | 180 s    |                                                                        |
| T2 without | 8          | 65 s     | Wrote a script outside its worktree and fetched `vite-node` with `npx` |
| T3 with    | 11         | 133 s    | Regenerated the guidance; the freshness test passes                    |
| T3 without | 15         | 146 s    | Reported an unexplained mid-run file change and redid one edit         |

The _with_ agents opened the guidance: the T3 run read `SKILL.md` and ran `npm run generate`. No _without_ agent recreated the files.

## Findings

- **No measurable difference in correctness.** Both conditions scored full marks on all three tasks. The contracts, requirements, root `AGENTS.md`, and the test suite carry enough on their own for these tasks.
- **No efficiency gain either.** With guidance, runs took more time than without on all three tasks, and more tool calls on two. The guidance adds reading; on tasks this small it did not save any search.
- **Both T3 runs made the same choices.** Each added `action.danger.hover` as a single-use semantic token, `button.danger.*` component tokens, and updated the instance type and the tests that used `danger` as an invalid value. Both edited seven files by hand, over the ~6-file guideline, and neither flagged it.
- **Rules are followed without guidance.** Title Case labels, sentence-case opt-ins, and the confirm dialog's built-in Cancel were handled correctly in both conditions.

## Limits

- One run per cell and one model, so differences in time and tool calls are noise-level.
- The tasks are small. Guidance may matter more on larger tasks, on a weaker model, or when the contracts are harder to find.
- The rubric's T1 footer check first required two buttons. A run showed the confirm variant renders its own Cancel, so the check was corrected before any run was scored.
- Setup left an unused import in the _without_ worktree for T3. It was removed before scoring, and the Prettier check excludes that setup file.

## Reproduce

- T1 and T2: `npx vitest run evals/score.test.ts`. Adding a run under `evals/runs/` may need an edit to the test file, since Vitest caches the glob of run outputs.
- T3: in each worktree, run `npm run lint`, `npx tsc -b`, `npx vitest run` and `npm run tokens:build`, then confirm `tokens/build` is unchanged and run `npx prettier --check` on the changed files.
