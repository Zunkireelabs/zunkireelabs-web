---
title: "What Is llms.txt? What It Does and Whether Your Site Needs One"
seoTitle: "What Is llms.txt? Does Your Site Need One?"
shortLabel: "What Is llms.txt"
translationKey: "what-is-llms-txt-and-do-you-need-one"
description: "llms.txt is a proposed file that points AI agents to your best content. What the proposal says, what Google says, and what no provider has confirmed."
date: 2026-11-03
lastUpdated: 2026-11-03
category: Insights
pillar: "ai-business"
tags:
  - llms.txt
  - AI Search
  - GEO
  - AEO
  - Technical SEO
readTime: 6
featuredImage: "/assets/images/blog/what-is-llms-txt-and-do-you-need-one.svg"
ogType: article
related: ["/blog/what-is-generative-engine-optimization-geo-vs-aeo-vs-seo/", "/blog/ai-crawlers-and-robots-txt-gptbot-oai-searchbot-claudebot-perplexitybot/", "/blog/what-is-ai-native-search/", "/blog/how-to-measure-ai-search-visibility-a-simple-monthly-method/"]
---

<div class="container-custom py-12 md:py-20">

**In short:** llms.txt is a plain Markdown file, placed on a website, that gives AI agents a short summary of the site and a curated list of links to its most useful pages. It was proposed by Jeremy Howard in September 2024 and is described by its own page as a proposal, not a standard. The honest status in late 2026: a lot of sites publish one, but we could not find any major search or AI provider documenting that it reads llms.txt files from third-party sites. Google's guidance says you do not need it to appear in its AI features.

## Key Takeaways

- The proposal's stated purpose is inference time: helping an AI agent understand a site on demand while assisting a user, rather than training.
- The format is simple: an H1 with the site name (the only required part), a short blockquote summary, optional notes, and H2 sections containing lists of links with optional notes. An Optional section marks links an agent can skip.
- It can sit at the site root or at a path within it, covering pages under that path.
- Google's page on AI features says you do not need to create new machine-readable files, AI text files or markup to appear in AI Overviews or AI Mode.
- Search Engine Journal reported in April 2025 that Google's John Mueller said none of the AI services had said they use llms.txt. That is secondhand and dated, so treat it as context rather than a current statement.
- Publishing one is cheap and low risk. Expecting it to move rankings or citations is not supported by anything we could verify.

## What the File Looks Like

The proposal at llmstxt.org describes this structure, in order:

```
# Your Company

> One or two sentences saying what the company does.

Optional notes on how to use the site.

## Services

- [AI voice agents](https://example.com/voice/): what we build and for whom
- [AEO and SEO](https://example.com/aeo/): how we work

## Guides

- [What is GEO?](https://example.com/geo/)

## Optional

- [Company history](https://example.com/about/)
```

The proposal also suggests offering clean Markdown copies of pages, and a companion llms-full.txt convention is common in practice, with full text in one file. Our own site publishes both an llms.txt and an llms-full.txt, and Markdown copies of Insights posts, mainly so that tools which prefer one fetch to many page parses can use them.

## What Is Confirmed and What Is Not

| Question | Status |
|---|---|
| Is it a proposed format with a published structure? | Yes, at llmstxt.org, authored by Jeremy Howard, first published September 2024 |
| Is it an official standard? | No. The page calls it a proposal and invites community input |
| Does Google say you need it for AI Overviews or AI Mode? | No. Google says no additional machine-readable files or AI text files are needed |
| Have major AI providers documented reading third-party llms.txt files? | We could not find any such documentation |
| Do AI companies publish llms.txt for their own docs? | Some do. For example, OpenAI publishes one for its developer documentation |
| Does it improve rankings or citations? | No verified evidence |

We did not check every provider's documentation, so if one has started to support it, that would change the picture.

## Should You Publish One?

**Reasons to:** It takes an hour. It forces you to decide which pages best describe your business. Developer tools and coding assistants, which fetch documentation on demand, are the use case where adoption is most plausible. It does no harm if kept accurate.

**Reasons not to bother yet:** If you have limited time, the same hour is usually better spent on crawlable pages, clear answers and consistent business facts, which help every system.

**A sensible approach:**

1. Do the foundations first. See [what GEO is](/blog/what-is-generative-engine-optimization-geo-vs-aeo-vs-seo/).
2. Publish a short llms.txt listing 10 to 30 of your best pages with one-line descriptions.
3. Keep it accurate, and update it when pages move.
4. Do not expect results. If your server logs show AI bots fetching it, that is information; if they do not, you have lost little.
5. Never use it to stuff keywords or to claim things the pages do not say.

## The Short Version

llms.txt is a cheap, optional signpost for AI agents. It is a proposal with no confirmed support from the major search and AI providers, and Google says you do not need it. Publish one if it is quick for you, keep it truthful, and put your real effort into the content and technical basics that every system rewards.

For help with the parts that do move results, see our [answer engine optimization service](/solutions/aeo-seo/).

