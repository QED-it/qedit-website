---
title: "Formal verification pitfalls: how verified code still fails"
description: "Proving False, oversized trust bases, a vague trusted computing base, proving the wrong theorem, and the other formal verification pitfalls, with real cases and a checklist for reviewing a verification claim, in Rust and beyond."
date: "2026-12-16"
authors: ["Antoine Rondelet"]
topics: ["Formal verification", "Security audits", "Rust"]
---

"Formally verified" is a strong claim, but it is not the same as "bug-free". A machine-checked proof guarantees exactly what its theorem states, under exactly the assumptions it makes, for exactly the code it models. Everything outside that scope is unproven, and real systems have shipped serious bugs in that gap.

This post walks through the most common formal verification pitfalls, with real cases for each, and ends with a checklist for reviewing a verification claim. It builds on the [usual gotchas](/blog/what-is-formal-verification/#the-usual-gotchas-of-formal-verification) section of our [formal verification primer](/blog/what-is-formal-verification/), and it applies whether you verify Rust, C or a protocol design.

## 1. Proving False: an unsound system proves everything

A proof assistant is only useful if it cannot prove `False`. From `False`, every statement follows, so a single inconsistency makes every theorem in the project worthless, however long and careful the proofs are.

Inconsistency can enter in two ways:

- **Through your own axioms.** An axiom is a statement the checker accepts without proof. Two innocent-looking axioms can contradict each other, and nothing warns you.
- **Through the checker itself.** Kernels are software, and software has bugs. In July 2026, an AI-assisted "disproof" of the Collatz conjecture was accepted by Lean's kernel. It turned out to exploit a soundness bug in how the kernel handled nested inductive types, and it also passed an older version of the independent Nanoda checker. The bug was fixed in Lean 4.32.2 ([postmortem](https://leodemoura.github.io/blog/2026-8-1-postmortem-for-kernel-soundness-bug-14576/)).

Contradictory hypotheses are a related trap, but a different one. A theorem of the form "if A and B, then C" is vacuously true when A and B can never hold together. The system stays consistent and the proof checks, but that theorem says nothing.

**What to do:** list every axiom a theorem depends on (`#print axioms` in Lean) and justify each one, rule out vacuous hypotheses by exhibiting an input that satisfies them, keep the toolchain up to date, and recheck important results with an independent checker where one exists. Our primer has a worked example of how [an unsound axiom proves everything](/blog/what-is-formal-verification/#1-an-unsound-axiom-proves-everything).

## 2. Too many axioms: an oversized trust base

Axioms are sometimes necessary to e.g. account for a cryptographic hardness assumption, or a library you decide to trust rather than verify. But every axiom, admitted lemma or leftover `sorry` is a statement you are taking on faith, and they accumulate quietly. A project whose main theorem rests on dozens of unproved statements is much weaker than its headline suggests.

The same applies to tactics and options that bypass the kernel, such as evaluating a decision procedure natively instead of checking it. They are convenient, and each one widens what you trust.

**What to do:** keep an inventory of everything that is assumed rather than proved, prove what can be proved, and make the remaining axioms small, standard and easy to review. A short, explicit list of assumptions is a feature, not an admission of weakness.

## 3. A vague trusted computing base

Every verification effort has a trusted computing base (TCB): the components you rely on without proof. Typically that includes the proof checker, the tools that translate code into the prover, the compiler that turns verified source into a binary, the runtime, the operating system and the hardware.

The pitfall is not having a TCB. It is leaving it vague. If the TCB is not written down, nobody can tell whether it matches the threat model, and bugs in it are invisible to the proof:

- **CompCert,** the verified C compiler, has a rigorous correctness proof, yet bugs have been found in it. A study of its TCB found that none of them were in the verified parts: they sat in the front-end elaboration and, mostly, in the part of the back end that expands and prints assembly ([paper](https://arxiv.org/abs/2201.10280)).
- **Verified file systems** can still lose data. Fuzzing found three new crash-consistency bugs in FSCQ and Yxv6. The Yxv6 developers traced their two to unverified glue code around the file system. The one in FSCQ came from combining two kinds of disk writes, a case its proofs did not cover ([Hydra](https://par.nsf.gov/servlets/purl/10208180)).
- **Verified cryptography libraries** have seen bugs in platform-specific stubs and in unverified wrappers around verified code. The write-up by pereq (formerly Cryspen) on HACL\* and libcrux is a candid account of where those bugs live and what the trust base includes, down to the compilers ([post](https://pereq.eu/blog/strengths-and-limitations/)).

**What to do:** write the TCB down, component by component, and check it against your threat model. Then plan your testing and auditing strategy on your TCB components, since the proof cannot cover them.

## 4. Proving the wrong theorem

A proof can be perfectly correct and still miss the point, because the specification does not say what you meant. This is one of the hardest pitfalls to catch, because the checker cannot help: **it verifies the theorem you wrote, not the one you intended.**

- When researchers ported the proofs of AWS's C Common library to other tools, they found no new bugs in the code but several errors in the specifications. In one, a proof meant to check for multiplication overflow actually checked for overflow of an addition ([paper](https://arxiv.org/abs/2107.00723)).
- HACL\* has had bugs in its high-level specifications, which required changes to both the code and the proofs ([post](https://pereq.eu/blog/strengths-and-limitations/)).

**What to do:** have someone other than the proof author review the specification against the real requirement, the standard or the paper. Where possible, make the specification executable and test it against reference vectors. Our primer covers this in [proving the wrong theorem](/blog/what-is-formal-verification/#3-proving-the-wrong-theorem). For critical code, you can also [have the formal verification work audited](/blog/formal-verification-vs-security-audit/#auditing-formal-verification-work).

## 5. Assumptions that do not hold in production

Proofs often rest on assumptions about the environment: how inputs are bounded, how state is initialized, how other components behave. Each assumption is a place where the proof and reality can diverge.

- **Silo Finance.** The formal verification of Silo's lending protocol assumed that the utilization rate could not exceed 100%, an assumption added to avoid prover timeouts. A vulnerability lived exactly in the states that assumption ruled out ([post-mortem](https://medium.com/certora/silo-finance-post-mortem-3b690fffeb08)).
- **Terrapin (SSH).** Pen-and-paper security proofs of SSH's secure channel assumed that sequence counters started at zero when encryption was activated. In SSH they do not reset, and the Terrapin attack used that gap to break channel integrity ([paper](https://arxiv.org/abs/2312.12422)). Machine-checking a proof does not remove this risk: the checker takes the assumption as given.

**What to do:** treat every assumption as a claim that needs its own justification. Either prove it, enforce it in the code, or record it as part of the TCB and test it.

## 6. The gap between the model and the code

Unless your code is written in the prover's own language, the proof is about a model of the code, not the code itself. For Rust, that model is often produced by translation tools such as Charon, Aeneas and hax. Not every Rust feature translates, so real projects add hand-written fills, patches that rewrite code into a form that extracts, and modeled dependencies. Each of these can introduce a mismatch.

**What to do:** keep the model tied to the source mechanically, make every patch and hand-written fill small, named and reviewed, and run differential tests that execute the model and the real code on the same inputs. This is exactly what [Keal](/services/formal-verification/keal/), our open-source tool for formal verification of Rust in Lean 4, is built to structure: it pins the source and toolchain, records every extraction run, and keeps an inventory of what did not translate. Our [formal verification of Solana's zk-sdk](/services/formal-verification/solana-zk-sdk/) applies these rules to production cryptography. The primer discusses this pitfall as [the gap between the model and the code](/blog/what-is-formal-verification/#4-the-gap-between-the-model-and-the-code).

## 7. Proofs that drift from the code

Code changes. A proof done against last quarter's commit says nothing about today's, and a model that is not re-derived from the source will silently describe code that no longer exists.

**What to do:** pin the exact commit a proof is about, re-run extraction and proof checking in CI on every change, and fail the build when a proof breaks.

## 8. Properties nobody stated

A proof covers the properties in its specification and nothing else. Functional correctness says nothing about side channels, termination, performance, or how a verified component behaves when composed with others. For cryptographic code, constant-time behavior is a common blind spot: a compiler can turn constant-time source into branching machine code.

**What to do:** list the properties your threat model needs, and mark which ones are proved, which are tested, and which are out of scope. Our primer also covers [termination and partiality](/blog/what-is-formal-verification/#5-termination-and-partiality).

## A checklist for reviewing a verification claim

Before relying on "formally verified", ask:

1. **What exactly is proved?** Read the main theorems, not the summary.
2. **Is it the right theorem?** Has someone other than the author checked the specification against the real requirement?
3. **What is assumed?** List every axiom, admitted lemma and hypothesis, and check that none is vacuous or contradictory.
4. **What is trusted?** Is the TCB written down, and does it match the threat model?
5. **Which code is covered?** Is the proof about the deployed code, at the deployed commit, and how was the model produced?
6. **Was it checked by a kernel?** Which checker and version, and was it re-checked independently?
7. **What is out of scope?** Side channels, termination, composition, unverified wrappers and platform code.
8. **How is it kept up to date?** Does CI re-check the proofs on every change?

## How we approach it

None of these pitfalls is a reason to avoid formal verification. They are reasons to do it carefully, and to review it. When we [formally verify Rust and cryptographic code](/services/formal-verification/), we write the TCB down, keep axioms minimal and explicit, tie the model to a pinned commit with [Keal](/services/formal-verification/keal/), and pair proofs with differential tests. We also review other teams' verification work, alongside our [cryptography security audits](/services/audits/). To decide what your project needs, see [formal verification or security audit?](/blog/formal-verification-vs-security-audit/)

:::cta /contact-us/ Get in touch
**Verifying critical code, or relying on someone else's proofs?** We can formally verify your Rust and cryptographic code, or review an existing verification effort: the specification, the axioms, the model and the trusted computing base.
:::
