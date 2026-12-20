---
title: "Rattle and AnTT vs Rust and Lean: Anthropic's formal verification stack"
description: "What Anthropic's Rattle language and AnTT proof assistant are, how they verify software down to x86 bytes, and how they compare with Lean and Rust formal verification tools: Keal, Anneal, SeaLean and Zigolean."
date: "2026-12-19"
authors: ["Antoine Rondelet"]
topics: ["Formal verification", "Rust", "Lean"]
---

Anthropic has published [Rattle](https://github.com/anthropics/rattle), a Rust-like programming language whose programs carry machine-checked proofs, together with **AnTT**, the proof assistant in which those proofs are written. Both are released as a research preview.

This post explains what each one is, how they fit together, and how they compare with the tools already used for software formal verification: Lean, [Keal](/services/formal-verification/keal/) with Charon and Aeneas, Google's [Anneal](/blog/anneal-vs-keal-rust-formal-verification/), and Scidonia's SeaLean and Zigolean. If you are new to the field, our [formal verification primer](/blog/what-is-formal-verification/) covers the basics.

## Rattle and AnTT at a glance

- **Rattle** is a new programming language. It looks and feels like Rust, and its programs come with proofs, checked by AnTT, that the executable the compiler produces behaves as the source program's contracts say, down to the bytes that run on an x86 processor.
- **AnTT** (pronounced "ant") is a new proof assistant, written in Rust. It is where Rattle's contracts and proofs live, and it can also be used on its own for mathematics.
- **A formal model of x86 and Linux** completes the picture. It is the machine that Rattle's proofs end at, and it is written in both Lean and AnTT.

:::info
**Important:** Rattle is experimental. It has not been security audited, and should not be used in production.
:::

## What is Rattle? A Rust-like language built for formal verification

Rattle is a Rust-like, dependently typed systems language. Its syntax, type system, MIR (the compiler's intermediate representation) and standard library follow Rust's. What it adds are contracts: each function can state what it requires from its caller, with `requires`, and what it guarantees in return, with `ensures`.

```rattle
#[total]
pub fn at(&self, index: usize) -> &T
    requires { index < length self.now }
    ensures { specs.IsAt self.now index result.now }
{
    unsafe { &*self.buffer.as_ptr().add(index) }
}
```

This `Vec` accessor has no bounds check, and it uses `unsafe`. That is fine in Rattle, because every caller has to prove that the index is in bounds. The check moves from run time into the proof. `#[total]` asks for more: that the function terminates and does not panic.

### How a Rattle program is formally verified

1. You write the program in Rattle, and its contracts in AnTT.
2. The compiler lowers the program to MIR, which has fully defined formal semantics, and turns each contract into proof obligations over that MIR. The compiler [discharges the routine ones from the borrow checker](https://github.com/anthropics/rattle/blob/main/rattle/README.md), and the rest are proved with AnTT tactics or by hand. The borrow checker and the proof generator are [not trusted](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md#what-is-trusted): AnTT checks what they produce.
3. Verified backends compile the MIR to an x86-64 Linux executable. Each backend has to prove that it preserves the program's meaning, in the style of the verified C compiler CompCert.

For a program with no foreign code, the result is a theorem about the executable, stated against the formal model of x86 and Linux. This is the key difference from most tools in this post, where the proof stops at the source code and the compiler is trusted.

### Verified and fast: Rattle's performance goals

Anthropic's [stated goals](https://github.com/anthropics/rattle/#rattle) go beyond correctness. Rattle aims for debug builds 10 times faster than Rust's, edits that reach a binary in under 100 milliseconds in incremental mode, and a fully verified optimizing backend that is competitive with LLVM at `-O3`. Its demos include a [verified zlib](https://github.com/anthropics/rattle/tree/main/rattle/examples/zlib) that (Anthropic reports) decompresses about 1.5 times as fast as libdeflate, and a verified compiler for a small expression language. (These are Anthropic's preliminary figures.)

### Rattle vs Rust: memory safety proofs with the Rust dialect

Rattle has a [Rust dialect](https://github.com/anthropics/rattle/blob/main/rattle/tests/dialect/README.md), enabled per module: by `#![dialect(Rust)]` in a module, which its submodules inherit, or by giving a file the `.rs` extension. As with a Rust edition, the crate's edition fills in the settings and the module's dialect [overrides some of them](https://github.com/anthropics/rattle/blob/main/rattle/tests/dialect/README.md#settings). You can start from Rust code without contracts and get proofs of memory safety, often without writing any proofs. Memory safety alone does not show that the program terminates, avoids panics or computes the right answer; for that, you add contracts. Rattle is a new language and toolchain, though, not a drop-in verifier for an existing Cargo project. The dialect [refuses some of Rust](https://github.com/anthropics/rattle/blob/main/rattle/tests/dialect/README.md), such as `union`, and some programs behave differently than under `rustc`: method lookup can pick another method, and `HashMap::new()` has a fixed seed. The memory safety proof is about the executable that Rattle builds, not a binary built by `rustc`. Rattle also only targets x86-64 Linux.

## What is AnTT? Anthropic's proof assistant

AnTT is a proof assistant based on Cartesian [cubical type theory](https://en.wikipedia.org/wiki/Cubical_type_theory), a different foundation from Lean's. Its [README](https://github.com/anthropics/rattle/blob/main/antt/README.md) says it is most directly inspired by [Cubical Agda](https://agda.readthedocs.io/en/latest/language/cubical.html) and [cooltt](https://github.com/redprl/cooltt), and its libraries follow Lean and Mathlib. A few design choices stand out:

- **Built for agent-written proofs.** Anthropic designed AnTT for large verification projects written mostly by AI agents, and favors predictable algorithms even when that means more annotations.
- **No mutable goal state.** Unlike Lean, tactics behave like rules of a type checker rather than steps that edit a proof state.
- **Opaque by default.** Definitions do not unfold unless you ask, which keeps type checking parallel and cacheable at scale.
- **A minimal kernel** [rechecks each term](https://github.com/anthropics/rattle/blob/main/antt/README.md) that the elaborator produces, as in many other proof assistants.
- **Classical axioms are opt-in,** per project.

To show that it scales, Anthropic [translated nearly all of Lean's Mathlib](https://github.com/anthropics/rattle/tree/main/antt/mathlib) into AnTT (all but 88 of its 230,940 theorems, not counting its tactics and deprecated names) and reports checking it in about six minutes on 16 cores (a preliminary figure). They also translated and checked an existing Lean proof of the [Generalized Riemann Hypothesis for Dirichlet L-functions](https://github.com/anthropics/rattle/blob/main/antt/mathlib/README.md), which has not yet been peer-reviewed. The translated Mathlib statements are not proved to mean the same as Lean's, and the repository lists the known differences.

## AnTT vs Lean 4

| | **AnTT** | **Lean 4** |
| --- | --- | --- |
| **Foundation** | Cartesian cubical type theory, with univalence | Dependent type theory with inductive types and quotients |
| **Classical logic** | Opt-in per project | Available by default through its standard axioms |
| **Tactics** | No mutable goal state | Tactic framework over a mutable goal state |
| **Mathematics library** | A translation of Mathlib | Mathlib itself, maintained by a large community |
| **Maturity** | Research preview | Widely used in research and industry |
| **Main use** | Contracts and proofs for Rattle | General-purpose proofs, including software verification |

Lean is not out of the picture. Rattle's [x86 and Linux model](https://github.com/anthropics/rattle/tree/main/x86-model) also exists in Lean, where it is executable: it boots Linux and runs real applications. And, as we will see below, the rules of one of AnTT's kernels were checked in Lean, in an unpublished proof.

## What Rattle and AnTT trust: the trusted computing base

Anthropic sets out the trusted base in a [threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md). The main points:

- **The front end is trusted.** Rattle's surface language does not yet have formal semantics, so the step from source code to MIR is not proved. It [silently miscompiles some programs](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL_DETAILS.md#known-bugs-in-the-front-end), which can still verify, because the proof is about the MIR the front end produced.
- **AnTT's kernel and elaborator are trusted.** Both are new, and [no person has read the kernel line by line](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md#what-is-trusted).
- **AnTT itself is [unverified](https://github.com/anthropics/rattle/blob/main/README.md#security-considerations),** and the shipped compiler links AnTT and musl, so theorems about the compiler do not strictly carry over to the `rattle` executable.
- **The proofs end at a model.** The x86 and Linux model is [tested, not proved](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md#what-is-trusted) to match real systems, and only its Lean version is tested, often on an emulated processor. The AnTT version, which the proofs use, is assumed to be equivalent. The model also assumes, for example, that the processor and kernel have no bugs.
- **Running out of stack is allowed.** The backend's theorem [allows a stack overflow at any call](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md#what-a-verified-build-guarantees), so a program that overflows its stack immediately satisfies any contract. You still need to run it.
- **Foreign code is axiomatized.** Each foreign function's contract becomes an axiom, and [one false axiom voids every guarantee](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md#with-foreign-code), including memory safety. Programs with foreign code are only verified down to MIR, so the backend, the linker and libc are trusted for them.
- **Some properties are out of reach.** Liveness, constant-time execution and side channels cannot be proved yet. For cryptographic code, that is a significant gap.

Writing this down is exactly what a verification effort should do. A [vague trusted computing base](/blog/formal-verification-pitfalls/#3-a-vague-trusted-computing-base) is one of the most common ways verified code still fails.

## How one AnTT kernel's rules were checked in Lean with Charon and Aeneas

AnTT has [two kernels](https://github.com/anthropics/rattle/blob/main/antt/README.md#trusted-base): a fast one, which `antt check` uses, and a slow one, which `antt-core` uses by default to recheck results. The slow kernel is written in Rust, and its rules were checked by extracting that Rust to Lean with [Charon and Aeneas](/services/formal-verification/keal/), then proving in Lean that anything it accepts without axioms has a model, so it cannot prove `False`. Anthropic has not published that proof, and it does not cover the code around the rules. The [kernel's proof record](https://github.com/anthropics/rattle/blob/main/antt/docs/kernel/proved.md) states exactly what is proved and what is not.

Two details are worth noting. Anthropic used Charon and Aeneas "with patches of ours", and [lists them](https://github.com/anthropics/rattle/blob/main/antt/docs/kernel/proved.md#what-a-yes-rests-on), their models of the standard library and Lean's kernel in that kernel's trusted base. Patching Rust that does not extract as written, and recording what the extraction trusts, is precisely the work that [Keal](/services/formal-verification/keal/) structures: it pins the toolchain, applies the patches you commit, records every run and lists every gap in a gap report. In other words, extraction to Lean remains the practical route for formal verification of existing Rust code, even inside a project that builds a new language.

## Rattle vs Rust formal verification tools: Keal, Anneal, SeaLean and Zigolean

| | **Rattle + AnTT** | **Keal (Charon + Aeneas) + Lean** | **Anneal + Lean** | **SeaLean / Zigolean + Lean** |
| --- | --- | --- | --- | --- |
| **Code you verify** | New code, in Rattle | Existing safe Rust | Existing Rust, mainly `unsafe` | Existing C / Zig, in a supported subset |
| **How code reaches the prover** | The compiler turns contracts into obligations over its own MIR | Extracted to pure Lean functions | The compiler's MIR, run by a Lean model of MIR | Source read into a Lean model of the language's semantics |
| **Where the guarantee ends** | The executable, on a model of x86 and Linux | The Rust source, through the extracted model | Rust's MIR | The source, under the model |
| **Compiler** | Verified backends; front end trusted | `rustc` trusted | `rustc` and Anneal trusted | C or Zig compiler trusted; Zigolean tests against stock Zig |
| **`unsafe` and pointers** | Verified like other code | Not extracted; modeled by hand and recorded as a gap | The main goal | Part of the C and Zig models |
| **Proof assistant** | AnTT | Lean 4, with Mathlib | Lean 4 | Lean 4 |
| **Status** | Research preview, not maintained | Experimental (0.1.0) | Alpha | Research projects |

[SeaLean](https://github.com/scidonia/sealean) and [Zigolean](https://github.com/scidonia/zigolean), from Scidonia, take a third route: they write the semantics of a subset of C and of Zig in Lean, and prove contracts about real code against those semantics. SeaLean's results cover pinned pieces of real projects, such as a JSON parser and parts of SQLite's write-ahead log and B-tree decoding, and claim nothing about compiled code. Zigolean verifies code that you also build and run with the standard Zig compiler, and checks its model against that compiler with differential tests.

## Which formal verification approach fits your project?

- **You have a Rust codebase and want to prove that it is correct.** Extraction is the most direct route today: [Keal](/services/formal-verification/keal/) with Charon and Aeneas for safe Rust, and [Anneal](/blog/anneal-vs-keal-rust-formal-verification/) to explore `unsafe` code. Rattle's Rust dialect is an interesting experiment, but it means adopting a new language and toolchain.
- **You have C or Zig code.** SeaLean and Zigolean show what a Lean model of those languages can do, on pinned, well-scoped units.
- **You are starting a new high-assurance component and want guarantees down to the executable.** Rattle is the most ambitious attempt at this, and worth studying closely. As a research preview with known holes, it is not something to ship (yet?).
- **You are verifying cryptographic software** and need proofs about timing or side channels. None of these tools proves constant-time behavior of compiled code today, so that still calls for dedicated tooling and a [security audit](/services/audits/).

## Why formal verification matters when AI writes the code

Anthropic's stated motivation is that formal verification becomes critical once AI models write most code: a proof checks every input, where tests check only the cases someone thought of. Rattle and AnTT are designed around that, down to shipping [agent skills](https://github.com/anthropics/rattle/tree/main/skills) for writing Rattle and AnTT, much as [Keal ships skills](/services/formal-verification/keal/) that help an agent close extraction gaps.

The common thread across Rattle, Anneal, Keal, SeaLean and Zigolean is that machine-checked proofs about real systems code are becoming practical, and that the proofs are increasingly written with AI help. That makes the questions in our [formal verification pitfalls](/blog/formal-verification-pitfalls/) more important, not less: what exactly is proved, what is assumed, and what is trusted.

## Frequently asked questions

### What is Rattle?

Rattle is a Rust-like, dependently typed programming language published by Anthropic as a research preview. Functions carry contracts, and proofs, partly generated by the compiler and partly written with tactics or by hand, show that the x86-64 executable meets them, against a formal model of x86 and Linux.

### What is AnTT?

AnTT is the proof assistant in which Rattle's contracts and proofs are written. It is based on Cartesian cubical type theory, is inspired by Cubical Agda and cooltt, and is designed for large verification projects written mostly by AI agents.

### Is AnTT based on Lean?

No. AnTT is a separate proof assistant with a different foundation. Its libraries follow Lean's Mathlib, and Anthropic translated most of Mathlib into AnTT, but the two systems are independent.

### Can Rattle verify existing Rust code?

Not directly. Rattle is its own language and toolchain. Its [Rust dialect](https://github.com/anthropics/rattle/blob/main/rattle/tests/dialect/README.md) accepts much of Rust, refuses some of it, and proves memory safety of the executable Rattle builds, often without manual proofs. Stronger properties need contracts, and the toolchain only targets x86-64 Linux. To verify an existing Rust codebase, tools such as [Keal](/services/formal-verification/keal/) or Anneal work on the code as it is.

### Is Rattle ready for production?

No. Anthropic describes it as a research preview that is not maintained, not security audited, and has known holes in both Rattle and AnTT.

### Can Rattle be used for formal verification of cryptographic software?

For functional correctness, in principle yes: contracts can state that an implementation matches its specification, as Rattle's verified zlib does. But Rattle cannot yet prove constant-time execution or the absence of side channels, which cryptographic code usually needs, and it is a research preview. For existing Rust cryptography, extraction to Lean is the practical route today: [Keal's tutorial](https://github.com/QED-it/keal/tree/main/examples/ml-kem-compress) proves ML-KEM functions correct against the FIPS 203 standard.

### What is the best way to formally verify Rust code today?

It depends on the code. For safe Rust, extracting it to Lean with Charon and Aeneas, organized by a tool such as [Keal](/services/formal-verification/keal/), gives proofs about the code as written. For `unsafe` Rust, [Anneal](/blog/anneal-vs-keal-rust-formal-verification/) reasons about the compiler's MIR, and tools such as Verus, Creusot and Kani offer other trade-offs. Our [Rust formal verification service](/services/formal-verification/) can help you choose.

:::cta /contact-us/ Get in touch
**Verifying critical Rust or cryptographic code?** We formally verify Rust in Lean 4 with [Keal](/services/formal-verification/keal/), and we review verification work done by others: the specification, the assumptions and the trusted computing base.
:::