<!-- SEOAI:FAQ:START --><div class="mt-10 p-6 bg-gray-50 rounded-lg"><h3 class="text-2xl md:text-3xl font-normal text-gray-900 mb-6">Frequently asked questions</h3><div class="space-y-6"><div><p class="text-lg font-medium text-gray-900 mb-2">What is llms.txt?</p><p class="text-gray-600 leading-relaxed">llms.txt is a Markdown file placed on a website that gives AI agents a short summary of the site and a curated list of links to its most useful pages. It was proposed by Jeremy Howard in September 2024.</p></div><div><p class="text-lg font-medium text-gray-900 mb-2">Is llms.txt an official standard?</p><p class="text-gray-600 leading-relaxed">No. Its own page describes it as a proposal and says it is open for community input.</p></div><div><p class="text-lg font-medium text-gray-900 mb-2">Does Google use llms.txt?</p><p class="text-gray-600 leading-relaxed">Google's documentation on AI features says you do not need new machine-readable files or AI text files to appear in AI Overviews or AI Mode. It does not mention llms.txt as a requirement.</p></div><div><p class="text-lg font-medium text-gray-900 mb-2">Will llms.txt help me get cited by ChatGPT?</p><p class="text-gray-600 leading-relaxed">We found no provider documentation saying that ChatGPT or other major assistants read llms.txt from third-party sites, and no verified evidence that it improves citations. Treat it as optional.</p></div><div><p class="text-lg font-medium text-gray-900 mb-2">Where should llms.txt be placed?</p><p class="text-gray-600 leading-relaxed">At the site root, for example /llms.txt, or at any path to cover the pages under it. If more than one file applies, the proposal says agents should use the most specific one.</p></div></div></div><script type="application/ld+json">{"@type":"FAQPage","@context":"https://schema.org","mainEntity":[{"name":"What is llms.txt?","@type":"Question","acceptedAnswer":{"text":"llms.txt is a Markdown file placed on a website that gives AI agents a short summary of the site and a curated list of links to its most useful pages. It was proposed by Jeremy Howard in September 2024.","@type":"Answer"}},{"name":"Is llms.txt an official standard?","@type":"Question","acceptedAnswer":{"text":"No. Its own page describes it as a proposal and says it is open for community input.","@type":"Answer"}},{"name":"Does Google use llms.txt?","@type":"Question","acceptedAnswer":{"text":"Google's documentation on AI features says you do not need new machine-readable files or AI text files to appear in AI Overviews or AI Mode. It does not mention llms.txt as a requirement.","@type":"Answer"}},{"name":"Will llms.txt help me get cited by ChatGPT?","@type":"Question","acceptedAnswer":{"text":"We found no provider documentation saying that ChatGPT or other major assistants read llms.txt from third-party sites, and no verified evidence that it improves citations. Treat it as optional.","@type":"Answer"}},{"name":"Where should llms.txt be placed?","@type":"Question","acceptedAnswer":{"text":"At the site root, for example /llms.txt, or at any path to cover the pages under it. If more than one file applies, the proposal says agents should use the most specific one.","@type":"Answer"}}]}</script><!-- SEOAI:FAQ:END -->

## Sources

- Jeremy Howard, [The /llms.txt file (proposal, v2)](https://llmstxt.org/), published September 3, 2024
- Google Search Central, [AI features and your website](https://developers.google.com/search/docs/appearance/ai-features), read November 3, 2026
- Search Engine Journal, [Google Says LLMs.txt Comparable To Keywords Meta Tag](https://www.searchenginejournal.com/google-says-llms-txt-comparable-to-keywords-meta-tag/), April 17, 2025 (secondary report)
- OpenAI, [OpenAI developer docs llms.txt](https://developers.openai.com/llms.txt), read November 3, 2026

</div>
<!-- SEOAI:EXPANDEDCONTENT:START -->

## How to Publish an llms.txt File

Based on the structure described at llmstxt.org, the file is plain Markdown and only one part is strictly required: an H1 with your site or company name. From there you can add a short blockquote summary of one or two sentences saying what the company does, optional free-text notes on how to use the site, and H2 sections — such as Services or Guides — each holding a list of links, with an optional note after each link explaining what it covers. An Optional section marks links an agent can safely skip, like a company history page. The file can live at the site root or at a path within the site, in which case it covers the pages under that path. Because the format is this simple, publishing one is cheap and low risk.

## llms.txt vs llms-full.txt and Markdown Copies

Alongside the core llms.txt proposal, a companion llms-full.txt convention has become common in practice: instead of a curated list of links, it carries the full text in one file. The proposal itself also suggests offering clean Markdown copies of individual pages. At Zunkiree Labs we publish both an llms.txt and an llms-full.txt, plus Markdown copies of our Insights posts. The reason is practical rather than promotional — some tools prefer a single fetch over parsing many separate pages, and these files let those tools pull our content in one request.

## Does Your Site Actually Need One?

The honest answer in late 2026 is that it depends on what you expect from it. Google's own guidance on AI features states you do not need to create new machine-readable files, AI text files, or markup to appear in AI Overviews or AI Mode, so an llms.txt is not a prerequisite for showing up there. We also could not find any major search or AI provider documenting that it reads llms.txt files from third-party sites, and the file's author describes it as a proposal, not a standard. If you expect it to move rankings or citations, that outcome is not supported by anything we could verify. What is true is that publishing one is cheap and low risk — a reasonable choice if you want tools that prefer a single structured fetch to be able to use it, not something to count on for visibility gains.

<!-- SEOAI:EXPANDEDCONTENT:END -->
