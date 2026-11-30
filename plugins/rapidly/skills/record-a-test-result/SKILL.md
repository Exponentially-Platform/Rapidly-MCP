---
name: record-a-test-result
description: Use when someone has run a test for an idea saved in Rapidly, such as a Fake Door page, landing page, pre-order, sign-up form, pilot or customer conversations, and wants to record what customers did and decide whether to continue, change or stop. Rapidly saves the observation against the experiment without overwriting history, then gives a traceable recommendation. Don't use it for ideas that haven't been tested yet; use test-an-idea instead.
---

# Record a test result and decide

A test only helps if the result is written down against the idea and someone makes a call. Rapidly keeps every observation and decision with the experiment, so the team can see why an idea moved forward or stopped.

## Run it

1. Find the idea. If the user gives a project ID, use it. If they give a Rapidly link or a name, call `list_ideas` and match the link to `project_url`, or the name to `title`, to get the `project_id`. Confirm with the user if more than one idea could match.
2. Call `get_idea` with the `project_id`. Find the experiment they ran in `experiments` and note its `experiment_id`. Results can only be added to the idea's current experiment set.
3. Get the facts of what happened: how many people saw the test, how many took the action, over what dates, and anything unusual. Ask for the numbers if the user only gives an impression.
4. Call `record_test_result` with the `experiment_id` and an `observation` of what actually happened. Where there are counts, add `numerator` (people who took the action) and `denominator` (people who saw the test), and `occurred_at` as a date such as 2026-11-05. With whole-number counts, Rapidly marks the experiment complete and works out whether it passed its pass mark. If a number was wrong earlier, record a correction: send `corrects_evidence_id` with the `evidence_id` of the earlier result from `get_idea`'s `active_evidence`. Never invent evidence.
5. Call `decide_idea` with the `project_id`. Rapidly saves an advisory recommendation, `continue`, `change` or `stop`, with its interpretation and reasoning.
6. Show the user the result against the pass mark set before the test, Rapidly's recommendation and its reasoning, and the idea's link, `project.project_url`.

## What to tell the user

- The recommendation is advice. The team decides, and Rapidly doesn't stop or close the idea on its own.
- Record what customers did, not what they said they'd do.
- If the recommendation is to continue or change, the next step is usually another small test. Offer the `test-an-idea` skill with the same `project_id`.

Keep personal data about customers out of the observations. Counts and dates are enough.
