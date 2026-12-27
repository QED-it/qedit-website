---
title: "Formal verification of Solana's zk-sdk in Lean 4"
context: "Solana"
types: ["Formal Verification", "Open Source"]
summary: "Machine-checked proofs, in Lean 4, that the zero-knowledge proof verifiers behind Solana's confidential transfers compute exactly their documented checks. The proofs are about the Rust source itself, translated to Lean with Charon and Aeneas, and the work is open source."
metaTitle: "Solana zk-sdk Formal Verification in Lean 4 - Confidential Transfers"
metaDescription: "QEDIT's open-source formal verification of Solana's zk-sdk in Lean 4: the Rust verifiers behind Token-2022 confidential transfers, translated with Charon and Aeneas and proven correct against the protocol math."
date: "2026-12-25"
report: "https://github.com/QED-it/zk-sdk-verification"
reportLabel: "View the proofs on GitHub"
order: 2
---

:::info
**Status: ongoing.** Milestones [A1](https://github.com/QED-it/zk-sdk-verification/releases/tag/A1) (encryption and transcript core) and [A2](https://github.com/QED-it/zk-sdk-verification/releases/tag/A2) (sigma-proof verifiers) are released. A3, the Bulletproofs range-proof verifier, is in progress. Everything is public in [QED-it/zk-sdk-verification](https://github.com/QED-it/zk-sdk-verification).
:::

## What is Solana's zk-sdk? The cryptography behind confidential transfers

Solana's [zk-sdk](https://github.com/solana-program/zk-elgamal-proof) is the cryptography behind Token-2022 confidential transfers. It holds the twisted ElGamal encryption of balances, Pedersen commitments, the sigma proofs that tie ciphertexts and commitments together, the Bulletproofs range proofs, and the Fiat-Shamir transcript that makes all of these proofs non-interactive. Its verifiers run on-chain inside the ZK ElGamal Proof program, a native program of the validator.

This code has a short and costly history. In June 2025, Solana [disabled confidential transfers and the ZK ElGamal Proof program](https://solana.com/news/post-mortem-june-25-2025) after a report showed that a component missing from a Fiat-Shamir transcript hash let an attacker forge proofs the program accepted. It was the second ZK ElGamal issue reported that year. Bugs of this kind, known as [Frozen Heart](https://blog.trailofbits.com/2022/04/13/part-1-coordinated-disclosure-of-vulnerabilities-affecting-girault-bulletproofs-and-plonk/) vulnerabilities, are easy to miss in review and invisible to tests that only use honest proofs.

We know this code well: we [audited Token-2022 confidential transfers](/services/audits/solana-token-2022/). Audits and tests sample the space of inputs. Formal verification covers all of it, which is why we started proving the zk-sdk correct.

## What we prove: verifier correctness of the zk-sdk in Lean 4

The work proves **verifier correctness**, the property that a [formal verification](/blog/what-is-formal-verification/) of a proof system's code should start with. For each verifier, we prove two things in Lean 4:

- **Correctness.** The verifier accepts a proof if and only if the algebraic checks documented for that proof hold, including its checks that some points are not the identity.
- **Completeness.** An honest proof is accepted, except with negligible probability. The exception is real: the sdk's provers do not avoid an identity commitment, which most verifiers reject, so a very unlucky draw of random scalars gives an honest proof that fails. We report this in our [findings](#what-formal-verification-found-in-the-zk-sdk).

These theorems are about the Rust code itself, through its translation to Lean.

| Milestone | What is proven | Status |
| --- | --- | --- |
| A1 - Encryption and transcript core | Pedersen commitments and their homomorphism, the reduction of Pedersen binding to discrete log, ElGamal keypairs, encryption and decryption, key derivation, and the Fiat-Shamir transcript: injective absorption, identity rejection and near-uniform challenges | [Released](https://github.com/QED-it/zk-sdk-verification/releases/tag/A1) |
| A2 - Sigma-proof verifiers | Correctness and completeness of the seven sigma proofs: ciphertext-commitment equality, ciphertext-ciphertext equality, zero ciphertext, grouped-ciphertext validity with 2 and 3 handles and their batched forms, percentage-with-cap, and pubkey validity | [Released](https://github.com/QED-it/zk-sdk-verification/releases/tag/A2) |
| A3 - Range-proof verifier | Correctness of the aggregated Bulletproofs verifier, completeness, bit-length enforcement, and consistency of the u64, u128 and u256 batched entry points | In progress |

We are explicit about the limits. Soundness of the proof systems, confidentiality of amounts, and zero knowledge are **named assumptions**, not theorems. So are the curve arithmetic, the transcript sponge and the HMAC-SHA512 key derivation. The complete list is in the [scope of record](https://github.com/QED-it/zk-sdk-verification/blob/master/docs/zk-sdk-scope.md), and the proofs cannot silently depend on anything outside it.

This boundary is deliberate. The June 2025 bug was in the code, not in the protocol: the verifier did not hash everything the protocol requires. Verifier correctness catches this kind of bug, because it proves that the deployed code checks exactly what the protocol specifies.

## Our methodology: formal verification of Rust cryptography in Lean

### Translating Rust to Lean 4 with Charon and Aeneas

We do not write a Lean model of the zk-sdk by hand. [Charon](https://github.com/AeneasVerif/charon) and [Aeneas](https://github.com/AeneasVerif/aeneas) translate the Rust source into pure Lean functions, pinned to the exact tool versions and to the upstream commit of the [`solana-zk-sdk` 7.0.1 release](https://github.com/solana-program/zk-elgamal-proof/tree/baecd1c506809127afa5bbcfd9b5ad35c163a5a0). A theorem about the translation is a theorem about the code, and when the code changes, the model is re-derived instead of drifting away from it.

The project follows the conventions of [Keal](/services/formal-verification/keal/), our open-source tool for formal verification of Rust in Lean 4. For how this extraction approach compares with other ways of bringing Rust into Lean, see [Anneal vs Keal](/blog/anneal-vs-keal-rust-formal-verification/).

### Tracking every extraction gap and patch

Some Rust falls outside what Aeneas supports. Nothing is lost silently. Each gap is listed in a committed [gap report](https://github.com/QED-it/zk-sdk-verification/blob/master/docs/gap-report.md) and resolved in one of three reviewed ways:

- **A patch to the Rust before translation** ([`patches/pre`](https://github.com/QED-it/zk-sdk-verification/tree/master/patches/pre/zk-elgamal-proof)), one per gap and semantics-preserving. CI runs the sdk's own tests on the patched source.
- **A patch to the generated Lean** ([`patches/post`](https://github.com/QED-it/zk-sdk-verification/tree/master/patches/post)), reviewed like any other code.
- **A hand-written model**, with a refinement proof where possible and a differential test where not.

### Specifications written from the protocol math, not the code

Theorem statements are written by people, from the protocol math and the documented design, and never from the Rust. This is what makes the proofs meaningful: they check the code against the intended protocol, not against itself. Specifying from the code is how verification ends up [proving the wrong theorem](/blog/formal-verification-pitfalls/#4-proving-the-wrong-theorem).

### A small, tested trusted computing base

The only axioms we add live in three small interfaces: the Ristretto group and its scalar field, the transcript sponge, and the key derivation. Each is differentially tested against the Rust it stands for, including [curve25519-dalek](https://github.com/dalek-cryptography/curve25519-dalek) and the ristretto255 vectors of [RFC 9496](https://www.rfc-editor.org/rfc/rfc9496). Each theorem's axioms are pinned with `#print axioms`, so a `sorry` or a new axiom fails the build. A [vague trusted computing base](/blog/formal-verification-pitfalls/#3-a-vague-trusted-computing-base) is one of the most common formal verification pitfalls, so ours is written down and enforced.

### Differential testing against the Rust verifiers

Every specification is run against the real Rust. Each sigma verifier's spec is checked against the sdk's `verify_proof` on honest proofs and one-field mutations: transcripts and outcomes must match, honest proofs must pass and mutants must fail. CI runs these tests on every change.

### AI-assisted proofs, checked by the Lean kernel

Proofs are written by people, classical automation and LLM agents. That does not change what is trusted: the Lean kernel checks every proof, and the guardrails in CI keep the trusted base exactly as listed.

## What formal verification found in the zk-sdk

The on-chain verifiers we have proven so far compute exactly their documented checks. Along the way, the proofs surfaced issues at the edges of the code. They are listed in full, by milestone, in [`docs/findings.md`](https://github.com/QED-it/zk-sdk-verification/blob/master/docs/findings.md):

- **Inconsistent input guards (on-chain).** Some verifiers reject an identity decrypt handle, others do not. A zero handle exposes a small amount to a brute-force search. This affects confidentiality, not soundness, and the fix is to reject it consistently.
- **A range-proof API that relies on its caller (A3, in progress).** `RangeProof::verify` leaves absorbing the commitments and bit lengths into the transcript to its caller, unlike the sigma verifiers. A caller that skips it is open to Frozen Heart forgeries.
- **Panics instead of errors (client-side).** Deserializing an ElGamal keypair from a zero secret panics instead of returning an error, and two other constructors skip the zero check.
- **A key-derivation edge case.** HMAC zero-pads its key, so key-derivation versions that differ only by trailing zero bytes derive the same keys. Future versions must avoid that.
- **Smaller inconsistencies.** The provers can, with negligible probability, produce an honest proof that the verifier rejects. Two keypair relations and two check orders differ between proofs, and some documentation does not match the code.

Each one surfaced while stating a precise theorem or trying to prove it. That is a useful side effect of formal verification: it forces every assumption into the open. It is also why formal verification and audits work best together, as we explain in [formal verification or security audit?](/blog/formal-verification-vs-security-audit/)

## lean-svm and the zk-sdk: Solana programs vs native validator code

[lean-svm](https://github.com/aeyakovenko/lean-svm) compiles Lean 4 programs to sBPF, the bytecode that Solana programs run as on the Solana Virtual Machine (SVM). You write an on-chain program in Lean, prove its properties in Lean, and deploy the compiled binary.

That does not apply to the zk-sdk. Its verifiers are not an SVM program. They are Rust, compiled into the validator binary itself as the native ZK ElGamal Proof program, and they never run on the SVM. So we verify the Rust source directly, by translating it to Lean.

## Next: formal verification of Token-2022 confidential transfers

The next step is A3, the Bulletproofs range-proof verifier, the largest single piece of the zk-sdk. We also [audit cryptographic code](/services/audits/), and the two kinds of work inform each other.

Beyond the zk-sdk, the same method applies to the Token-2022 code that uses it. Some of the most serious issues in our [confidential transfer audit](/services/audits/solana-token-2022/) were not in the cryptography but in how it composes with the rest of the token program, such as confidential transfers bypassing a permanent delegate. Proving that the right proofs are bound to the right accounts, and that the token's invariants hold alongside the other Token-2022 extensions, is where formal verification can add the most next.

If you run critical Rust or cryptographic code on Solana or elsewhere, read about our [formal verification services](/services/formal-verification/) or [get in touch](/contact-us/).
