# Lead Week

**Eight weeks as a new tech lead. No slides, no theory. Just the conversations that make or break a team.**

Nobody teaches you how to lead engineers. You get promoted for being good at code, and on Monday morning you're suddenly the person a stuck junior, a passed-over senior and a pushy PM all expect answers from.

Lead Week is a leadership simulator that lets you make those first mistakes somewhere safe. You're hired from outside as tech lead of a payments team at Ledgerly, a fictional fintech. You have eight weeks to earn trust, ship a risky migration and keep your people.

## Play it

Lead Week runs on [claude.ai](https://claude.ai), where Claude plays every character. You need a Claude account. Each reply uses your own Claude usage, and a full week is roughly an hour of play. Your progress is saved to your account, not to this repo.

**Set it up in one message**

Open a new chat on [claude.ai](https://claude.ai), paste this message and send it:

```text
Please set up the Lead Week game for me as a Claude artifact.

1. Fetch this file: https://raw.githubusercontent.com/i3ur/lead-week/main/index.html
2. Publish it as a new artifact titled "Lead Week", exactly as it is. Don't rewrite, shorten, fix or restyle anything, even if the file looks long or odd.
3. The page needs these artifact capabilities: sample (Claude plays the characters), db (saves my progress), user (keeps my progress separate) and downloads (backup files). Runtime contract: 0.2.96.
4. Give me the link to the artifact when it's ready.
```

Then:

1. Open the artifact and allow the access it asks for. That permission is how the characters, the coach and Ines talk to you, and how your progress is saved.
2. Pick a difficulty and a company, then press **Start your Thursday**.

If Claude can't fetch the file, download [`index.html`](index.html), attach it to the chat, and send the same message.

Lead Week only runs as a Claude artifact. Opened as a plain web page, it shows a note pointing you to claude.ai instead of the game.

Your copy is separate from everyone else's. To update it, download a backup from Settings first, then send the same message again. Your new copy starts fresh, so restore the backup from its welcome screen.

## What it feels like

- **Real conversations, in your own words.** There are no multiple-choice answers. You type what you'd actually say, and the person on the other side replies like a human: guarded, defensive, relieved or quietly hurt.
- **People with something they aren't telling you.** Every character has a hidden state, such as a fear, a grudge or a worry about falling behind. Listen well and they open up. Rush them and they shut down.
- **A week that fights back.** Each week mixes 1:1s, Slack threads, group decisions, an outage, a hire and an interview. Your choices change who trusts you and what lands on your desk next week.
- **Consequences that carry forward.** Trust rises and falls. The decision you made in week 2 shows up again in week 5.

## You get coached after every situation

Right after each scene, a coach debriefs you:

- What you did well, with the moment that earned it
- What you missed, and what you could have said instead
- How the relationship moved, and why
- **What they didn't say.** You first write down your own guess about what the other person was really thinking. The truth stays hidden until Friday.

## Friday coffee with Ines

Every week ends with your mentor, Ines. She reviews your guesses against what was really going on, points out patterns you can't see from inside the week, and asks you to pick one thing to practise next week.

## Build the skills that actually matter

Your growth is tracked across four areas and thirteen skills:

| Area | Skills |
|---|---|
| **People** | Listening, giving feedback, setting expectations, handling conflict, building trust, hiring judgment |
| **Delivery** | Stakeholder communication, managing up, scope and trade-offs |
| **Technical judgment** | Making decisions, explaining trade-offs, including the team |
| **Crisis** | Calm command, incident communication, blameless learning |

Replay any scene from a different moment, or generate **practice drills**, fresh one-to-one scenarios aimed at the skill you want to sharpen. Practice never touches your campaign.

## Make it yours

- **Company:** a 45-person *Startup*, a 400-person *Scale-up*, or the payments division of a 9,000-person *Enterprise bank*. Same people, very different politics.
- **Difficulty:** *Supportive* (people open up faster), *Realistic*, or *Tough* (guarded people, sharper pushback, mistakes cost trust).
- **Your data is yours.** Progress saves automatically, and you can download your whole campaign as a file.

## Who it's for

- Engineers about to step into a lead or manager role
- New leads in their first 90 days who want a rehearsal space
- Mentors and engineering managers looking for a realistic way to practise hard conversations
- Anyone who has ever wondered what they should have said

## Under the hood

Lead Week is a single self-contained `index.html` with no build step and no dependencies. It runs as a [claude.ai](https://claude.ai) Artifact. Claude plays every character, the coach and the mentor, and progress is stored per user. Outside a claude.ai artifact the page shows only a note pointing to claude.ai.

Developer notes: [DESIGN.md](DESIGN.md) · [MANIFEST.md](MANIFEST.md) · [HANDOVER.md](HANDOVER.md)

## License

[MIT](LICENSE)
