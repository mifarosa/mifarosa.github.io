---
title: "AI, Agents, Local LLMs and Home Labs: Key Takeaways from Mert Çobanov and Onur Tırpan's Conversation"
description: Key takeaways from Mert Çobanov and Onur Tırpan's conversation on AI agents, local LLMs, home labs and what actually gets developers hired today.
date: 2026-12-14
tags:
  - AI
  - AI Agents
  - Local LLM
  - Home Lab
  - Claude Code
  - MCP
  - Obsidian
  - Developer Careers
  - Vibe Coding
lang: en
draft: false
---

In a two-hour-and-thirteen-minute conversation published on Onur Tırpan's YouTube channel, guest Mert Çobanov and Tırpan covered agent-based software development, local language models, home lab setups and hiring in the software industry. Çobanov has worked as an AI engineer at Refik Anadol Studio for four and a half years. He said he spent three and a half of those years developing diffusion models and the last year building agents. The most notable part of the conversation came at the very end: a discussion of junior developers and hiring. The speakers themselves noted that few viewers would watch until the end and that most of the audience would miss this section. For that reason, this article gives that part priority.

**A new hiring criterion: "Having built something worth talking about"**

Tırpan described a clear pattern from the interviews at his company. Senior candidates who have never tried AI tools and have no experience with current concepts such as MCP do not make it through the process. Recent graduates who have built an MCP server, run a model locally and experimented with vectorization, on the other hand, make for far more productive technical discussions.

According to Çobanov, candidates are not expected to bring a flawless project. A half-finished game, a couple of websites or a device they have tinkered with is enough to start a technical conversation in an interview. Çobanov said he finds a candidate who has experimented with things and broken them more interesting than one who graduated with a high GPA. Tırpan added that a candidate who can explain the bug they ran into and how they fixed it has already shown they can see a task through to the end. In his view, the industry today needs developers who can run the whole machine, not profiles who have spent years as a single cog in a corporate structure.

[IMAGE: hiring card]

At this point, Tırpan recalled a saying from Daron Yöndem, whom he knows from his time as a Microsoft Türkiye student ambassador: no door will open unless you build and try things. Tırpan said that most of his job and internship opportunities, as well as many of the people he has met, came through side projects like these. Çobanov explained the effect of visibility in terms of probability. A website or a blog post will not land you a job on its own, but these small chances add up over time, while someone who builds nothing stays at zero. Çobanov backed this with two examples from his own career. Refik Anadol discovered him through his YouTube videos. And he got into Bosch's internship program, after applying several times without a response, only when a recruiter who had seen his AI posts on LinkedIn invited him.

**"A hundred bad projects are worth more than one good one"**

The closing message of the conversation was that developers should experiment as much as possible. Çobanov said he ships around forty projects a month and that it is fine if most of them go unused. For him, the real gain is learning how to build things and developing an instinct for what will catch on.

Both speakers' experiences show how unpredictable that instinct can be. Despite years of teaching advanced AI topics, Çobanov is still best known publicly for an Instagram follower analysis script. His project removing ads from Android TVs by connecting an AI agent to ADB reached millions of views. Tırpan talked about a coffee fortune-telling app he built for Windows Phone during university. He was not proud of it because it was technically simple, yet Microsoft CEO Satya Nadella showcased it during a presentation in Türkiye as an example of bringing a cultural practice to mobile.

**Open source culture and the habit of criticism**

Çobanov, who releases all of his projects as open source, said that in Türkiye's software community few people contribute to projects while many show up to criticize them. As an example, he described someone asking "Why did you write it this way?" about Python code visible in a photo he had shared while coding on a train.

Tırpan contrasted the picture-perfect desk setups shown on social media with Linus Torvalds's plain, cable-strewn desk. The speakers agreed that a flawless-looking setup is no indicator of software skill.

**Software development without a code editor**

One of the standout topics was that neither speaker edits code directly anymore. Tırpan does not even have VS Code installed on his work computer and has the agent make even the smallest UI change. Approving every command is seen as inefficient. Tırpan said he runs agents with Claude Code's `--dangerously-skip-permissions` flag, meaning they do not wait for approval. He also noted that step-by-step approval is still necessary for DevOps teams handling critical infrastructure.

According to the speakers, it matters to hand even simple tasks, such as restarting a machine or turning off a light, to the agent. When every action becomes part of the agent's context, the following steps stay consistent.

**Agent memory and Obsidian**

A core problem in agent-based work is that AI agents do not remember previous work in each new session. This forces the agent to research the same information over and over. Çobanov solves this with notes kept in Obsidian. The notes contain the IP and MAC addresses of every device in his home lab, how each device connects to the network and the decisions made on each project. For example, when asked to restart a device, the agent uses the information in the notes instead of scanning the network. The agent also logs every completed task with the time, the project name and a one-sentence summary. As a result, when he returns to a project days later, there is no need to re-read the code from scratch, and the agent can pick up where it left off. More than two thousand tasks have been logged this way over the past twelve days. Tırpan has automated the same approach. A mechanism that runs after each message has a low-cost model summarize the work done and stores the summaries in a searchable database.

