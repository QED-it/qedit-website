---
title: "Keal: formal verification of Rust in Lean 4"
context: "Open-source tool"
types: ["Formal Verification", "Open Source"]
summary: "Our open-source tool for facilitating the formal verification of Rust in Lean 4. Keal extracts Rust to Lean with Charon and Aeneas, and keeps the source, the Lean model, the extraction gaps and the proofs in one auditable project. Optional agent skills help close the extraction gaps faster."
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
<figcaption>Extract, find the gaps, patch, review, then re-extract. Keal's agent skills are optional, and every patch is committed and reviewed, whoever wrote it.</figcaption>
</figure>

**Every run is recorded.** Each extraction keeps, in `extractions/`, every Charon and Aeneas call with its exact command line, flags and exit code, the full logs and the intermediate files. Anyone can audit how the Lean model was produced, and re-run any step by hand.

We built Keal to support our own [formal verification](/services/formal-verification/) work on Rust cryptography, and we have open-sourced it under the Apache 2.0 license.

The name is **keel + Lean**, pronounced like "keel". A keel is the spine of a ship: it runs the length of the hull and holds the frames together. Keal does the same for a Rust verification project.

## How formal verification of Rust in Lean 4 works

Keal orchestrates two existing tools, [Charon](https://github.com/AeneasVerif/charon) and [Aeneas](https://github.com/AeneasVerif/aeneas), which translate Rust to Lean (our primer explains [how proofs connect to real code](/blog/what-is-formal-verification/#connecting-proofs-to-real-code)):

1. **Charon** lowers the Rust source to LLBC, an intermediate language where borrows are made explicit.
2. **Aeneas** turns LLBC into pure, functional Lean definitions: the Lean model of your Rust code.
3. **You write** the specifications and proofs in Lean, plus handwritten fills for anything that did not translate.
4. **Lean checks** every proof with `lake build`. A theorem that builds is a machine-checked statement about the Rust code.

Charon and Aeneas do the translation. Keal is everything around it that a real verification project needs. For how this differs from Google's verifier, read [Anneal vs Keal](/blog/anneal-vs-keal-rust-formal-verification/).

## What Keal adds to Charon and Aeneas

Charon and Aeneas translate a subset of Rust. That subset grows as the community contributes to both tools, but Rust is a broad language, and real crates use much more of it than any translator covers today. On a large crate, some code will not extract as written. Keal bakes in a methodology that turns this from a dead end into a routine, auditable process: more of the crate gets through extraction, every step can be reviewed, and the proof work starts from a ready-made structure.

<figure>
<picture>
<source media="(max-width: 639px)" srcset="/images/keal/keal-inside-mobile.svg">
<img src="/images/keal/keal-inside.svg" width="960" height="1038" loading="lazy" alt="Inside Keal, a four-step cycle. 1 Extract: Charon and Aeneas translate the pinned Rust into a Lean model, generated. 2 Find the gaps: every function that did not translate, listed by name in the gap report, generated and committed. 3 Patch: rewrite the Rust, or patch the Lean as a fallback, committed. 4 Review: each patch says why it is safe and ships its tests, is reviewed in a pull request and re-checked by CI. Then re-extract. Step 3 is assisted by Keal's optional agent skills in .agent/skills/: extract-pre rewrites the Rust, preferred, and extract-post replays the call in Lean, as a fallback. Guardrails built into the skills: same behavior on all inputs, no new axioms, tests and a mutation check, and what was tried recorded in the patch. Or patch by hand, under the same rules.">
</picture>
<figcaption>Extract, find the gaps, patch, review, then re-extract. The agent skills are optional, and every patch is committed and reviewed, whoever wrote it.</figcaption>
</figure>

### Extracting more Rust to Lean with patches

When code falls outside the supported subset, it often only needs to be written slightly differently, for example an iterator closure rewritten as a `for` loop. Keal gives these rewrites a place and a process:

- **Patches** rewrite the Rust before Charon runs.
- **Each patch is minimal and named.** It is the smallest change that makes the code extract, and it names the gap it closes.
- **Each rewrite is tested.** A Rust rewrite comes with tests that cover every branch of the rewritten code, and a mutation check: break the rewrite on purpose and confirm the tests catch it. Changing the *form* of the code must not change what it does.
- **Patches are reviewed like code.** They are committed to the project and go through pull requests and CI. Every run resets the source to its pinned commit and re-applies them in order. If the upstream code moves and a patch no longer applies, the run fails instead of drifting.

What still does not translate is not lost: each remaining gap shows up as a named hole in a committed inventory, the gap report, and is closed on the record by a patch, a handwritten fill or a trusted axiom.

### Agent-assisted extraction with Keal's agent skills

Closing extraction gaps is the slowest part of starting a Rust verification project. Each gap means reading a Charon or Aeneas error, finding a rewrite that extracts, and showing a reviewer that it does not change what the code does. Keal ships two agent skills that guide a coding agent through exactly this, one gap at a time:

- **`extract-pre` rewrites the Rust**, the preferred side. It first tries to cut the problem away in the target configuration, then tries at most three distinct rewrite strategies, and only keeps a rewrite that performs the same operations on all inputs.
- **`extract-post` replays the call in Lean**, the fallback. When a Rust rewrite would change too much, it writes in the extracted Lean the Rust call that Aeneas failed to emit, with its literals, operations and error paths matching.

The skills hold the agent to the same rules as a person:

- **No change in behavior.** A rewrite that drops or adds a guard, changes the output, changes a public signature or swallows an error is refused.
- **No new trust.** No new axiom in the generated Lean, and no handwritten model instead of the Rust without your approval.
- **Evidence in the patch.** A Rust patch ships its tests and its mutation check. Each patch opens with a heading that names the gap, the error, what was tried and why the result is equivalent, so a reviewer reads the patch, not the chat.
- **A clear definition of done.** The function has a Lean body that typechecks, and the gap report is no worse than before.

The skills are optional. They live in the project, and you invoke them explicitly. You can close every gap by hand under the same rules. Because Keal pins every input, records every run, versions every patch and re-checks it all in CI, an agent's work is reviewed exactly like a person's. That is what makes the speed-up safe: the agent accelerates the patching, and the record and the checks keep it honest. The result is a Lean 4 model of your Rust codebase, reached much faster.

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
