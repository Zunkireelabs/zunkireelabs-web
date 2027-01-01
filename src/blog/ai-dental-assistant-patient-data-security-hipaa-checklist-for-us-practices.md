---
title: "AI Dental Assistant and Patient Data Security: A HIPAA Checklist for US Practices"
seoTitle: "AI Dental Assistant HIPAA Checklist for US Practices"
seoDescription: "A plain-English HIPAA checklist for US practices adopting an AI dental assistant: BAAs, access controls, audit logs and questions for vendors."
translationKey: "ai-dental-assistant-patient-data-security-hipaa-checklist-for-us-practices"
description: "Thinking of an AI dental assistant? A plain-English HIPAA checklist for US practices: business associate agreements, access controls, audit logs and questions for vendors."
date: 2026-10-12
lastUpdated: 2026-10-12
category: Insights
pillar: "ai-healthcare"
tags:
  - Dental AI
  - HIPAA
  - Patient Data
readTime: 8
featuredImage: "/assets/images/blog/ai-dental-assistant-patient-data-security-hipaa-checklist-for-us-practices.svg"
ogType: article
related:
  - /blog/what-is-a-dental-ai-virtual-assistant/
  - /blog/how-to-choose-a-virtual-assistant-for-healthcare/
---

<div class="container-custom py-12 md:py-20">

**In short:** If an AI dental assistant will see patient information, HIPAA treats the vendor as a business associate. Before you share anything, you need written assurances that it will safeguard the data, and the vendor's system needs the technical controls the Security Rule describes. This is a checklist of what to ask, not legal advice. Have your compliance lead or counsel confirm your own situation.

## Key Takeaways

- An AI vendor that creates, receives, maintains or transmits protected health information (PHI) for your practice is generally a business associate. Confirm this with your counsel.
- Before PHI is shared, 45 CFR 164.502(e) requires satisfactory assurance that the business associate will appropriately safeguard it, recorded in a written contract.
- The Security Rule's technical safeguards cover access control, audit controls, integrity, authentication and transmission security.
- Some safeguards are labelled "addressable", which means you must assess them and document your decision, not that you can ignore them.
- Ask where the data is stored, whether it is used to train models, who can see conversations and how a breach would be reported.

## Why Does Patient Data Make AI Assistants Different?

A dental AI assistant is useful because it handles patient conversations: booking, rescheduling, insurance questions and reminders. Every one of those conversations can contain a name, a phone number, a treatment or a payment detail. That is the information HIPAA protects, so choosing the assistant is partly a data-protection decision.

## Do You Need a Business Associate Agreement?

