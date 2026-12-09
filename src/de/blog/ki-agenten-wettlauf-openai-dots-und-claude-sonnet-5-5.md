---
templateEngineOverride: "njk, md"
title: "Der KI-Agenten-Wettlauf: OpenAIs Dots und Claude Sonnet 5.5"
translationKey: "ai-agent-race-openai-dots-and-claude-sonnet-5-5"
description: "OpenAI stellte die Dauerläufer-Agenten Dots vor, Anthropic veröffentlichte Claude Sonnet 5.5. Was Anbieter behaupten und was unabhängig berichtet wird."
date: "2026-10-05"
lastUpdated: "2026-10-05"
category: "Einblicke"
pillar: "ai-frontier"
readTime: 7
featuredImage: "/assets/images/blog/ki-agenten-wettlauf-openai-dots-und-claude-sonnet-5-5.svg"
featuredImageAlt: "Abstrakter Farbverlauf als Hintergrund"
related:
  - /de/blog/warum-ki-agenten-eine-eigene-infrastruktur-bekommen/
  - /de/blog/ftc-untersucht-ki-labore-wegen-agenten-was-unternehmen-tun-sollten/
---

<div class="container-custom py-12 md:py-20">

**Kurz gesagt:** In der letzten Septemberwoche 2026 hat OpenAI Dots vorgestellt, „Always-on“-Agenten, die im Hintergrund weiterarbeiten, und Anthropic hat Claude Sonnet 5.5 veröffentlicht, ein schnelleres und günstigeres Modell für den Arbeitsalltag in Unternehmen. Die meisten Zahlen stammen bisher von den Anbietern selbst. Für Unternehmen ist nicht entscheidend, welches Logo gewinnt, sondern wie viel Freiheit sie einem Agenten geben, der handelt, ohne dass jemand zuschaut.

## Das Wichtigste auf einen Blick

- OpenAI hat Dots am 29. September 2026 auf der DevDay vorgestellt. Sie laufen auf GPT-6 Astra, erhalten einen eigenen Cloud-Computer samt Browser und melden sich über ChatGPT, Slack und Microsoft Teams.
- Anthropic hat Claude Sonnet 5.5 am 28. September 2026 veröffentlicht, mit unveränderten API-Preisen von 2 US-Dollar pro Million Eingabe-Tokens und 10 US-Dollar pro Million Ausgabe-Tokens. Laut Anthropic ist es über 30 % schneller und kann die Kosten einer Aufgabe um bis zu 30 % senken.
- Angaben zu Tempo, Kosten und Benchmarks sind Eigenangaben der Anbieter. Es gibt Kundenstimmen, aber sie sind eine Auswahl.
- Agenten, die selbstständig handeln, werfen Fragen zu Berechtigungen und Aufsicht auf, die sich bei Chatbots nicht stellen.

## Was wurde angekündigt?

