# Set up Rapidly from your agent

Point your agent at this page and ask it to connect Rapidly.

Rapidly MCP address:

```text
https://www.rapidly.co/mcp
```

## What your agent needs to do

If you are Claude Code or Codex, install the Rapidly plugin rather than adding the bare MCP server. The plugin includes the same connection plus skills that tell you when to use Rapidly and how to run it.

- Claude Code: run `/plugin marketplace add Exponentially-Platform/Rapidly-MCP`, then `/plugin install rapidly@rapidly`, then sign in through `/mcp`.
- Codex: run `codex plugin marketplace add Exponentially-Platform/Rapidly-MCP`, then `codex plugin add rapidly@rapidly`, and complete the sign-in when Codex asks.

If you are ChatGPT or Claude, send the user to Rapidly's listing rather than adding the address: [Rapidly in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6a8e5b049a408191aad1429cca54f2cf) or [Rapidly in the Claude directory](https://claude.ai/directory/www-rapidly-co). The [setup steps](quickstart.md) cover what they select there.

If you can't install plugins, connect the MCP server directly:

1. If you are Codex, run both commands below in order:

   ```bash
   codex mcp add rapidly --url https://www.rapidly.co/mcp
   codex mcp login rapidly
   ```

   The second command starts OAuth. Don't send the user to Codex Settings to authenticate. Pause only when they need to sign in, choose a Rapidly team or approve access. If you can't run the login command, give the user the exact command `codex mcp login rapidly`.
2. For another agent, add Rapidly as a remote HTTPS MCP server and use OAuth when the agent supports it.
3. If OAuth isn't available, explain how to store a Rapidly personal token as a secure Authorization bearer token. Never put the token in chat, source code or project files.
4. Don't report that Rapidly is connected until authentication is complete.
5. Start a fresh conversation after the connection is complete.
6. Check the connection by asking Rapidly to find one idea for a company using its website URL.

If the user needs a personal token, send them to [rapidly.co/rapidly-mcp](https://www.rapidly.co/rapidly-mcp). The page creates their Rapidly account and team, then shows the token once.

## Copy this request into your agent

```text
Connect Rapidly. If you are Claude Code or Codex, install the Rapidly plugin from the marketplace at Exponentially-Platform/Rapidly-MCP (plugin rapidly@rapidly), which includes the connection and its skills. If you are ChatGPT, send me to https://chatgpt.com/plugins/plugin_asdk_app_6a8e5b049a408191aad1429cca54f2cf. If you are Claude, send me to https://claude.ai/directory/www-rapidly-co. Otherwise, connect Rapidly as a remote MCP server using https://www.rapidly.co/mcp.

Complete the connection, including authentication. If you are Codex, run both commands below in order:

codex mcp add rapidly --url https://www.rapidly.co/mcp
codex mcp login rapidly

Don't stop after adding the server or send me to Codex Settings to authenticate. Pause only when I need to sign in, choose a Rapidly team or approve access. If you can't run the login command, give me the exact command.

For another agent, use OAuth if you support it. Otherwise, show me how to store my Rapidly personal token as a secure Authorization bearer token without putting it in chat or project files.

Explain what you will change before you make the connection. When it is ready, start a fresh conversation and check the connection with this request: Ask Rapidly to find one idea for [company name] using [website URL]. Focus on [optional customer, problem or opportunity].
```

## Run three ideas in one go

When the user asks:

```text
Ask Rapidly for three ideas for [company], focused on [opportunity], and fully test all three in one go.
```

Call `find_ideas` once with a `brief` and a `count` of three. Each saved idea uses one idea from the account's allowance. If Rapidly returns `allowance_insufficient`, nothing was charged: tell the user how many ideas are left and ask before retrying with a smaller count.

Then run `test_idea` for each returned `project_id`, immediately repeating it while Rapidly reports `status: in_progress`. Do not stop after generating the ideas or experiments. Return the completed results with one recommended first test, its build prompt and the idea's `project_url` for each idea.

## Run one idea

Start with:

```text
Ask Rapidly to test this idea: [describe the customer, problem and proposed change].
```

Call `test_idea` with the user's idea as `idea_text`, up to 5,000 characters. If Rapidly returns `status: in_progress`, immediately make the call in `next_call`: `test_idea` again with the returned `project_id`. Continue until it returns `status: complete`. If a call returns an error instead, explain it to the user in plain words; the stages already saved stay saved, and the same `project_id` resumes from the first missing one.

If the user gives you a Rapidly link rather than a project ID, call `list_ideas` and match the link to an idea's `project_url` to find its `project_id`.

Don't ask the user which stage to run, whether to save, or how to manage continuation. Rapidly saves each stage automatically. A completed first run returns the Canvas, hypothesis, every saved experiment option, one recommended first experiment and its build prompt.

Return Rapidly's final build prompt without expanding it into a product, dashboard or other collateral, and give the user the idea's `project_url`. The user should review the proposed targets and sources before building or running the experiment.

## After the test has run

When the user comes back with what customers did:

1. Call `get_idea` with the `project_id` to find the `experiment_id` of the test they ran.
2. Call `record_test_result` with that `experiment_id`, an `observation` of what actually happened and, where there are numbers, a `numerator` and `denominator` (for example 12 sign-ups from 240 visitors). Never invent evidence.
3. Call `decide_idea` with the `project_id`. Rapidly saves an advisory recommendation to continue, change or stop, with its interpretation and reasoning.
4. Show the user the result against the pass mark, the recommendation and the idea's `project_url`.

Use `https://www.rapidly.co/mcp/?catalog=advanced` only when the user explicitly wants direct Canvas, hypothesis or experiment-stage control.

See [all Rapidly tools](tools.md) or the [manual setup instructions](quickstart.md).
