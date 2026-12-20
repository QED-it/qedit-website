---
title: "Formal verification or security audit? How to choose for your Rust code"
description: "Formal verification and security audits answer different questions, cost different amounts and deliver different things. When to choose each, how to formally verify Rust code, and why the strongest guarantees combine both."
date: "2026-12-13"
authors: ["Antoine Rondelet"]
topics: ["Formal verification", "Security audits", "Rust"]
---

A question we hear often from teams shipping critical Rust code: "Why would I pay for an audit if I can formally verify my code?" The opposite question comes up too: "Why go through formal verification if an audit already reviewed the code?"

The short answer is that a security audit and formal verification are different endeavors. They answer different questions, they produce different deliverables, they take different amounts of time and money, and they are not mutually exclusive. In practice, the strongest guarantees come from combining them.

This post explains the difference, how formal verification of Rust code works in practice, and how to decide what your project needs. For a deeper introduction to formal methods themselves, see our [primer on formal verification](/blog/what-is-formal-verification/).

## What a security audit gives you

A security audit puts expert eyes on your code. Auditors read the specification and the implementation, reason about how the system can fail, and look for the bugs that matter: logic errors, missing checks, misused cryptographic primitives, unsafe assumptions about inputs, and the gaps between what the specification requires and what the code enforces.

The deliverable is a report: a list of findings, each with a severity, a reproduction where possible, and a recommendation. A good audit is broad. In a few weeks, experienced reviewers can cover a large code base, its dependencies and its design, and they catch classes of issues that no single tool would think to look for.

What an audit does not give you is a guarantee. It is a strong, expert-driven search for bugs, but it samples the space of behaviors: an issue nobody thought of can still ship. See our [cryptography security audits](/services/audits/) for how we approach them.

## What formal verification gives you

Formal verification produces a machine-checked proof that your code meets a precise specification, for every possible input, not only the inputs someone thought to test. The deliverable is not a report but a set of theorems, checked by a proof assistant such as Lean, together with the specification they prove.

