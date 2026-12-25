---
title: "Google Anneal vs Keal: Rust formal verification in Lean 4"
description: "Google's Anneal and our own Keal both bring Rust formal verification to Lean 4, by different routes. How each works, what it supports today, and when to use it."
date: "2026-12-20"
authors: ["Antoine Rondelet"]
topics: ["Formal verification", "Rust", "Lean"]
---

Google's [Anneal](https://github.com/google/anneal) and [Keal](/services/formal-verification/keal/), the tool we open-sourced, both ease the formal verification of Rust codebases with Lean 4.

Both tools take Rust as input and target the same proof assistant. So the obvious question is how they compare, and the short answer is that they solve different problems:

- **Anneal** reasons about what the compiled program does, step by step, memory included. Its main target is `unsafe` Rust.
- **Keal** extracts Rust into ordinary Lean functions, using Charon and Aeneas, and gives the whole verification project a structure and a methodology to follow. Its main target is the functional correctness of safe Rust, such as cryptographic code.

This post explains both approaches, what each tool supports today, and how to choose which to use for your formal verification project. This guide is based on Keal 0.1.0 and Anneal 0.2.0-alpha.18, and we will update it as both tools evolve.

## Anneal vs Keal at a glance

| | Anneal | Keal |
| :--- | :--- | :--- |
| **What it is** | A verifier for Rust, with its own model of Rust in Lean | A tool that extracts Rust to Lean and structures the verification project |
| **How Rust reaches Lean** | Captures the compiler's MIR as data, and runs it in a Lean model of MIR | Charon and Aeneas turn the Rust into pure Lean functions |
| **What you prove** | Running the code has no undefined behavior, and meets your spec | The extracted function returns what your spec says, without panicking |
| **`unsafe` Rust** | The main goal. Raw pointers have experimental support | Not extracted: modeled by hand, and recorded as a Rust-to-Lean extraction gap |
| **Unsupported code** | Refused, with the reason | Listed by name in a gap report, then patched, filled or trusted |
| **Specs and proofs** | Lean files | Lean files, with Mathlib available |
| **Platforms** | x86-64 Linux | Linux and macOS |
| **Status** | Alpha | Experimental first release |
| **License** | BSD-2-Clause, Apache 2.0 or MIT | Apache 2.0 |

## Two ways to verify Rust in Lean

