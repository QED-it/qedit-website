---
title: "The game has changed: information security in the age of AI"
description: "AI models now find software bugs, cryptanalytic attacks and mathematical proofs at scale. What this means for information security, and how to prepare."
date: "2026-12-02"
authors: ["Antoine Rondelet"]
---

The emergence of powerful AI models is changing how entire fields work. Mathematicians use them to search for proofs, cryptographers to bulletproof their schemes, and security engineers to search for bugs. The pace of progress is fast, and it brings a new set of challenges for software security.

A few examples from 2026 illustrate the point. Security engineer Taylor Hornby used Anthropic's Claude to review the Orchard circuit of Zcash, and found a critical soundness bug that could have allowed unlimited counterfeit ZEC to be minted. The bug had survived four years of expert review. Fortunately, it was found by a white hat hired to look for exactly this kind of issue. It was fixed quickly, and led to the Ironwood network upgrade. Developers found no sign of exploitation, although the design of the shielded pool means this cannot be proven cryptographically. The same year, the public RSA factoring record fell twice in sixteen days, both times with the help of AI models.

Not every headline holds up, though, and the security space is still learning how to react. In November 2026, rumours circulated that Anthropic had found a way to break RSA-2048, and with it factoring, one of the core computational assumptions behind today's public-key cryptography. The rumours were wrong (to the best of our knowledge - at the time of writing this piece). When Anthropic published its results, they turned out to be about lattices rather than factoring, and far more theoretical than practical.

## What actually happened

Anthropic's main claim is a quantum algorithm that attacks certain structured lattice problems (some versions of Ring- and Module-LWE) in quasi-polynomial time. NIST's structured lattice standards, ML-KEM and ML-DSA, fall within the scope of the attack. However, as deployed, they are not directly affected by its asymptotic speedup.

Before publishing, Anthropic shared its results with several members of the [Cryptography Incident Review Group](https://cirg.org/) (CIRG), which then published an [initial assessment](https://cirg.org/statements/1/). Its verdict was reassuring. The attack needs a large-scale quantum computer and vastly more computation than the best known attacks, which are themselves far out of reach. Its significance is asymptotic: scaled-up structured lattice systems gain quantum security more slowly than we thought. CIRG also expected the attack to improve, and left open whether it could ever lower the cost of breaking practical systems.

So, nothing to panic about. Keep migrating to post-quantum cryptography. But I believe the way this result came about matters as much as the result itself. Information security is going through a paradigm shift: the tools to search for flaws, in code and in mathematics, have been handed to everyone.

## The game has changed

Think back to the personal computer revolution. Before it, serious computation was the privilege of governments, universities and large corporations. Then, almost overnight, anyone could run fast algorithms from their bedroom. Brute-forcing a weak password, factoring a small modulus or fuzzing a program became things an individual could do. Security had to adapt: key sizes grew, weak schemes were retired, and "the attacker has a fast computer" became a baseline assumption.

We are living through the same shift again. This time, what is being democratised is not raw computation, but *search*. Powerful AI models are remarkably good at extracting information from huge data sets: large code bases, vulnerability databases, the literature of an entire research field. From a laptop, anyone can now point a model at a system and ask it to look for flaws, across many systems at once. In 2026, Anthropic reported that its models [found vulnerabilities in several major cryptographic libraries](https://www.anthropic.com/news/discovering-cryptographic-weaknesses). It later went further and published a key-recovery attack on HAWK, a lattice-based post-quantum signature candidate.

This lowers the bar on both sides. Attackers need less expertise to find and exploit bugs. Researchers need less time to find new results in cryptanalysis, theoretical computer science and mathematics. The gap between "a flaw exists" and "someone has found it" is shrinking fast.

## Why mathematics and cryptanalysis fall first

The breakthroughs keep coming from the same places. In November 2026, Levent Alpöge, a mathematician at Anthropic, announced that he believes he has found, working with Claude, a proof of the Riemann Hypothesis, formalised in Lean. Whether or not it withstands review by the mathematical community, it is part of a clear trend.

This is not a coincidence. Mathematics and logic are domains where the rules are well defined and very strict. A proof either checks or it does not. An attack either recovers the key or it does not. These constraints act as guard rails: they steer the model towards the right direction and reject its mistakes mechanically. A model that can generate many candidate ideas, combined with a checker that cannot be fooled, is an extremely powerful search engine.

This is exactly the reason why AI and formal verification are such a good match, as I explained in our [primer on formal verification](/blog/what-is-formal-verification/): the AI proposes, the kernel disposes. Cryptanalysis is the same story. The more constrained the problem, the better the results. The lattice result is a product of all of these trends coming together.

## What this means for defenders

If finding flaws gets cheaper, security margins shrink faster than we are used to. A few consequences follow.

- **Assume your systems will be searched.** Every exposed code base, protocol and dependency will be scanned by models that do not get tired. Bugs that were "too obscure to matter" will be found.
- **Build for agility.** No scheme should be impossible to replace. Know where your cryptography lives, and make sure each primitive can be swapped quickly when an incident hits.
- **Keep migrating to post-quantum cryptography.** The lattice result is a reason to migrate carefully, not to wait. CIRG recommends the highest security level your application supports, and hybrid schemes that combine different mathematical foundations.
- **Raise the bar of assurance.** The same tools that find flaws can help prove their absence. Formal verification of critical code is becoming affordable.
- **Have an incident plan.** When a new result lands, the questions are always the same: are we affected, how badly, and what do we do now? The time to answer them is before it happens.

## Where we sit

At QEDIT, we sit on the practical side of cryptography. Our expertise is built on auditing cryptographic systems, from Zcash's [Sapling](/services/audits/sapling/) and [NU5](/services/audits/zcash-nu5/) upgrades onwards, and on responding to cryptography incidents and security vulnerabilities. We are also closely connected to the research community: we co-founded [ZKProof](https://zkproof.org/), our CEO Jonathan Rouach is a member of CIRG (in a personal capacity), and QEDIT supported the [Lattice Frontier](https://latticefrontier.org/) workshop at MIT in November.

This gives us a vantage point on how quickly things are moving, and on what it takes to turn a theoretical result into concrete, practical guidance.

## Conclusion

The personal computer made computation available to everyone, and security had to adapt. AI is now making search available to everyone, for flaws in code and in mathematics alike. The lattice result did not break anything deployed, but it shows where we are heading: more results, found faster, by more people.

All in all, security in the age of AI is less about any single algorithm, and more about how fast you can find out you are affected, and how fast you can respond.

*Want to know how your systems hold up in the post-AI and post-quantum era? We can [audit your cryptography](/services/audits/), help you plan a migration to post-quantum and crypto-agile systems, or formally verify your critical code. [Get in touch](/contact-us/).*
