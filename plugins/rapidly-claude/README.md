# Rapidly for Claude

Find out whether customers will want an idea before you build it. Rapidly turns an idea into a Lean Canvas, a measurable hypothesis and three to five Pretotyping experiments, then recommends the smallest test worth running.

## What's in the plugin

- **Four skills:** test an idea, record a test result, choose the next idea, and setup.
- **One connector:** Rapidly's MCP server at `https://www.rapidly.co/mcp`, which Exponentially owns and runs. It is the same connector as [Rapidly in the Claude directory](https://claude.ai/directory/www-rapidly-co).

The plugin has no hooks, scripts or packages, and runs no code on your computer.

## Signing in

You sign in to Rapidly with OAuth, choose your Rapidly team and approve the access it asks for. The plugin doesn't ask for or store passwords, API keys or tokens. You need a Rapidly account. You can create one when you sign in, with a 30-day free trial that includes five new ideas.

## What it sends, and where

When Claude calls a Rapidly tool, the content of that call goes to Rapidly and is saved to your Rapidly team. It can include:

- your idea, the customer and problem you describe, and any facts you add;
- a company name and website, when you ask for new ideas;
- the test results you choose to record.

The plugin sends it nowhere else. Rapidly's service passes it to OpenAI, whose models write Rapidly's answers (see below), and for some tools to OpenAI's web search, as the privacy policy describes. The plugin doesn't read your files or your other conversations. Please leave customers' personal data out of what you record. See the [privacy policy](https://www.rapidly.co/privacy) and [terms](https://www.rapidly.co/terms).

## Who writes the answers

Rapidly's answers are written by another AI model: OpenAI's, which OpenAI runs. When Claude calls a Rapidly tool, Rapidly's service sends your request to OpenAI's model, and the Lean Canvas, hypothesis, experiments and recommendations it returns are that model's work. Claude then shows you the result.

## Try it

- "Test this idea before I build it: a weekly meal-planning service for shift workers."
- "Find one idea for our company, using our website, and test it."
- "Our landing page test had 12 sign-ups from 240 visitors. Record it and tell me whether to continue, change or stop."

Rapidly's targets and recommendations are proposals for you to review. Real customers provide the evidence.

Help: [rapidly.co/support](https://www.rapidly.co/support) or hello@rapidly.co.