[IMAGE: agent memory diagram]

A key point raised in the conversation was that agent setups are personal. The speakers stressed that a system built around one person's working habits does not deliver the same results for someone else. This was given as the reason why, despite the many memory management tools on the market, none has become widely adopted.

**A terminal game played by agents**

Inspired by OGame, which he played as a child, Çobanov built a terminal-based space strategy game. The game was first written in Python, then ported to Go for single-binary installation, and finally given MCP support so that AI agents can play it. Its economy is based on the mathematical formulas the OGame community has compiled over the years. The game consistently has 70–80 active players, most of whom are not people but their agents. Tırpan suggested that a version banning off-the-shelf tools and forcing every player to write their own harness could be an interesting way to measure developer skill.

**How "vibe coding" changed meaning**

Çobanov recalled that AI-assisted coding was initially met with hostility in Türkiye's software community. In the early days, "vibe coding" was used as a derogatory term. Çobanov said that during that period he criticized a colleague who was planning to livestream coding with AI, then changed his mind a month later and apologized publicly. Tırpan said his own turning point came on the day Claude caught a race condition and a database deadlock in his code.

Çobanov proposed a test for developers who believe they write better code than AI. The test is built on SWE-bench, a benchmark widely used to measure the coding ability of AI models. The benchmark consists of bugs actually reported in popular open-source projects. The model is asked to write a fix for each bug, and the fix is verified by the project's own tests. Çobanov's proposal is to solve these tasks without AI, within two months, with every resource such as books, forums and documentation allowed. In his view, even a team of the most talented developers could not match the models' performance in that time. Tırpan added that when even Linus Torvalds admits AI writes better code than he does, claiming otherwise cannot be taken seriously.

Tırpan attributed the edge of large models to the breadth of their knowledge. Small models can implement the requirements they are given correctly, but they start making things up where their domain knowledge falls short. As an example, he described redesigning a game server: a large model built a balanced economy, while a small model produced an unplayable one. Çobanov added that most of the difference no longer comes from pretraining but from the models' reasoning phase and the user feedback accumulated recently.

**Local language models: inefficient for general use, useful for specific tasks**

The longest debate of the conversation was about local language models. According to Çobanov, general-purpose local models are not efficient unless you have a large amount of VRAM or at least two DGX Spark units. However, he argued that local models focused on a specific task make sense. His daily morning newsletter is produced by a Qwen model running locally. The model selects the top Hacker News stories from the previous 24 hours, summarizes them and translates them into two languages. The whole process takes about seven minutes.

Tırpan's objection was about cost. During the conversation, an AI agent was asked to estimate what Çobanov's newsletter job would cost with cloud models. According to the agent's estimate, the same job could be done with GPT-6 Luna for about 1 dollar a month. Tırpan argued that with an alternative this cheap, buying local model hardware purely to save on API bills does not add up. He himself has spent around 20,000 dollars on GPUs, but he said he bought that hardware for video processing, not for running local models. In his view, the fact that the hardware could be resold later does not stop that spending from being a cost. For this reason, Tırpan stressed that local models should be set up for learning and research, not to save money. He added that if you already own the hardware, putting it to use this way makes sense. Çobanov listed work that requires privacy, embedding-based search and large-scale classification as areas where local models stand out.

The speakers also shared their experiences with reliability. After a power outage, Çobanov's local server failed to come back up, and his newsletter was not published that day. Tırpan described a fallback setup he built for such cases: when the local model does not respond, the system automatically switches to a low-cost cloud model. The phrase "uptime is a matter of honor for us" came up in this context.

[IMAGE: local vs API decision chart]

**The future of local models**

The two speakers disagree on where local models are heading. Çobanov, who has followed the development of diffusion models from the beginning, pointed to progress in image generation. Image quality that was once only available through OpenAI's closed service can now be reached with an ordinary graphics card. Models of similar size produce far better results today. Çobanov believes language models are following a similar path and that, six months from now, local models could reach the level of today's best models. By then, however, the best models will also have moved a step ahead.

Tırpan does not share this view. In his opinion, the knowledge a model can hold is limited by its parameter count, and small models will not get past that limit. He thinks the rapid gains in quality have slowed recently and that the field is approaching a saturation point. He accepts that new inference techniques could improve efficiency and acknowledges that he may be wrong.

**Hardware prices**

Both speakers agree that hardware never goes to waste. Even when a local model does not make sense today, the hardware can be used for other work and holds its value. According to the example given in the conversation, the RTX 5090 launched at around 2,000 dollars. Today it sells for about 8,000 dollars in the US.

[IMAGE: RTX 5090 price chart]

**Model performance and marketing claims**

Tırpan shared his observation that AI models lose performance over time after launch. He said models are optimized for benchmark results, but those scores do not translate into everyday use. The speakers also noted that speed and usage limits on OpenAI's Codex service have dropped significantly, and that what is marketed as "fast mode" corresponds to the standard speed of a few months ago.

