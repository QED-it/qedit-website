---
title: "Keal: formal verification of Rust in Lean 4"
context: "Open-source tool"
types: ["Formal Verification", "Open Source"]
summary: "Our open-source tool for formally verifying Rust in Lean 4. Keal extracts Rust to Lean with Charon and Aeneas, and keeps the source, the Lean model, the gaps and the proofs in one auditable project."
metaTitle: "Keal - Rust Formal Verification in Lean 4 (Open Source)"
metaDescription: "Keal is QEDIT's open-source formal verification tool for Rust. It extracts Rust to Lean 4 with Charon and Aeneas, pins the toolchain, records every run, and names what did not translate."
date: "2026-12-12"
report: "https://github.com/QED-it/keal"
reportLabel: "View Keal on GitHub"
order: 1
---

:::info
**Keal 0.1.0 is an experimental first release.** Commands, file layouts and the pinned toolchain may change between versions. We are releasing it early so the Rust and formal verification communities can try it, break it and tell us what is missing.
:::

## What is Keal?

Keal is a formal verification tool for Rust. It builds a Lean 4 verification project around an existing Rust codebase: it translates the Rust into Lean, ties that translation to a pinned commit of the source, and gives the specifications and proofs a fixed place to live. The end result is kernel-checked theorems about the Rust source itself, not about a hand-written model of it.

We built Keal to support our own [formal verification](/services/formal-verification/) work on Rust cryptography, and we have open-sourced it under the Apache 2.0 licence.

The name is **keel + Lean**, pronounced like "keel". A keel is the spine of a ship: it runs the length of the hull and holds the frames together. Keal does the same for a Rust verification project.

## How Rust formal verification in Lean works

Keal orchestrates two existing tools, [Charon](https://github.com/AeneasVerif/charon) and [Aeneas](https://github.com/AeneasVerif/aeneas), which translate Rust to Lean:

1. **Charon** lowers the Rust source to LLBC, an intermediate language where borrows are made explicit.
2. **Aeneas** turns LLBC into pure, functional Lean definitions: the Lean model of your Rust code.
3. **You write** the specifications and proofs in Lean, plus hand-written fills for anything that did not translate.
4. **Lean checks** every proof with `lake build`. A theorem that builds is a machine-checked statement about the Rust code.

Charon and Aeneas do the translation. Keal is everything around it that a real verification project needs.

## What Keal adds

- **It pins.** The source under verification, Charon, Aeneas, Lean and Mathlib are pinned by commit. Re-running on a new commit of the source re-derives the model instead of letting it drift from the code. What no file can pin, such as the platform, is recorded with each run.
- **It names the gaps.** Not every Rust feature falls in the subset Aeneas supports. Keal does not lose what falls outside it: each gap shows up as a named hole in a committed inventory, the gap report, and is closed on the record by a patch, a hand-written fill or a trusted axiom.
- **It records every run.** Each extraction keeps every Charon and Aeneas call with its exact command line and exit code, the full logs and the intermediate files. Anyone can review how the Lean was produced and re-run any step by hand.
- **It structures the project.** Pins, targets, patches, the generated model, hand-written fills, specifications, proofs and differential tests each have their place, and CI checks them on every pull request.
- **It tests what you trust.** Differential tests run the Lean and the Rust on the same inputs and compare the outputs, so trusted definitions are checked against the code they stand for.

## Getting started

Keal is a Python package with a single command, `keal`. It needs Python 3.11 or later:

```sh
pipx install git+https://github.com/QED-it/keal.git@v0.1.0
```

To start verifying a Rust repo, bootstrap a verification project in an empty directory:

```sh
mkdir my-verification && cd my-verification
keal bootstrap https://github.com/OWNER/REPO
keal setup lean
```

`keal bootstrap` pins the source, builds Charon and Aeneas, picks a target that extracts cleanly, extracts it to Lean and commits the project. From there, `keal extract` re-translates after a change and `keal check` runs the checks CI runs.

The repo includes a tutorial: a small, complete project that takes two types from Solana's zk-sdk, `PedersenCommitment` and `PedersenOpening`, extracts them to Lean, proves that the translation matches a small trusted interface for the Ristretto curve, and checks that interface against the Rust curve library with a differential test.

## Status

Keal is at version 0.1.0. We use it in our own work, and it will change: expect commands, file layouts and toolchain pins to move between versions. Issues and pull requests are welcome on [GitHub](https://github.com/QED-it/keal).

:::cta /contact-us/ Get in touch
**Need a Rust codebase formally verified?** Keal is how we structure the work, and our team writes the specifications and proofs. See our [formal verification services](/services/formal-verification/), or tell us about your project.
:::