That guarantee is much stronger, and also much narrower. A proof covers exactly the properties written in the specification, for exactly the code that was modeled, under exactly the assumptions that were stated. Anything outside that scope is not covered. Our primer explains this in detail in [formal verification vs testing](/blog/what-is-formal-verification/#formal-verification-vs-testing).

## Formal verification vs security audit: the key differences

| | Security audit | Formal verification |
| --- | --- | --- |
| **Question answered** | Can experts find bugs in this code? | Does this code meet this specification, for every input? |
| **Deliverable** | A report of findings and recommendations | Machine-checked proofs, and the specification they prove |
| **Coverage** | Broad: the whole system, its design and dependencies | Deep but narrow: the properties and code in scope |
| **Strength of the result** | Expert judgment, which samples the space of behaviors | A guarantee, under stated assumptions |
| **Prerequisites** | Access to the code and a specification, even an informal one | A precise specification, and tooling for the language |
| **Timeline and cost** | Typically shorter and more predictable | Typically longer, and depends heavily on the code and tooling |

Neither column is "better". They are different tools, and the right choice depends on what you need to achieve, by when, and with what level of assurance.

## When an audit is the better fit

An audit is often the right first step, and sometimes the only reasonable one:

- **The tooling is not there yet.** Formally verifying real code requires a way to bring that code into a proof assistant. For some languages, libraries or language features, that tooling does not exist or is not mature. Modeling the code by hand and comparing it to a hand-written specification is possible, but it can be slow, error-prone and hard to keep in sync with the code.
- **The specification is not settled.** Formal verification needs a precise statement of what the code must do. If the design is still moving, an audit can review it as it is, and help pin down the specification.
- **The timeline is tight.** An audit fits into weeks. Verifying a non-trivial component usually takes longer.
- **You want breadth.** If the main risk is spread across a large system, integration points and dependencies, broad expert review will find more than a deep proof of one component.

## When formal verification is worth it

Formal verification earns its cost when a failure would be catastrophic and cannot be patched after the fact:

- **Consensus-critical and value-bearing code,** where a single bug can mint funds or break a chain.
- **Cryptographic libraries and protocols,** where a missing check can silently break security without any visible failure.
- **Code with edge cases nobody can enumerate by hand,** such as arithmetic over large fields, parsers and serializers, or state machines.
- **Code that will run for a long time and change rarely,** where the cost of a proof is paid once and the guarantee lasts.

Some teams choose to have a cryptographic library formally verified rather than audited. Many choose both.

## How to formally verify Rust code

Most production code that needs this level of assurance is not written in a language a proof assistant can check directly. It is often written in Rust. Formal verification of Rust code usually follows four steps:

1. **Model the Rust code in Lean.** The Rust source is translated into Lean definitions that capture what it computes. Tools such as [Charon and Aeneas](/blog/what-is-formal-verification/#connecting-proofs-to-real-code) do the translation, and [Keal](/services/formal-verification/keal/), our open-source tool, structures the whole project around them: it pins the source and the toolchain, records every run, and names what did not translate.
2. **Write the specification.** A precise, mathematical statement of what the code must do: for a cryptographic primitive, for example, that it matches the definition in the paper or the standard.
3. **Prove that the model meets the specification.** The proof shows that the Lean model of your Rust code and your specification agree, for every input.
4. **Let the kernel check it.** Lean's kernel checks every step of the proof. If the proof builds, the theorem holds, under the stated assumptions.

Each step involves choices that matter. That is where audits come back in.

## Auditing formal verification work

A machine-checked proof is only as meaningful as what it proves and what it assumes. That is why an audit can also target the formal verification work itself, at several layers:

- **The model.** Does the Lean model faithfully capture what the Rust code does? Hand-written parts, patches to make code translate, and modeled dependencies all deserve review. Our primer covers this as [the gap between the model and the code](/blog/what-is-formal-verification/#4-the-gap-between-the-model-and-the-code).
- **The specification.** Is it the right theorem? A correct proof of the wrong statement guarantees nothing useful. See [proving the wrong theorem](/blog/what-is-formal-verification/#3-proving-the-wrong-theorem).
- **The axioms.** Is the axiomatic system sound? If the assumptions allow deriving `False`, every theorem becomes provable and the whole effort collapses. See [an unsound axiom proves everything](/blog/what-is-formal-verification/#1-an-unsound-axiom-proves-everything).
- **The trusted computing base.** What is trusted rather than proved: the translation tools, the compiler, the proof checker, the platform? Is that acceptable for the guarantee you need?

An independent review of a formal verification project is a form of audit in its own right, and a valuable one. Our post on [formal verification pitfalls](/blog/formal-verification-pitfalls/) covers what such a review looks for, with real cases.

## The strongest guarantees combine both

In practice, we rarely see a project where one approach alone gives the highest assurance. A typical combination looks like this:

- **Formally verify the critical core,** such as the cryptographic primitives, the verifier, or the balance logic, where an error would be catastrophic.
- **Audit the rest of the system,** including the integration, the dependencies and the parts that are hard to model today.
- **Review the formal verification work** itself: the model, the specification, the axioms and the trusted computing base.
- **Keep testing,** including differential tests that run the Lean model and the Rust code on the same inputs, to check the parts you trust.

## How to decide

A few questions help frame the choice:

- What would a failure cost, and could it be fixed after deployment?
- Is there a precise specification, or could one be written?
- Does tooling exist to bring this code into a proof assistant?
- What is the timeline, and what deliverable do you need: a report from experts, or a machine-checked proof?
- Which parts of the system carry the most risk?

The answers usually point to a mix: a proof where the guarantee matters most, and expert review everywhere else.

:::cta /contact-us/ Get in touch
**Not sure what your code needs?** We do both [formal verification of Rust and cryptographic code](/services/formal-verification/) and [cryptography security audits](/services/audits/). Tell us about your project, and we will help you scope the right mix.
:::
