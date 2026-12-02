---
title: Huang in Congress, Cursor's gone, AI hits the brakes
description: "Captain, it's Wednesday: what happened in tech since last Wednesday, plus the week's best reads."
date: 2026-12-03
tags:
  - what a week huh?
  - captain it's wednesday
lang: en
draft: false
---

This week a CEO spent hours answering questions in Congress, a government openly acknowledged that hackers had brought AI to the job, and a software update left people without a working bed. Over on developers' blogs, one question kept coming back: if AI has made producing things this cheap, what's left?

### This week's news

#### Telegram's iPhone warning

On November 27, Telegram founder Pavel Durov claimed that iPhones running older versions of iOS were being hacked on a large scale, sometimes just by opening a website. Telegram started sending in-app warnings to users on older versions. Durov didn't say which vulnerability was involved, how many devices were affected, or which versions were at risk, so the claim remains unverified as it stands. Either way, the fix is simple: Apple's latest releases (iOS 27.2.1, 26.7.3 and 18.7.12) have been out since November 9 and take a few minutes to install from Settings → General → Software Update.

_Source:_ [_9to5Mac, Nov 28, 2026_](https://9to5mac.com/2026/11/28/telegram-issues-security-warning-to-iphone-users-running-older-ios-versions/)

#### Nvidia's boss in Congress

Jensen Huang resigned in mid-November after reports about his relationship with a former executive at Singapore-based Megaspeed, then returned to the job less than two weeks later. On December 1 he was questioned for hours in a closed-door House session. In his prepared statement he said Nvidia had complied with export rules and that, to his knowledge, Megaspeed had not diverted chips to China. Megaspeed is under investigation by US authorities over alleged chip smuggling, and Huang is expected to testify at a public Senate hearing this Thursday. With so much of AI infrastructure resting on one company's chips, any move on export rules looks likely to show up sooner or later in GPU prices and cloud capacity.

_Sources:_ [_CNBC, Dec 1, 2026_](https://www.cnbc.com/2026/12/01/nvidia-jensen-huang-congress-china-testimony.html) _·_ [_CBS News, Dec 1, 2026_](https://www.cbsnews.com/news/nvidia-jensen-huang-alice-huang-congress-hearing/)

#### An AI-assisted attack on Canada

Canada's government announced that NEXCOL, the system companies use to apply for export permits, had been breached. The intrusion was detected on November 25 and the system came back online on November 28; whether any data was stolen hasn't been confirmed. The notable part is that officials said on the record the attackers may have used AI-enabled tools. According to Canada's cyber security centre, the flaws being exploited are mostly known ones; what has changed is how fast they're found and used. That suggests leaving a patch for the next sprint may cost more than it used to.

_Source:_ [_BleepingComputer, Dec 1, 2026_](https://www.bleepingcomputer.com/news/security/canada-says-ai-driven-attack-breached-its-export-permit-system/)

#### An update bricked smart beds

Eight Sleep confirmed to TechCrunch that a software update had left some older smart mattress covers (Pod 3 and Pod 4 hubs) completely unresponsive. Because the devices can no longer receive updates, the problem can't be fixed remotely. The company is offering free repairs or replacements, including for out-of-warranty units, and is reaching out to owners whose devices haven't failed yet. It's hard to think of a clearer example of where an OTA update without staged rollout or a rollback path can end up.

_Source:_ [_TechCrunch, Nov 30, 2026_](https://techcrunch.com/2026/11/30/eight-sleep-offers-free-replacements-after-update-disables-some-of-its-older-devices/)

#### Cursor is now Grok Build

SpaceX, which bought Cursor in August for roughly $60 billion, renamed it Grok Build on November 30. The editor, the agents and the option to choose models from other companies are all still there. In practice, the most concrete change is a tag: from December 7, tools like Slack and GitHub will need @Build instead of @Cursor. According to Engadget, existing command-line and API automations keep working.

_Source:_ [_Engadget, Nov 30, 2026_](https://www.engadget.com/2331630/cursor-has-been-officially-grok-ified/)

#### Should AI hit the brakes?

On November 30, Anthropic CEO Dario Amodei announced that pretraining of the company's next major model has been pushed back by at least six weeks, from November to January. The stated reason is to strengthen the security of the model weights and the alignment work that keeps a model behaving as intended; more than 100 employees were moved onto those efforts. Amodei went further and called for laws that would stop models past certain capability thresholds from being trained unless safety requirements are met. Supporters say the race is moving so fast that safety is falling behind, and that one company slowing down voluntarily sets a good example. Some critics see it as a missed timeline dressed up as virtue, and an attempt to slow rivals through legislation. Plenty of others argue that if China won't slow down, the US shouldn't either. Brake or gas?

_Sources:_ [_PBS NewsHour, Nov 30, 2026_](https://www.pbs.org/newshour/nation/anthropic-delays-the-training-of-its-latest-ai-model-over-safety-concerns) _·_ [_VentureBeat, Dec 1, 2026_](https://venturebeat.com/security/anthropic-ceo-says-next-major-ai-model-will-be-delayed-for-6-weeks-to-improve-safety-what-does-it-mean-for-customers)

#### Reporting a post on Instagram drops to two clicks

On November 30, the European Commission accepted Meta's commitments, and the company avoided a fine. For users in the EU, the tool for reporting illegal content on Facebook and Instagram will open in two clicks instead of up to 20 today, and picking a category like "scam" will be enough instead of writing a legal explanation. Meta has four months to roll it out.

_Source:_ [_Courthouse News / AFP, Nov 30, 2026_](https://www.courthousenews.com/meta-avoids-eu-fine-after-pledge-to-make-reporting-illicit-posts-easier/)

#### Amazon releases an open-weight model

On December 1, Amazon unveiled Ergo, its first open-weight model. The 1.1-trillion-parameter model, built for coding and agent work, can be downloaded from Hugging Face under a free license that allows commercial use. On Bedrock it costs $1 per million input tokens and $3 per million output tokens. The benchmark results so far rest on Amazon's own tests, and a model this size isn't realistic to run at home. Still, a US company of this scale releasing a model like this with open weights could mark a new phase in the open-model race.

_Sources:_ [_CNBC, Dec 1, 2026_](https://www.cnbc.com/2026/12/01/aws-ergo-open-weight-ai-model.html) _·_ [_TechCrunch, Dec 1, 2026_](https://techcrunch.com/2026/12/01/amazon-releases-its-first-open-weight-model-ergo-to-protect-enterprise-exhaust/)

#### Patch list

- **iOS / iPadOS:** 27.2.1, 26.7.3 and 18.7.12 (Nov 9)
- **Chrome:** actively exploited CVE-2026-125350 fixed in 157.0.8103.50/.51 (Nov 9, outside this week's window); Chrome 158 followed
- **Firefox:** 160.0 (Nov 10, outside this week's window)
- **Windows / Office:** November Patch Tuesday was Nov 10; December's is expected on Dec 8
- **F5 BIG-IP:** emergency hotfixes for critical RCE flaws (Nov 18–20)
- **Cursor → Grok Build:** @Build tag from Dec 7

_Sources:_ [_Malwarebytes, Nov 10, 2026_](https://www.malwarebytes.com/blog/bugs/2026/11/update-chrome-now-to-fix-a-flaw-attackers-are-exploiting) _·_ [_BleepingComputer (F5), Nov 20, 2026_](https://www.bleepingcomputer.com/news/security/f5-releases-emergency-patches-for-critical-big-ip-rce-flaws/)

### Reading corner

Knuth's note takes two minutes and CDN77's kernel adventure takes fifteen; everything in between fits into a coffee break.

**Donald Knuth: Moratorium** (\~2 min)
Knuth, author of The Art of Computer Programming, has spent half a century correcting his books with error reports from readers. According to his short note, AI tools have made his readers so productive that reports now arrive faster than he can read them. Most of the new reports he sampled at random turned out to repeat things others had already sent. He won't look at reports received after November 25 until he publishes an updated errata for the relevant book. Producing things seems to have gotten cheap while reviewing them hasn't. It's a bottleneck that many people, from open source maintainers to teams reviewing PRs all day, are running into, and it shows up in its plainest form in Knuth's inbox.

_Link:_ [_Moratorium, Donald Knuth_](https://www-cs-faculty.stanford.edu/~knuth/moratorium.html)

**Armin Ronacher: Bob's Company** (\~6 min)
This time Ronacher, the creator of Flask, has written fiction, but the main character is all too familiar. Over 27 years Bob built a 16-engineer company selling niche software to car enthusiasts. After nine months of getting hooked on AI coding tools, he let go of everyone except his three best engineers, who now review the PRs Bob generates with AI on weekends. The irony is that what protected Bob's market for years was the expertise needed to do that work, and that knowledge now lives inside the models. The tool Bob used to shrink his team could just as easily help someone else take his business. Ronacher doesn't hand down a verdict. He swaps "will AI take my job?" for "what is my company's real advantage?", which seems like a more useful question for employees and for people building their own products alike.

_Link:_ [_Bob's Company, Nov 28, 2026_](https://lucumr.pocoo.org/2026/11/28/bob/)

**Ian K. Duncan and Joshua Barretto: Understand or accelerate?** (both \~15 min)
The liveliest debate of the week played out between two blog posts. Duncan, who works on Haskell and distributed systems at Mercury, argues in his November 19 post that large language models amplify whoever uses them. A curious engineer can now write the formal spec or property tests they never had time for. A careless one was already copying from Stack Overflow without reading long before AI came along. Barretto, newly a tech lead on a large, undocumented codebase, responded on November 28. In his view, the difference between a programmer and an engineer shows up when something unexpected happens. The programmer counts a bug that vanished after a nonsensical change as a win and moves on; the engineer treats it as a clue to a deeper problem. Barretto wants junior engineers to resist the "just hand it to Claude" habit and to defend the time it takes to understand things. As an example, he describes a colleague who traced an ARM/Thumb alignment bug in the dynamic linker from a single kernel log line. On Hacker News, some said that signing off on work means owning the responsibility to understand it. Others pushed back that progress has always come through abstraction, and that the same argument was once made about Stack Overflow. The two posts may not be as opposed as they first appear; both seem to place responsibility with people rather than tools. Where they really part ways may be on where the time to understand comes from.

_Links:_ [_Smart people who give a shit use tools_](https://www.iankduncan.com/engineering/2026-11-19-smart-people-who-give-a-shit-use-tools) _·_ [_The importance of understanding what is going on_](https://blog.jsbarretto.com/post/understanding) _·_ [_HN discussion_](https://news.ycombinator.com/item?id=50682381)

**Benjamin Cane: If you want failover to work well, use it often** (\~4 min)
Cane, who has spent years on payment systems, wrote a short piece you can apply directly. A standby environment that sits idle for months can pass every health check and still fall over when real traffic arrives: database connections go stale, firewall rules drift, credentials expire. His fix is to stop treating failover as an emergency tool and make it part of every release. Traffic is drained from one environment, the deploy happens and is verified there, then traffic comes back. According to Cane, every release becomes a free drill, and hard questions like data consistency, in-flight requests and cutover time get answered on a calm day instead of during an incident.

_Link:_ [_bencane.com, Nov 25, 2026_](https://bencane.com/posts/2026-11-25-failover-often/)

**Daniel Sedlak (CDN77): Uncovering Hidden TCP Throttling in the Linux Kernel** (\~15 min)
Sedlak, a performance engineer at CDN77, may have written one of the best debugging stories published in a while. nginx downloads would slow down for hours without any errors and then recover on their own, while curl on the same server ran at full speed. The team first ruled out the network, sysctl settings, disk and CPU one by one, proved through syscall tracing that the problem wasn't in userspace, then went down into the kernel with bpftrace. The culprit came from an unexpected place. systemd puts every service in its own cgroup, and the kernel, even on a machine with hundreds of gigabytes of free memory, was treating that cgroup as under memory pressure and throttling all of nginx's connections. The workaround was moving nginx to the root cgroup, and the team also upstreamed a counter to Linux 6.19 that makes this condition visible. The lesson seems to be that even a default setting nobody touched can change how a system behaves.

_Link:_ [_CDN77 Blog, Nov 25, 2026_](https://www.cdn77.com/blog/debugging-nginx-linux-contribution)

**Jannis Fedoruk-Betschki: Why I can't sell you a €1 email inbox** (\~8 min)
Fedoruk-Betschki, who runs the Ghost hosting service Magic Pages on his own, set up a €1-a-month email inbox for his customers. The tech side is ready, the tests score perfectly, and 23 customers are willing to pay. But by his reading, the EU's NIS2 directive covers email providers regardless of size and puts them under separate oversight in every country they serve. With customers in 25 countries, that means 25 separate registrations. The compliance work itself would take a day, but because of the multiple jurisdictions the product sits on the shelf. It's a story that reminds anyone building their own product that sometimes the hardest part may not be the code.

_Link:_ [_jannis.io, Nov 29, 2026_](https://www.jannis.io/why-i-cant-sell-you-a-eur1-email-inbox/)

**Astral: ty 1.0**
The reading corner's last stop is a tool. Astral, the team behind uv and Ruff, released version 1.0 of ty, its Rust-based Python type checker and language server, on December 1. It ships with built-in support for Django, Pydantic and pytest, and features like `--add-ignore` and a CI baseline make it possible to migrate an existing project step by step. Astral's own benchmarks say it's significantly faster than the alternatives, and trying it with `uv tool install ty@latest` probably won't take more than a few minutes.

_Link:_ [_Astral Blog, Dec 1, 2026_](https://astral.sh/blog/ty-1.0)

If this week had a theme, it may be this: the faster machines get, the more what we actually understand looks set to matter. What was the best thing you read this week? Drop it in the comments, save this if it was useful, and send it to a teammate. See you next Wednesday.
