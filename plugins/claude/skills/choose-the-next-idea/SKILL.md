---
name: choose-the-next-idea
description: Use when a team has several ideas saved in Rapidly and wants to know which one to test next, where the evidence gaps are, or how its idea portfolio is tracking. Rapidly compares the saved ideas and explains the scores, gaps, uncertainty and rationale for each one. Don't use it to generate new ideas; use test-an-idea or find_ideas for that.
---

# Choose the next idea to test

Most teams have more ideas than time to test them. Rapidly compares the ideas the team has already saved and recommends where the next experiment will teach the most.

## Run it

1. Call `choose_next_idea`. It reads the team's saved ideas without changing them, by default the 50 most recently updated. It returns `selected_project` and every candidate with its scores, `evidence_gaps`, `uncertainty`, `rationale` and the step it would take next.
2. Show the user the recommended idea, the evidence gap it closes and why it ranked first. Include the runner-up and what would change the order. Give the link to each idea you name, `project.project_url`.
3. Say which step the idea needs next, and take it if the user agrees:
   - `test_idea`: the idea's Canvas, hypothesis or experiments aren't finished. Continue with the `test-an-idea` skill and its `project_id`.
   - `get_idea`: the recommended experiment is ready to run. Show its build prompt and target so the team can run it.
   - `decide_idea`: new results haven't been interpreted yet. Continue with the `record-a-test-result` skill from the decision step.

## What to tell the user

- The ranking is based on what's saved in Rapidly. An idea with a ready experiment and no results ranks highest, then one with new results that haven't been interpreted. An idea with an up-to-date decision ranks lowest.
- Picking an idea doesn't fund it. It decides what to test next.