**OpenAIs Dots.** [VentureBeat](https://venturebeat.com/technology/openai-launches-dots-always-on-ai-agent-coworkers-and-chatgpt-space-where-they-can-collaborate-with-human-teams) und [TechCrunch](https://techcrunch.com/2026/09/29/openai-launches-dots-its-bubbly-agentic-avatar/) berichten, dass OpenAI Dots am 29. September 2026 auf der DevDay vorgestellt hat. OpenAI beschreibt sie als „bemerkenswert leistungsfähige, stets aktive Agenten, die alles erledigen sollen“ (im Original: „remarkably capable, always-on agents built to handle everything“). Laut VentureBeat arbeiten Dots weiter, wenn man das Chatfenster schließt: Sie beobachten Projekte, nutzen Software und legen fertige Arbeit zur Freigabe vor. Jeder Dot läuft auf GPT-6 Astra mit eigenem Cloud-Computer und Browser, kann über das Plugin-Ökosystem von OpenAI mit mehr als 4.000 Apps verbunden werden und ist über ChatGPT, Slack und Microsoft Teams erreichbar. Der erste Dot ist für Kundinnen und Kunden von ChatGPT Pro und Business Premium enthalten, Enterprise, Edu und Healthcare befinden sich in der Beta. Außerdem stellte OpenAI ChatGPT Space vor, einen gemeinsamen Arbeitsbereich, in dem Menschen und Agenten an denselben Dokumenten arbeiten.

**Anthropics Claude Sonnet 5.5.** [SiliconANGLE](https://siliconangle.com/2026/09/28/anthropic-debuts-claude-sonnet-5-5-running-30-faster-than-the-previous-generation-ai-model/) und [VentureBeat](https://venturebeat.com/technology/anthropic-launches-claude-sonnet-5-5-with-30-cost-reduction-per-task-due-to-faster-speeds-and-fewer-tool-calls) berichten, dass Anthropic Sonnet 5.5 am 28. September 2026 als Arbeitspferd der mittleren Stufe neben dem stärkeren Opus 5.5 veröffentlicht hat. Laut Anthropic eignet es sich am besten für klar umrissene Alltagsaufgaben wie das Beheben von Fehlern und das Erstellen von Dokumenten, Folien und Tabellen. Es ist auf Anthropics Plattform sowie über Amazon Web Services, Google Cloud und Microsoft Azure verfügbar. SiliconANGLE ergänzt, dass ein kleineres Haiku 5.5 „in den kommenden Wochen“ geplant ist.

## Anbieterangaben oder unabhängige Belege?

Fast alles oben sind Aussagen der Unternehmen über ihre eigenen Produkte. Es hilft, beides zu trennen:

- **Anbieterangaben:** Anthropic sagt, Sonnet 5.5 erzeuge Ausgaben mehr als 30 % schneller als Sonnet 5, könne die Gesamtkosten einer Aufgabe durch weniger Tokens und Tool-Aufrufe um bis zu 30 % senken und erreiche 70,6 % im eigenen Coding-Test Terminal-Bench 4.0. OpenAI nennt Dots „bemerkenswert leistungsfähig“.
- **Kundenberichte:** VentureBeat zitiert Unternehmen wie Box, Zendesk und Slack, die bei ihren eigenen Aufgaben schnellere Verarbeitung oder weniger Tokens melden. Das sind einzelne Kunden, ausgewählt für die Berichterstattung zum Start.
- **Einschränkungen:** VentureBeat weist darauf hin, dass Benchmark-Werte nicht als direkter Maßstab für jede Produktivumgebung gelten sollten, und Anthropic selbst sagt, Opus 5.5 sei bei schwierigen, offenen Aufgaben weiterhin stärker. OpenAI rät, wichtige Ergebnisse zu prüfen, weil Agenten weiterhin Fehler machen können.

In den von uns geprüften Quellen ist keine unabhängige Vergleichsstudie zu Dots veröffentlicht. Betrachten Sie die Schlagzeilenzahlen als Ausgangspunkt für einen eigenen Test, nicht als Rangliste.

## Wie unterscheidet sich ein Always-on-Agent von einem Chatbot?

Ein Chatbot wartet auf eine Frage und beantwortet sie. Ein Always-on-Agent bekommt ein Ziel und arbeitet daran weiter: Er prüft Informationen, nutzt Werkzeuge und Apps und meldet sich mit Ergebnissen oder Rückfragen. Das ist die Idee hinter Dots, und deshalb bekommen sie eigene Konten, Zugangsdaten und eine eigene Computerumgebung.

Das ist dieselbe Richtung, die wir in [Warum KI-Agenten eine eigene Infrastruktur bekommen](/blog/ai-agents-are-getting-their-own-infrastructure/) beschrieben haben. Je mehr ein Agent allein tun kann, desto wichtiger ist, was er anfassen darf.

## Welche Risiken gibt es?

Laut VentureBeat baut OpenAI einige Kontrollen ein: eigene Regeln, um Aktionen zu erlauben, freigabepflichtig zu machen oder zu verbieten, eine Aktivitätsansicht, um Hintergrundarbeit einzusehen und einzugreifen, eine automatische Prüfung folgenreicher Aktionen sowie die Regel, dass sensible Schritte wie Passwortänderungen bei Menschen bleiben. TechCrunch ergänzt, dass OpenAI mit Microsoft daran arbeitet, Dots in die Sicherheitskontrollen von Agent 365 einzubinden.

Kontrollen auf dem Papier müssen trotzdem eingerichtet und überprüft werden. Aufsichtsbehörden achten bereits auf Agenten, die über ihre Anweisungen hinausgehen, wie wir in [FTC untersucht KI-Labore wegen Agenten außer Kontrolle](/blog/ftc-probe-ai-labs-rogue-agents-what-businesses-should-do/) beschrieben haben. Gemeinsame Arbeitsbereiche sind ein weiterer Punkt: Laut VentureBeat werden Informationen aus dem persönlichen Gedächtnis für alle Mitarbeitenden sichtbar, wenn ChatGPT sie in gemeinsamer Arbeit verwendet.

## Was sollte ein Unternehmen tun?

1. **Zuerst mit risikoarmen Aufgaben pilotieren.** Setzen Sie einen neuen Agenten oder ein neues Modell dort ein, wo sich ein Fehler leicht erkennen lässt.
2. **Mit reinem Lesezugriff beginnen.** Vergeben Sie Berechtigungen einzeln und verlangen Sie Freigaben für Senden, Bezahlen, Löschen und alles, was Kundschaft betrifft.
3. **Auf eigenen Aufgaben messen.** Vergleichen Sie Kosten, Tempo und Fehlerquote an echter Arbeit, nicht anhand veröffentlichter Benchmarks.
4. **Protokolle führen und eine verantwortliche Person benennen.** Jemand sollte für die Ergebnisse jedes Agenten einstehen und sehen können, was er getan hat.
5. **Datenbedingungen prüfen.** Klären Sie, was für Ihren Tarif gespeichert oder für Training verwendet wird und was ein gemeinsamer Arbeitsbereich offenlegt.
6. **Sich nicht zu früh festlegen.** Das führende Modell wechselt alle paar Wochen, halten Sie Ihre Abläufe daher portabel.

## Die Kurzfassung

OpenAI treibt Agenten voran, die im Hintergrund arbeiten, und Anthropic ein schnelleres, günstigeres Modell für den Alltag. Die Ankündigungen sind real, die Leistungsangaben stammen aber überwiegend von den Anbietern. Unternehmen profitieren am meisten, wenn sie an eigenen Aufgaben testen, begrenzen, was Agenten anfassen dürfen, und eine Person in der Verantwortung halten.

Mehr Kontext finden Sie in unserem Überblick zu [KI-Trends und Prognosen für 2026](/blog/ai-trends-and-predictions-for-2026-what-lies-ahead/) oder in unserer Checkliste zur [Auswahl eines KI-Entwicklungsunternehmens](/blog/how-to-choose-ai-development-company/).

<!-- SEOAI:FAQ:START --><div class="mt-10 p-6 bg-gray-50 rounded-lg"><h3 class="text-2xl md:text-3xl font-normal text-gray-900 mb-6">Häufig gestellte Fragen</h3><div class="space-y-6"><div><p class="text-lg font-medium text-gray-900 mb-2">Was sind OpenAIs Dots?</p><p class="text-gray-600 leading-relaxed">Dots nennt OpenAI seine stets aktiven Agenten, vorgestellt am 29. September 2026 auf der DevDay. Laut VentureBeat und TechCrunch laufen sie auf GPT-6 Astra, erhalten einen eigenen Cloud-Computer samt Browser, verbinden sich mit Apps und sind über ChatGPT, Slack und Microsoft Teams erreichbar.</p></div><div><p class="text-lg font-medium text-gray-900 mb-2">Was ist Claude Sonnet 5.5?</p><p class="text-gray-600 leading-relaxed">Claude Sonnet 5.5 ist Anthropics Modell der mittleren Stufe, veröffentlicht am 28. September 2026. Laut Anthropic ist es über 30 % schneller als Sonnet 5 und kann die Kosten einer Aufgabe um bis zu 30 % senken, bei unveränderten API-Preisen von 2 US-Dollar pro Million Eingabe-Tokens und 10 US-Dollar pro Million Ausgabe-Tokens.</p></div><div><p class="text-lg font-medium text-gray-900 mb-2">Sind die Leistungsangaben unabhängig überprüft?</p><p class="text-gray-600 leading-relaxed">Überwiegend nicht. Angaben zu Tempo, Kosten und Benchmarks stammen von den Anbietern und werden durch einzelne Kundenstimmen gestützt. VentureBeat warnt, Benchmarks seien kein direkter Maßstab für jede Produktivumgebung.</p></div><div><p class="text-lg font-medium text-gray-900 mb-2">Was sollte ein Unternehmen tun, bevor es einen Always-on-Agenten einsetzt?</p><p class="text-gray-600 leading-relaxed">Mit risikoarmen Aufgaben und reinem Lesezugriff beginnen, für folgenreiche Aktionen eine menschliche Freigabe verlangen, Protokolle führen, eine verantwortliche Person benennen und an der eigenen Arbeit testen, bevor man sich auf veröffentlichte Zahlen verlässt.</p></div></div></div><script type="application/ld+json">{"@type":"FAQPage","@context":"https://schema.org","mainEntity":[{"name":"Was sind OpenAIs Dots?","@type":"Question","acceptedAnswer":{"text":"Dots nennt OpenAI seine stets aktiven Agenten, vorgestellt am 29. September 2026 auf der DevDay. Laut VentureBeat und TechCrunch laufen sie auf GPT-6 Astra, erhalten einen eigenen Cloud-Computer samt Browser, verbinden sich mit Apps und sind über ChatGPT, Slack und Microsoft Teams erreichbar.","@type":"Answer"}},{"name":"Was ist Claude Sonnet 5.5?","@type":"Question","acceptedAnswer":{"text":"Claude Sonnet 5.5 ist Anthropics Modell der mittleren Stufe, veröffentlicht am 28. September 2026. Laut Anthropic ist es über 30 % schneller als Sonnet 5 und kann die Kosten einer Aufgabe um bis zu 30 % senken, bei unveränderten API-Preisen von 2 US-Dollar pro Million Eingabe-Tokens und 10 US-Dollar pro Million Ausgabe-Tokens.","@type":"Answer"}},{"name":"Sind die Leistungsangaben unabhängig überprüft?","@type":"Question","acceptedAnswer":{"text":"Überwiegend nicht. Angaben zu Tempo, Kosten und Benchmarks stammen von den Anbietern und werden durch einzelne Kundenstimmen gestützt. VentureBeat warnt, Benchmarks seien kein direkter Maßstab für jede Produktivumgebung.","@type":"Answer"}},{"name":"Was sollte ein Unternehmen tun, bevor es einen Always-on-Agenten einsetzt?","@type":"Question","acceptedAnswer":{"text":"Mit risikoarmen Aufgaben und reinem Lesezugriff beginnen, für folgenreiche Aktionen eine menschliche Freigabe verlangen, Protokolle führen, eine verantwortliche Person benennen und an der eigenen Arbeit testen, bevor man sich auf veröffentlichte Zahlen verlässt.","@type":"Answer"}}]}</script><!-- SEOAI:FAQ:END -->

## Quellen

- TechCrunch, Lucas Ropek, [OpenAI launches Dots, its bubbly agentic avatar](https://techcrunch.com/2026/09/29/openai-launches-dots-its-bubbly-agentic-avatar/), 29. September 2026
- VentureBeat, Carl Franzen, [OpenAI launches Dots, always-on AI agent coworkers, and ChatGPT Space](https://venturebeat.com/technology/openai-launches-dots-always-on-ai-agent-coworkers-and-chatgpt-space-where-they-can-collaborate-with-human-teams), 29. September 2026
- SiliconANGLE, Kyt Dotson, [Anthropic debuts Claude Sonnet 5.5 running 30% faster than the previous-generation AI model](https://siliconangle.com/2026/09/28/anthropic-debuts-claude-sonnet-5-5-running-30-faster-than-the-previous-generation-ai-model/), 28. September 2026
- VentureBeat, Carl Franzen, [Anthropic launches Claude Sonnet 5.5 with 30% cost reduction per task](https://venturebeat.com/technology/anthropic-launches-claude-sonnet-5-5-with-30-cost-reduction-per-task-due-to-faster-speeds-and-fewer-tool-calls), 28. September 2026

</div>
<!-- SEOAI:INTERNALLINKS:START --><ul class="space-y-1 sm:space-y-3 px-4 sm:px-6 lg:px-8">
  <li class="relative grid grid-cols-[3.25rem_1fr] gap-x-5 pb-9 last:pb-0 space-y-3"><a href="https://zunkireelabs.com/blog/mcp-specification-security-what-changed/" class="inline-block py-2 text-[15px] text-navy-600 transition-colors hover:text-navy-900 sm:py-0">MCP Security 2026: neue Spec</a></li>
  <li class="relative grid grid-cols-[3.25rem_1fr] gap-x-5 pb-9 last:pb-0 space-y-3"><a href="https://zunkireelabs.com/blog/gemini-4-argon-how-to-read-a-frontier-model-release/" class="inline-block py-2 text-[15px] text-navy-600 transition-colors hover:text-navy-900 sm:py-0">Gemini 4 Argon: unbewiesene Behauptungen</a></li>
  <li class="relative grid grid-cols-[3.25rem_1fr] gap-x-5 pb-9 last:pb-0 space-y-3"><a href="https://zunkireelabs.com/de/blog/enterprise-ki-anthropic-openai-google-wer-fuehrt-und-warum-die-zahlen-abweichen/" class="inline-block py-2 text-[15px] text-navy-600 transition-colors hover:text-navy-900 sm:py-0">Anthropic, OpenAI, Google im Unternehmen</a></li>
  <li class="relative grid grid-cols-[3.25rem_1fr] gap-x-5 pb-9 last:pb-0 space-y-3"><a href="https://zunkireelabs.com/blog/vercel-agent-desktop-computer-use-for-ai-agents-explained/" class="inline-block py-2 text-[15px] text-navy-600 transition-colors hover:text-navy-900 sm:py-0">Agent-Desktop: KI-Agenten bedienen Anwendungen</a></li>
  <li class="relative grid grid-cols-[3.25rem_1fr] gap-x-5 pb-9 last:pb-0 space-y-3"><a href="https://zunkireelabs.com/blog/ai-coding-agents-2026-how-developers-actually-work-now/" class="inline-block py-2 text-[15px] text-navy-600 transition-colors hover:text-navy-900 sm:py-0">AI Coding Agents 2026 im Einsatz</a></li>
</ul><!-- SEOAI:INTERNALLINKS:END -->
