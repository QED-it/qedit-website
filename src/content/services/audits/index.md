---
shortTitle: "security audit"
title: "Cryptography Security Audits"
tagline: "We find the bugs that matter in cryptographic protocols and their implementations, before they reach production."
intro: "Our audits go deep into the cryptography itself, not just the surrounding code. We review circuit constraints, soundness and zero-knowledge properties, protocol design, and implementation, and we report findings teams can act on."
metaTitle: "Cryptography Security Audits - Protocols, Code & ZK Circuits"
metaDescription: "QEDIT audits cryptographic protocols and their implementations, post-quantum included. We review Rust, C++ and Go code for soundness and implementation bugs before they ship."
order: 1
blogTitle: "Security audit articles"
blogTopics: ["Security audits"]
---

## What we audit

We specialize in cryptography-heavy codebases: protocol implementations, proof systems, and the circuits behind them. Our work spans three layers, and we can engage at any one of them — a single layer, or all three, depending on what your project needs:

1. The proof system implementation — the concrete implementation of schemes such as Groth16, PLONK, Halo, Bulletproofs, and their variants, including the underlying finite-field and elliptic-curve arithmetic.
2. The arithmetic circuits encoding the zero-knowledge statements being proved — where a single missing or under-constrained wire can silently break soundness and let a prover forge a valid proof for a false statement.
3. The protocol surrounding the scheme — commitment schemes, Fiat-Shamir transcripts, nullifier and note constructions, key derivation, signature schemes, and the transaction logic that ties them together.

## Post-quantum cryptography audits

We audit post-quantum implementations, such as ML-KEM, ML-DSA and SLH-DSA, against their specifications, including parameter choices, encodings, and constant-time behavior. We also review systems for post-quantum readiness: which components rely on assumptions [a quantum computer breaks](/blog/post-quantum-cryptography-without-the-panic/), which data or signatures are exposed first, and whether the design is crypto-agile enough to swap schemes. From there we can help plan the [migration to post-quantum cryptography](/services/protocol-design/).

## Languages and ecosystems

We audit Rust cryptography above all — with additional experience in C++ and Go — across the Zcash, Ethereum, and Solana ecosystems. Our engineers have shipped production shielded-transaction code themselves, so we understand the design decisions and trade-offs developers face — and we catch the gaps between what the specification requires and what the code enforces.

## How a cryptography audit works

Every engagement starts from the specification. We compare the implementation against the spec line by line, reason about the security properties each component is relied on for — collision resistance, binding and hiding, zero-knowledge — and check that the constraint system enforces exactly what the protocol requires: no more and no less. When a scheme isn't fully specified, we can help close that gap as part of the audit — we've worked with teams to put a proper specification together first, then audited the implementation against it. You receive a written report with severity-rated findings, concrete reproductions, and actionable recommendations.

For the most critical components, an audit pairs well with [formal verification](/services/formal-verification/). Our post on [formal verification vs security audits](/blog/formal-verification-vs-security-audit/) explains how to combine them. We also [audit formal verification work](/blog/formal-verification-vs-security-audit/#auditing-formal-verification-work) itself.