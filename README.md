# Always On AI Agents

<p align="center">
  <a href="https://www.devoku.com/">
    <img src="assets/banner.webp" alt="Always On AI Agents banner" />
  </a>
</p>

[Always on AI agents](https://www.devoku.com/ai-agents/always-on) keep working when your laptop is closed. They run on a schedule or a standing goal, on a computer that stays on, and they remember what they did yesterday. If you run an agent on a laptop, a Mac mini or a VPS and have lost a night of work to a sleep, a restart or a crash, this repo is for you.

It explains what persistent agents are and why agents stop, then ships `gap-report.js`, a small Node script that reads your agent's run log and tells you how many runs and how many minutes the host cost you. It needs Node 18 or newer, uses only the standard library and calls no model. The last sections show how an always on cloud computer deals with each cause.

## Contents

- [Quickstart](#quickstart)
- [What are always on (persistent) AI agents?](#what-are-always-on-persistent-ai-agents)
- [Why do agents stop when your laptop sleeps or the session ends?](#why-do-agents-stop-when-your-laptop-sleeps-or-the-session-ends)
- [Persistent vs stateless agents: what is the difference?](#persistent-vs-stateless-agents-what-is-the-difference)
- [Measure what your host costs you](#measure-what-your-host-costs-you)
- [What always on means with Devoku](#what-always-on-means-with-devoku)
- [Overnight and weekly jobs](#overnight-and-weekly-jobs)
- [Options](#options)
- [Common errors](#common-errors)
- [Run the tests](#run-the-tests)
- [FAQ](#faq)
- [Price and free trial](#price-and-free-trial)

## Quickstart

```bash
git clone https://github.com/devoku-ai/always-on-ai-agents
cd always-on-ai-agents
node gap-report.js examples/agent-runs.csv
```

The script prints a Markdown table of causes and a short summary. It exits with code 0 on success and 2 on bad input. The sample log is two weeks of a nightly inbox sweep and a weekly report.

## What are always on (persistent) AI agents?

An always on AI agent is an agent that keeps running when you are not watching it. It works on a schedule or a standing goal, on a machine that stays powered, and it reports back when it has something to say. A persistent AI agent adds a second property: it keeps state. The files it wrote, the logins it uses, the tools it installed and what it learned about the job are still there on the next run.

Two words, two jobs. Always on is about running. Persistent is about remembering. An agent can have one without the other. A script on a cron job runs every night but forgets everything. A chat session remembers a conversation but stops when you close the tab. Persistent agents that are also always on do both, and most people use the two terms for the same thing.

## Why do agents stop when your laptop sleeps or the session ends?

Most agents are started where the person works. That is a laptop, a Mac mini under a desk or a small VPS, running a framework such as OpenClaw or Hermes Agent, or a coding tool such as Claude Code. The agent's uptime is then the uptime of that machine and of that session. Four things end a run:

1. The laptop sleeps or the lid closes, and the process is suspended.
2. The machine restarts for an update, and nothing starts the agent again.
3. The process crashes or stalls, and nobody is looking.
4. The session ends. A terminal closes, a login expires or a chat window is dropped, and the agent loses the thread of the job.

None of these is a model problem. They are host problems, which is why `gap-report.js` counts them apart from model errors.

## Persistent vs stateless agents: what is the difference?

| Question | Stateless agent | Persistent agent |
|---|---|---|
| Where does its state live? | In the prompt, then gone | On disk, in a workspace that stays |
| After a restart | Starts from a blank slate | Picks up the files, logins and tools it had |
| Between runs | Re-learns the job each time | Reads what it saved last time |
| Logins | Asked for again | Stored, so the job can run unattended |
| When it fails | Silently, until you notice | Can be checked and restarted by a second agent |
| Best for | A one off question | A job that repeats |

Stateless is fine when the answer matters once. Use persistent agents when the same job comes back every night or every week, because the saved procedure is what makes run twenty faster than run one.

## Measure what your host costs you

Before you move anything, count what the current setup loses. Keep one line per scheduled run in a CSV with five columns: `time`, `job`, `status`, `cause` and `lost_min`. The status is `ran`, `missed` or `interrupted`.

```bash
node gap-report.js examples/agent-runs.csv
```

```text
| Cause | Missed | Interrupted | Minutes lost | Host cause |
|---|---|---|---|---|
| sleep | 3 | 0 | 0 | yes |
| restart | 2 | 0 | 0 | yes |
| lid_closed | 1 | 0 | 0 | yes |
| crash | 0 | 1 | 95 | yes |
| session_end | 0 | 1 | 140 | yes |
| model_error | 0 | 1 | 25 | no |

Scheduled runs: 16
Finished runs: 7 (43.8%)
Runs lost to the host: 8
Minutes of work lost to the host: 235
Finished share if the host never failed: 93.8%
Longest streak of finished runs: 2
```

Read the second to last line first. The sample agent finished 43.8 percent of its runs, and 8 of the 9 failures were host causes. The one failure left is a model error, which a different computer would not fix. Host causes are `sleep`, `lid_closed`, `restart`, `crash`, `session_end` and `network`.

## What always on means with Devoku

Devoku rents always on cloud computers to AI agents. Every agent runs on an always on Devoku computer, and one computer can run many agents. Each cause from the table above has a matching feature.

| What you need | What it does on the computer |
|---|---|
| A computer that never resets | One persistent workspace. Tomorrow begins with today's files, git history, installed tools and stored logins |
| Files, logins and tools that stay | A Brain with Rules, Knowledge, Goals and Secrets. Secrets hold logins and keys, encrypted with OpenBao |
| Schedules that run without you | The Automator runs a job on a fixed schedule, or lets the agent work out its next run, whether your laptop is open or not |
| A supervisor | A second agent checks the first every set number of minutes, then restarts or redirects a run that stalled. You can stack supervisors |
| Overnight task lists | Goals hold a long queue of tasks the agent works through over many hours |
| Control from your phone | You message the same agent from the phone, with text or voice messages |
| Restore points | Encrypted snapshots of the workspace, chats, Brain and secrets, with a snapshot frequency you set |

Take the `session_end` row of the report. On a laptop, closing the terminal ends the job. On a Devoku computer the job lives in the workspace and the chat, so you can close the app and read the result in the morning. This repo makes no claim about which agent frameworks run there, see the FAQ below.

<p align="center">
  <img src="assets/automator-runs.png" alt="A chat with an agent called Pricing watcher. Every 5 minutes an Automator triggered a message line appears, followed by the agent reporting the Beginner monthly price as 39 dollars a month." width="760" />
</p>

*A test agent called Pricing watcher. The Automator wakes it every 5 minutes and it reports the Beginner monthly price from the pricing page each time. The right hand lines are the scheduled triggers.*

## Overnight and weekly jobs

Each job below is a standing task for a persistent agent. The before and after column is the kind of change to expect once the job is clear enough to hand over.

| Job | Runs | Before | After |
|---|---|---|---|
| Nightly test run | Every night | Reading failures at breakfast | A short list of what broke and why |
| Inbox sweep | Every night | Opening each email to find the order | Mail labelled and routed before you wake |
| Competitor price check | Every Monday | Checking ten pages by hand | One summary of what changed |
| Weekly report | Every Monday | Copying figures from three tools | A finished report waiting in the chat |
| Stock reorder check | Every morning | Looking at reorder levels | A list of what to order |

### Automate your overnight backlog

Put the tasks in Goals, for example a hundred separate items such as pull requests to review or records to clean. The agent reads the list again whenever it loses its place, so a long job does not depend on one unbroken session. You approve the results in the morning instead of never reaching the backlog.

### Automate your agent supervision

Add a supervisor above the agent doing the long job. By default it checks every 60 minutes whether the main agent is working, idle or crashed, then pushes it to continue or restarts it. In the sample log, the `crash` and `session_end` rows cost 235 minutes. A check every 60 minutes caps that loss at one interval.

### Automate your agent messages

Forward a message, a file or a voice message to the agent from your phone. It reads the file in its workspace and starts a run. Agents can also send one way notifications to Slack, Telegram, Discord, Microsoft Teams or WhatsApp through a key or a webhook URL.

## Options

| Flag or input | What it does |
|---|---|
| `RUNS.csv` | Path to the run log. Required |
| `--help` or `-h` | Prints usage and exits |
| `time` | Any timestamp text, kept as given |
| `status` | `ran`, `missed` or `interrupted` |
| `cause` | Why a run did not finish. Empty when it ran |
| `lost_min` | Minutes of work thrown away. `0` for a missed run |

## Common errors

| Message | Fix |
|---|---|
| `error: missing column: lost_min` | The header row needs all five columns, `time,job,status,cause,lost_min` |
| `error: line 4: status must be ran, missed or interrupted, got "done"` | Use one of the three status words |
| `error: line 6: lost_min is not a number` | Put digits only in the last column, or leave it empty |
| `error: ENOENT: no such file or directory` | The path to the CSV is wrong. Run it from the repo folder |

## Run the tests

```bash
node --test tests/gap-report.test.js
```

## FAQ

**What is the difference between always on and persistent?**
Always on means the agent keeps running without you. Persistent means it keeps its files, logins and learned steps. You want both for a job that repeats.

**Do I need a persistent AI agent for one off questions?**
No. A stateless chat is enough when you need one answer. Persistence pays off when the same job returns.

**Does OpenClaw or Hermes Agent run on Devoku?**
Devoku has not confirmed that support, so ask before you plan a move.

**Will my agent still run if I close my laptop?**
On a laptop, no. The process is suspended with the machine. On an always on cloud computer the agent runs with the laptop closed.

## Price and free trial

Devoku plans start from $39 a month for one computer, or $29 a month when billed every 6 months. One computer runs many agents, so each agent you add lowers the cost per agent. Check the [pricing page](https://www.devoku.com/pricing/) for current sizes and terms.

[Start free trial](https://app.devoku.com/)

## Related repositories

- [what-are-ai-agents](https://github.com/devoku-ai/what-are-ai-agents): a four question test that sorts bots into chatbot, workflow or agent.
- [ai-agent-automation](https://github.com/devoku-ai/ai-agent-automation): lint scheduled agent job specs and plan runs, skips and cost.
- [agentic-ai-governance](https://github.com/devoku-ai/agentic-ai-governance): check an agent action log against a permission policy.
- [agentic-ai-infrastructure](https://github.com/devoku-ai/agentic-ai-infrastructure): pack agents onto computers and price the fleet.
- [ai-browser-agent](https://github.com/devoku-ai/ai-browser-agent): flag price and stock changes in a daily portal check run by a browser agent.
- [no-code-ai-agent-builder](https://github.com/devoku-ai/no-code-ai-agent-builder): score an agent job brief and build a first agent step by step.
- [ai-agent-communication](https://github.com/devoku-ai/ai-agent-communication): flag unanswered, late and looping messages between agents.

## Contributing

Pull requests are welcome. Add a host cause to the list, a column to the report, or a test for a log shape that breaks the parser. Keep the script on the Node standard library only.

## License

MIT. The code and analysis in this repo are original to it.