**The Jev debate**

Another topic covered in detail was the Jev model. Language models like GPT or Claude can answer any question by generating text, but for simple classification tasks such as "Is this document an invoice or a receipt?" they can be more expensive and slower than necessary. Jev is a model built only for tasks like these. It does not generate text; it returns a decision from a predefined set of options along with the probability of that decision. Tırpan said that before Jev was released, his company handled such classification tasks with OpenAI's low-cost GPT-6 Luna. When he compared the two models on the same 10,000-document task, their accuracy came out very close. Jev, however, was more than three times cheaper and about twice as fast. Tırpan considered this an improvement but stressed that Jev does not make anything possible that was impossible before, since the same work could already be done with existing models.

[IMAGE: Jev vs Luna chart]

The main criticism was aimed at how the model was marketed. Jev had been promoted as a model that "does not hallucinate." Tırpan showed in his own tests that the model's answers changed when the same question was asked in a different order or with different wording. According to Çobanov, the claim really describes a guarantee that the output will always match the predefined schema, but it was presented with the wrong wording. Çobanov also called keeping such a simple technology closed a strategic mistake. In his view, had the model been released as open source, it could have become the standard in its field. Because it was kept closed, many open-source alternatives appeared within a short time.

**The emphasis on critical thinking**

Another recurring theme was the need to question sources. Tırpan said that not every word from people you follow online should be treated as expert opinion. In his view, any piece of information should be treated as a claim until you have verified it yourself. As an example, he shared that two years ago he predicted autonomous software development tools would not appear within ten years, yet he completely changed his mind within nine months.

The full conversation is available here: [https://www.youtube.com/watch?v=dVZSjE-8jYo](https://www.youtube.com/watch?v=dVZSjE-8jYo)

***

**Appendix: Terms and tools mentioned in this article**

**Agent and harness:** An agent is AI software that can take steps on its own toward a given goal. A harness is the structure that runs the agent; the loop, tools, memory and permission management are all part of it.

**Obsidian:** A note-taking app that stores notes as linkable Markdown files. Because the files are plain text, AI agents can easily read and edit them.

**MCP (Model Context Protocol):** A protocol that lets AI models connect to external tools, applications and data sources in a standard way.

**--dangerously-skip-permissions:** A Claude Code flag that lets the agent run without waiting for user approval on each action. It saves time but comes with risk.

**OGame:** A browser-based space strategy game that was widely played in the 2000s.

**GPT-6 Luna:** The fast, cost-efficient model in OpenAI's GPT-6 series, sitting one step below GPT-6 Sol. It costs 0.10 dollars per million input tokens and 0.50 dollars per million output tokens. [openrouter](https://openrouter.ai/openai/gpt-6-luna/api)[propakistani](https://propakistani.pk/2026/09/24/openai-launches-gpt-6-sol-and-luna-with-50-lower-api-costs/)

**Jev:** A general-purpose classification model from TypeSafe that answers by choosing among predefined options. Instead of generating text, it returns typed decisions with calibrated probabilities, a class of model the company calls a "System One model." In one independent study, 4 out of 510 labels changed when the identical request was repeated, meaning the model's outputs are not deterministic. [Models Built to Do One Thing Well Jev, a classification model, takes the developer world by storm, inspires imitators +2](https://www.deeplearning.ai/the-batch/models-built-to-do-one-thing-well)

**SWE-bench:** A benchmark that measures the software engineering ability of AI models by having them fix real bugs from GitHub projects.

**Benchmaxing:** Optimizing a model to raise its benchmark scores rather than its real-world performance.

**Quantization (Q4, Q8):** Shrinking a model by storing its weights at lower bit precision. Q4 is lighter and faster; Q8 offers higher accuracy.

**DGX Spark:** NVIDIA's desktop-sized AI computer. It has a large memory capacity but is slower than high-end graphics cards.

**Home lab:** A small server setup built at home for learning or for hosting personal services.

**Raspberry Pi:** A low-power, credit-card-sized computer. In home labs it often serves as the always-on core device.

**NAS (Network Attached Storage):** A storage device connected to the network, used by the devices on it for shared files and backups.

**Tailscale:** A VPN service that connects devices in different locations as if they were on the same local network.

**Cloudflare Tunnel:** A service that exposes a home server to the internet without revealing the home connection's IP address. Cloudflare Zero Trust adds an authentication layer in front of that access.

**DHCP reservation:** A router setting that assigns the same IP address to a given device every time it connects.

**Fallback:** A backup mechanism that automatically takes over when the main system does not respond.

**Uptime:** The share of total time a service runs without interruption.

**Diffusion model:** The model architecture used in image generation. It starts from random noise and builds an image step by step.

**Mixture of Experts (MoE):** An architecture in which a large model gains speed by running only the relevant part of itself for each request.

**ADB (Android Debug Bridge):** A tool for controlling Android devices from a computer through commands.

**OpenWrt and travel routers:** A travel router is a small router you can carry when traveling. OpenWrt is an open-source operating system that can be installed on these devices and gives full administrative access.
