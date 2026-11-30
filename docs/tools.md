# What Rapidly can do

You normally ask for the outcome in plain English. Your agent chooses the Rapidly tools needed to do the work.

## Standard catalogue

The default Rapidly catalogue contains seven tools. A connection receives only the tools permitted by its approved OAuth scopes and team access:

| Tool | What it does | Access it needs |
|---|---|---|
| `test_idea` | Saves or resumes one idea, then builds its Canvas, measurable hypothesis, three to five saved experiment options, recommendation and one build prompt. | Validate ideas (`validate:run`) |
| `find_ideas` | Generates and saves the requested number of ideas, from 1 to 20, from a company, problem or open brief. Each idea comes with up to three public sources. | Generate ideas (`ideas:generate`) |
| `list_ideas` | Lists ideas in the Rapidly team authorised by the connection, with each idea's project ID and link. | Read your ideas (`ideas:read`) |
| `get_idea` | Returns one saved idea with its Canvas, hypothesis, experiment options, prompt, evidence and decisions. | Read your ideas (`ideas:read`) |
| `record_test_result` | Appends real observations and numbers to an experiment in the idea's current set, or records a correction without overwriting history. A count of people who acted out of people who saw the test also marks the experiment complete and sets its pass or fail against the pass mark. | Create and update your experiments (`experiments:write`) |
| `decide_idea` | Interprets the recorded evidence and saves a traceable continue, change or stop recommendation. It needs at least one recorded result. It doesn't change the idea's lifecycle automatically. | Run the method (`method:run`) |
| `choose_next_idea` | Compares saved ideas and shows scores, evidence gaps, uncertainty, rationale and a suggested next tool call for every candidate considered. By default it compares the 50 most recently updated ideas. | Run the method (`method:run`) |

Every result for a saved idea includes a `project` receipt with its `project_id` and `project_url`, the idea's page in Rapidly.

For a complete first run, ask Rapidly to test the idea. Your agent should repeat `test_idea` with the saved project while the result says `in_progress`. Completed work is saved at every stage, so a safe retry resumes from the first missing stage without creating another idea or charge.

## Advanced method catalogue

Connect to `https://www.rapidly.co/mcp/?catalog=advanced` only when you need direct control of a method stage. It includes the seven standard tools plus:

| Tool | What it does | Access it needs |
|---|---|---|
| `design_lean_canvas` | Creates or revises a complete Lean Canvas on one saved idea. | Design your lean canvas (`canvas:design`) |
| `design_hypothesis` | Creates or revises the measurable hypothesis on the same saved idea. | Design your hypothesis (`hypotheses:design`) |
| `design_experiments` | Saves every useful experiment option, identifies the recommended first experiment and generates its build prompt. It needs a saved Canvas and hypothesis. | Design your experiments (`experiments:design`) |

Editing ideas, experiments and team knowledge by hand happens in the Rapidly web app. Those functions are not MCP tools.

The tools available to an agent depend on the team and access you approve when connecting. Rapidly checks that access on every request. A personal token has the access every tool needs.

## Limits and errors

- A request body can be up to 1 MiB.
- A result over 40,000 bytes comes back as `truncated: true` with a message. Ask for a narrower result, such as a smaller `limit`.
- Rapidly limits how often one connection can call it. A limited call returns `rate_limited` and says how many seconds to wait.
- A refused tool call returns `isError: true` with `error.code` and `error.message`, plus `error.fields` for invalid arguments and `error.retry_after` when waiting will help.
- The catalogue is fixed for a session. To switch between the standard and advanced catalogues, reconnect.
