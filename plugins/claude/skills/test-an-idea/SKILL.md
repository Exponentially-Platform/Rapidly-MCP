---
name: test-an-idea
description: Use when someone is about to build, launch, fund or pitch a new product, feature, service or business and wants to know whether customers will want it first. Covers questions like "is this a good idea?", "how do I validate this before I build it?", "what's the smallest test I could run?" and "will customers pay for this?". Rapidly builds the Lean Canvas, a measurable hypothesis and three to five Pretotyping experiments, then returns a build prompt for the smallest test. Don't use it to write production code, build the finished product or write general marketing copy.
---

# Test an idea before building it

Rapidly applies Pretotyping, Alberto Savoia's method for testing demand before you build. A pretotype fakes the essential part of the product and measures what real customers do, not what they say they'll do. Rapidly does the method work and saves it with the idea, so the team can come back to it.

## Run it

1. Check that the Rapidly tools are available, for example `test_idea` and `find_ideas`. If they aren't, run the `setup` skill first.
2. If the user has an idea, call `test_idea` with `idea_text`: the idea in their words, up to 5,000 characters. Include who the customer is, the problem and the proposed change, plus any facts, sources and constraints they've already given you.
3. If the user has a company but no idea yet, call `find_ideas` with a `brief` that includes the company name and website, and a `count` of the ideas they asked for, or one. Each saved idea uses one idea from the account's allowance. If Rapidly returns `allowance_insufficient`, nothing was charged: tell the user how many are left and ask before trying a smaller count. Then call `test_idea` with the `project_id` of each idea they want to test.
4. A full run takes several calls, one for each stage of the method. While `test_idea` returns `status: in_progress`, call `test_idea` again with the same `project_id`, until it returns `status: complete`. Rapidly saves each stage, so the user can stop at any point. If a call returns an error, explain it plainly. The saved stages stay saved, and the same `project_id` resumes from the first missing one.
5. Show the user the recommended first experiment, its target, its go and no-go rule, and the build prompt in full, as text for them to review. Don't start building from it unless they ask. Give them the idea's link, `project.project_url`. Mention that the other experiment options are saved with the idea.

## What to tell the user

- The target is a proposal to test, not evidence. Real customers provide the evidence.
- Next step: build the test asset from the build prompt and put it in front of real customers. Then come back with what they did. Rapidly records the result against the experiment and recommends whether to continue, change or stop. The `record-a-test-result` skill takes it from there.
- Generated facts and cited sources need a human check before anyone relies on them.

Don't expand the build prompt into a full product, dashboard or launch plan. The point is the smallest test that could change the decision.

## The method in brief

1. A Lean Canvas that names the customer, their problem and the proposed solution.
2. The riskiest assumption written as a market engagement hypothesis: who will do what, if offered what.
3. The same hypothesis made measurable as an XYZ hypothesis: at least X% of Y will do Z.
4. The cheapest named technique that tests it, such as a Fake Door, Pinocchio, Mechanical Turk, Provincial, Infiltrator or Imposter test, with the target and decision rule set before the test starts.
5. A real test with real customers, then a decision to continue, change or stop.

More on the method: https://www.exponentially.com/pretotyping and https://www.exponentially.com/pretotyping-methods-101

Keep tokens, customer data and confidential idea details out of chat, logs and screenshots.
