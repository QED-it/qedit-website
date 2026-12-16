---
title: "Keal: formal verification of Rust in Lean 4"
context: "Open-source tool"
types: ["Formal Verification", "Open Source"]
summary: "Our open-source tool for facilitating the formal verification of Rust in Lean 4. Keal extracts Rust to Lean with Charon and Aeneas, and keeps the source, the Lean model, the extraction gaps and the proofs in one auditable project."
metaTitle: "Keal: Open-Source Formal Verification Tool for Rust in Lean 4"
metaDescription: "Keal is QEDIT's open-source formal verification tool for Rust. It extracts Rust to Lean 4 with Charon and Aeneas, pins the toolchain, records every run, and names what did not translate."
date: "2026-12-12"
report: "https://github.com/QED-it/keal"
reportLabel: "View Keal on GitHub"
ogImage: "/images/og/keal.png"
ogImageAlt: "Keal: formal verification of Rust in Lean 4, by QEDIT"
heroImage: "/images/og/keal.png"
heroImageAlt: "Keal: formal verification of Rust in Lean 4, by QEDIT"
order: 1
---

:::info
**Keal 0.1.0 is an experimental first release.** Commands, file layouts and the pinned toolchain may change between versions. We are releasing it early so the Rust and formal verification communities can try it and tell us what they'd like to add.
:::

## What is Keal? A formal verification tool for Rust

Keal is an open-source formal verification tool for Rust. It builds a Lean 4 verification project around an existing Rust codebase: it translates the Rust into Lean, ties that translation to a pinned commit of the source, and gives the specifications and proofs a fixed place to live. The end result is kernel-checked theorems about the Rust source itself, not about a handwritten model of it.

<figure>
<picture>
<source media="(max-width: 639px)" srcset="/images/keal/keal-workflow-mobile.svg">
<img src="/images/keal/keal-workflow.svg" width="1120" height="530" alt="Your Rust crate, pinned at a commit, goes into Keal. Keal pins the toolchain, applies your patches, runs Charon then Aeneas, records the run and reports the extraction gaps. It generates a Lean model of the Rust, and sets up the place for the spec and proofs you write. Lean's kernel checks that the model meets the spec.">
</picture>
<figcaption>Keal turns a pinned Rust crate into a Lean model, and sets up the place for the spec and proofs you write. Lean checks that the model meets the spec.</figcaption>
</figure>

We built Keal to support our own [formal verification](/services/formal-verification/) work on Rust cryptography, and we have open-sourced it under the Apache 2.0 license.

The name is **keel + Lean**, pronounced like "keel". A keel is the spine of a ship: it runs the length of the hull and holds the frames together. Keal does the same for a Rust verification project.

## How formal verification of Rust in Lean 4 works

Keal orchestrates two existing tools, [Charon](https://github.com/AeneasVerif/charon) and [Aeneas](https://github.com/AeneasVerif/aeneas), which translate Rust to Lean (our primer explains [how proofs connect to real code](/blog/what-is-formal-verification/#connecting-proofs-to-real-code)):

1. **Charon** lowers the Rust source to LLBC, an intermediate language where borrows are made explicit.
2. **Aeneas** turns LLBC into pure, functional Lean definitions: the Lean model of your Rust code.
3. **You write** the specifications and proofs in Lean, plus handwritten fills for anything that did not translate.
4. **Lean checks** every proof with `lake build`. A theorem that builds is a machine-checked statement about the Rust code.

Charon and Aeneas do the translation. Keal is everything around it that a real verification project needs.

## What Keal adds to Charon and Aeneas

Charon and Aeneas translate a subset of Rust. That subset grows as the community contributes to both tools, but Rust is a broad language, and real crates use much more of it than any translator covers today. On a large crate, some code will not extract as written. Keal bakes in a methodology that turns this from a dead end into a routine, auditable process: more of the crate gets through extraction, every step can be reviewed, and the proof work starts from a ready-made structure.

### Extracting more Rust to Lean with patches

When code falls outside the supported subset, it often only needs to be written slightly differently, for example an iterator closure rewritten as a `for` loop. Keal gives these rewrites a place and a process:

- **Patches** rewrite the Rust before Charon runs.
- **Each patch is minimal and named.** It is the smallest change that makes the code extract, and it names the gap it closes.
- **Each rewrite is checked against the original.** A rewrite comes with tests that run it against the original code, so changing the *form* of the code does not change what it does.
- **Patches are reviewed like code.** They are committed to the project and go through pull requests and CI. Every run resets the source to its pinned commit and re-applies them in order. If the upstream code moves and a patch no longer applies, the run fails instead of drifting.

What still does not translate is not lost: each remaining gap shows up as a named hole in a committed inventory, the gap report, and is closed on the record by a patch, a handwritten fill or a trusted axiom.

### Auditable Rust-to-Lean extraction

- **It pins.** The source under verification, Charon, Aeneas, Lean and Mathlib are pinned by commit. Re-running on a new commit of the source re-derives the model instead of letting it [drift from the code](/blog/formal-verification-pitfalls/#7-proofs-that-drift-from-the-code). What no file can pin, such as the platform, is recorded with each run.
- **It records every run.** Each extraction keeps every Charon and Aeneas call with its exact command line and exit code, the full logs and the intermediate files. Anyone can review how the Lean was produced and re-run any step by hand. A project can publish these records alongside its proofs, for others to check.

### A project structure for Lean specs and proofs

- **It generates the model and lays out the project.** Keal generates the Lean model from your Rust code and organizes the repo around it: pins, targets, patches, the generated model, handwritten fills, specifications, proofs and differential tests each have their place, and CI checks them on every pull request. You know where to write what.
- **It tests what you trust.** Differential tests run the Lean and the Rust on the same inputs and compare the outputs, so trusted definitions are checked against the code they stand for.

From there, the work that matters is yours to write: the specification of what the crate must do, and the proof that the model meets it.

## Getting started: verify a Rust crate with Keal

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

The repo includes a small tutorial to get you started with Keal. See the [Keal repo on GitHub](https://github.com/QED-it/keal) for more details. Contributions are very welcome. Open an issue or a pull request on GitHub, or get in touch if you would like to contribute.

:::cta /contact-us/ Get in touch
**Need a Rust codebase formally verified?** Keal is how we structure the work, and our team writes the specifications and proofs. See our [formal verification services](/services/formal-verification/), or tell us about your project.
:::