Lean, an interactive theorem prover, knows nothing about the Rust program you want to verify. Before you can prove anything, your Rust code has to be represented in Lean, and how you do that decides what your theorems mean. Our primer calls this [connecting proofs to real code](/blog/what-is-formal-verification/#connecting-proofs-to-real-code).

<figure>
<picture>
<source media="(max-width: 639px)" srcset="/images/blog/anneal-vs-keal-mobile.svg">
<img src="/images/blog/anneal-vs-keal.svg" width="1124" height="418" alt="Two routes from Rust to a Lean theorem. Keal, extraction: your Rust goes through Charon and Aeneas and becomes pure Lean functions, and the theorem says the function returns what the spec says. Anneal, semantics: your Rust becomes rustc MIR, captured as data in Lean and run by a Lean model of MIR, and the theorem says running it has no undefined behavior and meets the spec.">
</picture>
<figcaption>Keal turns Rust into Lean functions. Anneal models how Rust runs. Either way, Lean's kernel checks the proof.</figcaption>
</figure>

### How Keal works: extract Rust to Lean functions

Keal stands on the shoulders of giants. It orchestrates two existing open-source tools designed and maintained by a community of formal methods researchers. [Charon](https://github.com/AeneasVerif/charon) lowers Rust to an intermediate language where borrows are explicit. [Aeneas](https://github.com/AeneasVerif/aeneas) turns that into pure Lean functions.

The key idea comes from Aeneas: in safe Rust, the borrow checker already rules out the hard aliasing problems, so you can do without pointers and memory altogether. A Rust function becomes a Lean function, and you reason about it as mathematics. Arithmetic that overflows, a failed assertion or an out-of-bounds index all become explicit failures that your proof has to rule out.

Aeneas runs on Charon's output, and together they cannot extract arbitrary Rust to Lean. They only cover a growing subset of safe Rust, which makes large verification projects tedious. Keal adds what a real project needs around that pipeline. It pins the source and the toolchain to specific commits, records every run of all the tools involved in the extraction (making the pipeline trace logs fully auditable), ships with agent skills that help you write patches for the parts of Rust that don't extract well, applies the patches, and reports what may still be missing from the Lean models derived from the Rust code to verify.

### How Anneal works: model what the compiler sees

Anneal takes the Rust compiler's own intermediate representation, MIR, and records it in Lean as data. It then defines, in Lean, what running MIR means: how each instruction changes the state, how memory is read and written, and what counts as undefined behavior. Your theorem is about running that program.

This is harder to work with, but it can express things that a Rust-to-Lean extraction cannot. "This pointer is aligned, live and points to initialized memory" is a statement about memory, so you need a model of memory to say it.

In Anneal's [README](https://github.com/google/anneal#readme) and [threat model](https://github.com/google/anneal/blob/main/THREAT_MODEL.md), Google sets out which components are trusted and why, and its MIR semantics are tested against `rustc` and [Miri](https://github.com/rust-lang/miri). For the basic scalar subset, they are also proved to soundly abstract a reference model of MIR, a pinned version of lean-miri.

## Does Anneal use Aeneas?

Not anymore. According to its [acknowledgments](https://github.com/google/anneal/blob/main/ACKNOWLEDGMENTS.md), early versions of Anneal used Charon and Aeneas, and the current design replaced them with its own MIR capture and semantics.

The acknowledgments do not say why, but we can see a reason. Aeneas assumes the code it extracts is free of undefined behavior, which is reasonable for safe Rust. Anneal's goal is to prove exactly that for `unsafe` code, so it cannot start by assuming it. Anneal's [design notes](https://github.com/google/anneal/blob/main/docs/trust/mir-correspondence-design.md) make the same argument for not using Aeneas as their reference model.

That being said, the two may still work together. Anneal's documentation describes a [planned bridge to Aeneas](https://github.com/google/anneal/blob/main/docs/extending/aeneas-interop-bridge.md): verify the safe code through Aeneas, verify the `unsafe` functions it calls with Anneal, and join the two proofs in Lean. It is a design, not a shipped feature, but we think it is the right direction. In a Keal project, an `unsafe` function is a gap that you fill by hand and then trust. A bridge like this could turn that trust into a proof.

## What each tool supports today

### Anneal 0.2.0-alpha

Anneal's [alpha guide](https://github.com/google/anneal/blob/main/docs/alpha.md) is precise about its scope:

- **The default profile is small.** It covers scalar code: integers, booleans, characters and simple enums, with no references or pointers.
- **More is available as an experiment.** A second profile adds references, raw pointers, slices, structs, `Vec` and `Box`. It does not model pointer aliasing rules yet, so functions that mix references and raw pointers are refused.
- **The crate must have no required dependencies,** whether you verify the whole crate or selected functions. The only exception is a low-level capture path that takes pinned, prebuilt dependencies.
- **Overflow checks are off by default.** Anneal models a default release build, where `+` wraps. Pass `--overflow-checks` to model a build that panics instead.
- **The trusted base has not been independently audited yet,** and Google says not to rely on the alpha as a production guarantee.

### Keal 0.1.0

Keal inherits its coverage from Aeneas, which handles [a subset of safe Rust](https://github.com/AeneasVerif/aeneas#targeted-subset-and-current-limitations):

- **`unsafe` and concurrent code are out of scope for extraction,** and some patterns in safe code are too, such as `return` inside nested loops.
- **Code outside the subset does not block the project.** It appears by name in a committed gap report. You can rewrite it with a small, tested patch, fill it with a Lean definition, or keep it as a trusted axiom.
- **Dependencies are opaque by default,** so you can verify part of a large crate without extracting everything it uses.
- **Commands and file layouts may still change,** as this is a first release.

The extraction approach itself has been used at scale. A [2026 paper](https://arxiv.org/abs/2609.15648) by researchers from Microsoft, Google, Inria and CMU describes verifying Rust cryptography in Microsoft's SymCrypt, including SHA-3 and ML-KEM, with Aeneas and Lean. We use the same approach in our [formal verification of Solana's zk-sdk](/services/formal-verification/solana-zk-sdk/), the cryptography behind Token-2022 confidential transfers.

## Trying both on the same code

We installed the published `cargo-anneal` 0.2.0-alpha.18 on x86-64 Linux and tried three things.

**1. Anneal's own examples.** Its [starter example](https://github.com/google/anneal/tree/main/trusted/cargo-anneal/assets/scalar) proves that a function returns zero. It verified, and when we changed the Rust to return one, the same proof was rejected, as it should be.

The more interesting example is the [starter for its experimental profile](https://github.com/google/anneal/tree/main/trusted/cargo-anneal/assets/profile_v2), which `cargo anneal init --profile v2` creates, for this function:

```rust
pub unsafe fn load_u32(p: *const u32) -> u32 {
    unsafe { *p }
}
```

Anneal verified it, under the condition that `p` is live, in bounds, aligned and points to initialized memory. Its receipt says what was checked, and what was not:

```text
[SCOPED] VERIFIED (SELECTED UNIT ONLY -- 1/1 required crate bodies; ...)
  ! CAVEAT   : experimental Profile v2 MIR semantics: caller memory,
               single-level references and raw pointers, ...
  Selected   : 1 callable body verified
               - load_u32
  Axioms     : [propext] (4636 replayed kernel declarations, 0 sorry)
```

This is out of reach for Keal. Aeneas does not support raw pointers, so there would be no Lean function to prove anything about.

**2. Keal's tutorial function, as written.** [Keal's tutorial](https://github.com/QED-it/keal/tree/main/examples/ml-kem-compress) verifies `compress` and `decompress` from the ML-KEM implementation in the orion crate, against the FIPS 203 standard. We copied `compress` into a standalone crate and gave it to Anneal, which refused it:

```text
[FAIL] VERIFICATION FAILED (unsupported in phase `capture`, exit 1)
  Unsupported: 1 required item(s) outside supported MIR profile:
               - `FieldElement::compress`: bb1 terminator: unsupported
                 core/alloc call `core::ops::range::RangeInclusive::<Idx>::contains`
```

The cause is an ordinary line of Rust: `debug_assert!((1..=11).contains(&d))`.

Keal runs into **exactly the same call**. It treats the standard library as opaque, so the body of `contains` is not extracted either. The difference is in what happens next. Keal lists it in the gap report, and fills it with a Lean definition that anyone can review. The tutorial's [gap report](https://github.com/QED-it/keal/blob/main/examples/ml-kem-compress/docs/gap-report.md) shows one gap, filled, and no axioms left.

**3. The same function, simplified.** We removed the two debug assertions and replaced `u64::from(div)` with a cast. Anneal then captured the function under its experimental profile. We stopped there and did not write that proof.

### What the specs and proofs look like

The two approaches also feel different to work with. In Keal's tutorial, the specification is the formula from the standard, written over the rationals with Mathlib:

```lean
def compress (d x : ℕ) : ℕ := (round ((2 ^ d / q : ℚ) * x) % 2 ^ d).toNat
```

The theorem says that the Rust function returns that value, for every valid input:

```lean
theorem compress_spec (x : FieldElement) (d : U8) (hx : x.val < Fips203.q) (hd1 : 1 ≤ d.val)
    (hd : d.val ≤ 11) :
    FieldElement.compress x d ⦃ r => r.val = Fips203.compress d.val x.val ⦄
```

Its proof is about ten lines, on top of Mathlib and Aeneas's tactics. The [proof file](https://github.com/google/anneal/blob/main/trusted/cargo-anneal/assets/profile_v2/Proof.lean) for Anneal's one-line `load_u32` is over 200 lines, because it works through memory and execution states explicitly.

That is not a like-for-like comparison: the two proofs establish different things, and Anneal's proof tooling is young. But it shows the trade-off. **Modeling memory gives you more to say, and more to prove.**

## What you have to trust

Every verification effort rests on a trusted computing base, and [leaving it vague](/blog/formal-verification-pitfalls/#3-a-vague-trusted-computing-base) is one of the classic formal verification pitfalls. Here is where the trust sits in each tool:

| | Anneal | Keal |
| :--- | :--- | :--- |
| **From Rust to Lean** | Its MIR capture, and its Lean model of MIR | Charon and Aeneas, and Aeneas's Lean library |
| **Hand-written parts** | Assumptions, such as for FFI and inline assembly | Fills and axioms, listed in the gap report |
| **Your specification** | Yes | Yes |
| **Lean's kernel and the Rust compiler** | Yes | Yes |
| **What you get to review** | A receipt for each verification | The gap report, and a record of every extraction run and the patches, if any |

Anneal goes further on one point that will matter more and more: untrusted proofs. If an AI agent writes your proofs, you need to be sure it cannot cheat. Anneal runs Lean in a sandbox and audits the result for tricks that get around the kernel. Keal's checks are lighter: CI re-runs the extraction, rebuilds the proofs and bans `native_decide`, and you list the axioms behind a theorem with `#print axioms`.

In both cases, no tool can tell you whether the specification is [the right theorem](/blog/formal-verification-pitfalls/#4-proving-the-wrong-theorem). That still takes a human reviewer.

## Which one should you use?

**Look at Anneal if:**

- your risk is in `unsafe` code, such as raw pointers or byte-level memory access
- you want to prove the absence of undefined behavior, not assume it
- the functions you care about are small and self-contained

**Look at Keal if:**

- your code is mostly safe Rust, and the question is whether it computes the right thing
- you are verifying cryptography, parsers or financial logic against a standard or a paper
- you need Mathlib for the mathematics in your specification
- you are starting a project that has to follow a changing codebase

**Use both** if you have a safe core that calls a few `unsafe` functions. Until the planned bridge ships, you connect the two results by hand. The bridge aims to do that inside Lean.

Neither is the only option. [Verus](https://github.com/verus-lang/verus) and [Creusot](https://github.com/creusot-rs/creusot) let you annotate Rust directly and hand most of the proof work to automated solvers. [Kani](https://github.com/model-checking/kani) checks Rust automatically by model checking. [hax](https://github.com/pereq-dev/hax) is another way to bring Rust into Lean, and its Lean backend also uses Charon and Aeneas. Our primer has [a short tour of formal verification tools](/blog/what-is-formal-verification/#a-short-tour-of-formal-verification-tools).

## Frequently asked questions

### What is Google Anneal?

Anneal is an open-source formal verifier for Rust, published by Google. You write a specification and a proof in Lean 4, and Anneal checks them against your Rust program as the compiler sees it. It focuses on `unsafe` Rust and is currently in alpha.

### Is Anneal ready for production?

No, and its authors say so. The alpha covers a limited subset of Rust, and its trusted components have not been independently audited. It is already useful for experiments and for finding bugs.

### Is Keal ready for production?

Keal 0.1.0 is an experimental first release, so expect commands and layouts to change. The proofs themselves are ordinary Lean proofs, checked by Lean's kernel, and the versions of Charon, Aeneas and Lean are pinned by each project.

### Can Keal verify `unsafe` Rust?

Not directly, because Aeneas does not extract it. You can keep an `unsafe` function outside the extracted model, describe its behavior in Lean, and test that description against the real code. It then stays on the list of things you trust.

### What is the difference between Anneal and Aeneas?

Aeneas turns safe Rust into pure Lean functions, with no notion of memory. Anneal keeps the program as compiler MIR and models how it runs, memory included. Keal builds on Aeneas.

## The bigger picture

There are now several open-source ways to formally verify Rust in Lean, with Google among the teams working on it. That is good for everyone who ships critical Rust, and we would rather see these tools connect than compete.

If you want to try the extraction route, start with [Keal's tutorial](https://github.com/QED-it/keal/tree/main/examples/ml-kem-compress). It is a small, complete project that goes from the first extraction to proofs against the ML-KEM standard. Issues and contributions are welcome.

:::cta /contact-us/ Get in touch
**Have critical Rust code to verify?** We [formally verify Rust and cryptographic code](/services/formal-verification/) in Lean, and [audit it](/services/audits/) too. Tell us about your project, and we will help you scope the right approach.
:::
