---
shortTitle: "formal verification"
title: "Formal Verification of Rust & Cryptographic Code"
tagline: "We prove cryptographic systems correct with machine-checked proofs in Lean. No critical edge case left to chance."
intro: "Formal verification replaces 'we tested it' with 'we proved it.' We model protocols and circuits and produce machine-checked proofs of their core security properties."
metaTitle: "Formal Verification of Rust & Cryptographic Code in Lean 4"
metaDescription: "Formal verification of critical Rust and cryptographic code. We prove implementations correct with machine-checked proofs in Lean 4, using tooling such as our open-source Keal."
order: 2
blogTitle: "Formal verification articles"
blogTopics: ["Formal verification"]
---

## Why formal verification

Testing shows the presence of bugs, never their absence. For consensus-critical cryptography, where a single missing constraint can mint funds out of nothing and a failure cannot be patched after the fact, that gap matters. Formal verification closes it: we build a mathematical model of a protocol or circuit and produce a machine-checked proof that its security properties hold in every case, not just the cases someone thought to test.

We work primarily in **Lean 4**, and we apply verification where it earns its cost: consensus-critical code, smart contracts and systems securing significant value, and protocols whose edge cases are impossible to enumerate by hand.

For an introduction to the topic, read our [primer on formal verification](/blog/what-is-formal-verification/). To see how it compares with an audit, read [formal verification or security audit?](/blog/formal-verification-vs-security-audit/)

## Formal verification of Rust code

Rust removes whole classes of memory-safety bugs, but the compiler cannot tell you whether a signature check, a range proof or a balance update computes the right thing. That is where formal verification of Rust comes in: we prove that a Rust implementation meets its specification, for every input.

We translate the Rust you ship into Lean 4 with Charon and Aeneas, state what each function must do, and prove that the translated code does it. The proofs are about your actual Rust source, pinned at a commit, not about a separate hand-written model. When code changes, the model is re-derived and the proofs are checked again. We structure this work with [Keal](/services/formal-verification/keal/), our open-source tool for formal verification of Rust in Lean 4. Our post on [Anneal and Keal](/blog/anneal-vs-keal-rust-formal-verification/) compares two ways to bring Rust into Lean.

This is how we help teams ship secure Rust implementations of cryptography: proving Rust code correct where testing and audits can only sample it.

## What we verify

Our formal verification work spans the same layers as our audits, and we can engage at any one of them — a single property, or an end-to-end proof, depending on what your project needs:

1. **ZK circuit verification.** We prove that an arithmetic circuit encodes exactly the statement it is meant to, so that no under-constrained or missing wire lets a prover forge a valid proof for a false statement — the machine-checked counterpart to a circuit soundness audit.
2. **Proof-system soundness.** We formalize the security properties of the schemes themselves — SNARK soundness, sigma-protocol soundness, and range-proof correctness — and prove they hold under their stated assumptions.
3. **Protocol and smart-contract verification.** We verify the properties the whole system depends on, such as balance conservation (no value is created or destroyed), nullifier correctness, and the state-transition logic of smart contracts and consensus-critical code.
4. **Post-quantum cryptography implementations.** Post-quantum schemes such as ML-KEM and ML-DSA are new, intricate code with little production history. We can prove that an implementation matches its specification, so the [migration to post-quantum cryptography](/services/protocol-design/) does not trade one risk for another.

## How we approach it

A verification engagement is a cryptography problem before it is a proof-engineering problem. We start by turning a system's security-critical mechanisms into precise mathematical statements — capturing the structure that actually matters, such as sigma-protocol soundness, range-proof correctness, or balance conservation — and only then design the theorem boundaries, proof strategy, and reusable Lean libraries needed to discharge them.

We then connect the formal model back to the real codebase, building the extraction and checking workflow that keeps the proof tied to the implementation it is meant to be about. For Rust, one of the tools we use to structure and automate that workflow is [Keal](/services/formal-verification/keal/), which we have open-sourced. Where repetitive proof work can be accelerated with automation and LLM-assisted proof engineering, we use it — without weakening review standards.

Our [formal verification of Solana's zk-sdk](/services/formal-verification/solana-zk-sdk/) shows this method end to end: the Rust verifiers behind Token-2022 confidential transfers, translated to Lean and proven correct against the protocol math, in the open.

We also review existing verification work: the specification, the axioms, the model and the trusted computing base. Our post on [formal verification pitfalls](/blog/formal-verification-pitfalls/) covers what such a review looks for.

## The team

Our formal-verification work combines three kinds of expertise:

- **Formal-methods expertise.** Deep Lean 4 experience across smart-contract verification, cryptographic primitives, and blockchain protocol verification. This is what shapes the formal architecture: definitions, theorem boundaries, proof strategy, reusable libraries, and the final composition argument.
- **Applied cryptography.** Cryptographers with production experience in Zcash, shielded assets, and other privacy protocols. This is what ensures the formal model captures what the implementation actually does.
- **Protocol engineering.** Engineers with Rust, protocol, and verification backgrounds who connect the formal model back to the codebase and build the tooling that makes verification repeatable.

## Advancing the field: Verified Verifiers

QEDIT is active in [ZKProof's Verified Verifiers working group](https://zkproof.org/verifier/), an effort to formally establish the validity of zero-knowledge proofs by verifying the correctness of the software that runs the verification step.

The group's aim is to select and endorse a verifier for a chosen ZKP scheme, define its properties rigorously, and carry out a full formal verification of an implementation — producing both concrete artefacts and a replicable process that future ZKP schemes can follow. It is the same conviction that drives our client work: for systems this critical, trust should rest on proofs, not on testing.