If the vendor will create, receive, maintain or transmit PHI for you, HIPAA generally treats it as a business associate. Under [45 CFR 164.502(e)](https://www.law.cornell.edu/cfr/text/45/164.502), a covered entity must obtain "satisfactory assurance that the business associate will appropriately safeguard the information" before disclosing PHI, and those assurances must be documented in a written contract that meets 45 CFR 164.504(e). In practice that contract is the business associate agreement (BAA).

Whether a specific tool counts is a legal question about how it handles data. If a vendor will not sign a BAA but wants access to patient data, treat that as a stop sign.

## What Technical Controls Should the System Have?

The Security Rule's technical safeguards, in [45 CFR 164.312](https://www.law.cornell.edu/cfr/text/45/164.312), name five standards. Here is what to ask for each:

| Standard | What to ask the vendor |
|---|---|
| Access control | Does every user have a unique ID? Can access be limited by role? Is there an automatic logoff? |
| Audit controls | Are actions on patient data recorded, and can you review the log? |
| Integrity | How is patient data protected from improper change or deletion? |
| Person or entity authentication | How does the system confirm that a user or connected system is who it claims to be? |
| Transmission security | Is data encrypted as it moves between the patient, the assistant and your systems? |

Under the rule, unique user identification and an emergency access procedure are required. Others, such as encryption and automatic logoff, are "addressable". Addressable means you assess whether the measure is reasonable for your practice and document the decision. It does not mean optional.

## What Else Should You Ask Before You Sign?

- **Where is the data stored,** and in which country?
- **Is patient data used to train the vendor's models?** Get the answer in writing.
- **Who at the vendor can read conversations,** and is that access logged?
- **How long is data kept,** and can it be deleted when you leave?
- **What happens in a breach?** Ask how fast you would be told and who is responsible for what.
- **Can the assistant hand off to a human?** Clinical or sensitive questions should never be answered by guesswork.

## How Should a Practice Start Safely?

1. Begin with tasks that need little PHI, such as opening hours, directions and general service questions.
2. Add scheduling only once the BAA is signed and the controls above are confirmed.
3. Test the assistant with fictional patients before real ones.
4. Review the logs weekly for the first month.
5. Write down who owns compliance for the tool, and review it at least yearly.

## The Takeaway

An AI assistant can take routine calls off your front desk, but only if the data side is handled first. Get the BAA signed, ask for the controls in the table, and start small. If a vendor cannot answer these questions plainly, keep looking.

For one example of a dental assistant in development, see [how Zunkiree Labs is building Dental AI Assistant](/resources/dental-ai-case-study/). It is a private beta, and this checklist applies to it as it would to any vendor.

<!-- SEOAI:FAQ:START --><div class="mt-10 p-6 bg-gray-50 rounded-lg"><h3 class="text-2xl md:text-3xl font-normal text-gray-900 mb-6">Frequently asked questions</h3><div class="space-y-6"><div><p class="text-lg font-medium text-gray-900 mb-2">Does an AI dental assistant have to be HIPAA compliant?</p><p class="text-gray-600 leading-relaxed">If it creates, receives, maintains or transmits protected health information for a US practice, HIPAA generally applies to the vendor as a business associate, and the practice needs a written agreement and appropriate safeguards. Confirm your own situation with counsel.</p></div><div><p class="text-lg font-medium text-gray-900 mb-2">What is a business associate agreement (BAA)?</p><p class="text-gray-600 leading-relaxed">A BAA is the written contract through which a vendor gives a covered entity satisfactory assurance that it will appropriately safeguard protected health information, as required by 45 CFR 164.502(e) and 164.504(e).</p></div><div><p class="text-lg font-medium text-gray-900 mb-2">Can an AI assistant be used without sharing patient data?</p><p class="text-gray-600 leading-relaxed">Yes. A first version can answer general questions such as opening hours and services without touching PHI. Add scheduling only after the agreement and controls are in place.</p></div><div><p class="text-lg font-medium text-gray-900 mb-2">What does addressable mean in the HIPAA Security Rule?</p><p class="text-gray-600 leading-relaxed">Addressable does not mean optional. You assess whether the measure is reasonable and appropriate for your practice, implement it or an equivalent alternative, and document the decision.</p></div><div><p class="text-lg font-medium text-gray-900 mb-2">What should I ask an AI vendor about patient data?</p><p class="text-gray-600 leading-relaxed">Ask where data is stored, whether it trains the vendor's models, who can read conversations, how long data is kept, how breaches are reported and whether a human can take over.</p></div></div></div><!-- SEOAI:FAQ:END -->

## Sources

- Legal Information Institute, [45 CFR 164.502, Uses and disclosures of protected health information: general rules](https://www.law.cornell.edu/cfr/text/45/164.502).
- Legal Information Institute, [45 CFR 164.312, Technical safeguards](https://www.law.cornell.edu/cfr/text/45/164.312).

<script type="application/ld+json">{"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "Does an AI dental assistant have to be HIPAA compliant?", "acceptedAnswer": {"@type": "Answer", "text": "If it creates, receives, maintains or transmits protected health information for a US practice, HIPAA generally applies to the vendor as a business associate, and the practice needs a written agreement and appropriate safeguards. Confirm your own situation with counsel."}}, {"@type": "Question", "name": "What is a business associate agreement (BAA)?", "acceptedAnswer": {"@type": "Answer", "text": "A BAA is the written contract through which a vendor gives a covered entity satisfactory assurance that it will appropriately safeguard protected health information, as required by 45 CFR 164.502(e) and 164.504(e)."}}, {"@type": "Question", "name": "Can an AI assistant be used without sharing patient data?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. A first version can answer general questions such as opening hours and services without touching PHI. Add scheduling only after the agreement and controls are in place."}}, {"@type": "Question", "name": "What does addressable mean in the HIPAA Security Rule?", "acceptedAnswer": {"@type": "Answer", "text": "Addressable does not mean optional. You assess whether the measure is reasonable and appropriate for your practice, implement it or an equivalent alternative, and document the decision."}}, {"@type": "Question", "name": "What should I ask an AI vendor about patient data?", "acceptedAnswer": {"@type": "Answer", "text": "Ask where data is stored, whether it trains the vendor's models, who can read conversations, how long data is kept, how breaches are reported and whether a human can take over."}}]}</script>

</div>
<!-- SEOAI:EXPANDEDCONTENT:START -->

## Questions to Ask an AI Vendor Before You Share Data

A dental AI assistant touches bookings, rescheduling, insurance questions and reminders, and any of those can carry a name, a phone number, a treatment or a payment detail. So before you hand that information over, get plain answers in writing. Ask where the data is stored. Ask whether conversations are used to train models. Ask who can see those conversations. Ask how a breach would be reported, and how quickly. Keep the answers alongside your business associate agreement so your compliance lead can check them later.

## Is an AI Receptionist HIPAA Compliant by Default?

No AI tool is HIPAA compliant just because a vendor says so. Whether a specific receptionist or phone agent counts is a legal question about how it handles data. If the tool creates, receives, maintains or transmits PHI for your practice, HIPAA generally treats it as a business associate, which means you need a signed BAA before any patient data is shared. The system also needs the technical safeguards the Security Rule describes in 45 CFR 164.312. A vendor that wants access to patient data but will not sign a BAA is a stop sign.

## What "Addressable" Means on the Security Rule

Some of the Security Rule's technical safeguards are labelled "addressable", and that wording trips people up. It does not mean the safeguard is optional. It means you have to assess whether it's reasonable and appropriate for your practice, then document the decision you made and why. The five technical standards in 45 CFR 164.312 cover access control, audit controls, integrity, authentication and transmission security, so work through each one with the vendor and keep a record of what you decided. Have your compliance lead or counsel confirm your own situation.

<!-- SEOAI:EXPANDEDCONTENT:END -->
