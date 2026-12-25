---
title: "Open-source cryptography and formal verification"
metaTitle: "Open Source - Zero-Knowledge, Zcash and Rust Formal Verification Tools"
description: "QEDIT's open-source projects: Keal for formal verification of Rust in Lean 4, Lean 4 proofs of Solana's zk-sdk, the zkInterface and zkInterface IR standards for zero-knowledge proof interoperability, and the Zcash Shielded Assets implementation."
projects:
  - name: "Keal"
    description: "Formal verification of Rust in Lean 4, built on Charon and Aeneas."
    url: "https://qed-it.com/services/formal-verification/keal/"
    repo: "https://github.com/QED-it/keal"
    language: "Python"
  - name: "zk-sdk-verification"
    description: "Lean 4 proofs that the verifiers of Solana's zk-sdk, behind Token-2022 confidential transfers, are correct."
    url: "https://qed-it.com/services/formal-verification/solana-zk-sdk/"
    repo: "https://github.com/QED-it/zk-sdk-verification"
    language: "Lean"
  - name: "zkInterface"
    description: "A standard and toolkit for interoperability between zero-knowledge proof systems, based on R1CS."
    url: "https://qed-it.com/services/protocol-design/zk-interface/"
    repo: "https://github.com/QED-it/zkinterface"
    language: "Rust"
  - name: "zkInterface IR"
    description: "A toolbox for the SIEVE Circuit IR, the zero-knowledge statement format of DARPA's SIEVE program."
    url: "https://qed-it.com/services/protocol-design/zkinterface-ir/"
    repo: "https://github.com/QED-it/zkinterface-ir"
    language: "Rust"
faq:
  - question: "Are QEDIT's projects open source?"
    answer: "Yes. Keal and zk-sdk-verification are released under the Apache 2.0 license, and zkInterface and zkInterface IR under the MIT license. Our Zcash Shielded Assets work is developed in public forks of the Zcash libraries."
  - question: "Can I contribute?"
    answer: "Yes. Issues and pull requests are welcome on Keal, which is under active development. zkInterface and zkInterface IR are stable and no longer actively developed, but their code and specifications remain available."
  - question: "Can QEDIT help us use these tools?"
    answer: "Yes. We use Keal in our formal verification engagements, and we can help you apply it, or the ideas behind zkInterface, to your own systems. Get in touch through our contact page."
---

We build on open-source cryptography and formal methods, and we publish our own tools so that others can use, check and improve them. This page lists our main open-source projects, from our latest work on formal verification of Rust to the zero-knowledge standards we created with the [ZKProof](https://zkproof.org/) community.

## Keal: formal verification of Rust in Lean 4

[Keal](/services/formal-verification/keal/) is our tool for formally verifying Rust code in Lean 4. It orchestrates [Charon](https://github.com/AeneasVerif/charon) and [Aeneas](https://github.com/AeneasVerif/aeneas) to extract Rust into Lean, pins the source and the toolchain, records every run, and lists every extraction gap in a committed report. It also ships agent skills that help write the patches for code that does not extract.

Keal is our latest release and is under active development. Its tutorial verifies functions from an ML-KEM implementation against the FIPS 203 standard.

- [About Keal](/services/formal-verification/keal/) · [GitHub](https://github.com/QED-it/keal) · [Formal verification services](/services/formal-verification/)

## Formal verification of Solana's zk-sdk

[zk-sdk-verification](/services/formal-verification/solana-zk-sdk/) holds our Lean 4 proofs that the verifiers of [Solana's zk-sdk](https://github.com/solana-program/zk-elgamal-proof), the cryptography behind Token-2022 confidential transfers, compute exactly their documented checks. The Rust is translated to Lean with Charon and Aeneas, and every gap, patch and assumption is on the record. The encryption core and the sigma-proof verifiers are proven, and the range-proof verifier is in progress.

- [About the project](/services/formal-verification/solana-zk-sdk/) · [GitHub](https://github.com/QED-it/zk-sdk-verification) · [Releases](https://github.com/QED-it/zk-sdk-verification/releases)

## zkInterface: zero-knowledge proof interoperability

[zkInterface](/services/protocol-design/zk-interface/) is an open standard and toolkit that lets zero-knowledge circuits written in one framework be proved by another. It defines a common format for R1CS constraint systems and witnesses, and connects frontends such as ZoKrates, libsnark and Bellman to proving systems such as Groth16 and Bulletproofs. We created it in 2019 in the ZKProof community, and it is our most widely used open-source project.

Try the [in-browser demo](https://qed-it.github.io/zkinterface-wasm-demo/), where a ZoKrates program is proved with Bulletproofs, both compiled to WebAssembly and connected only through zkInterface.

- [About zkInterface](/services/protocol-design/zk-interface/) · [GitHub](https://github.com/QED-it/zkinterface) · [Demo](https://qed-it.github.io/zkinterface-wasm-demo/) · [Rust crate](https://docs.rs/zkinterface/)

## zkInterface IR: the SIEVE Circuit IR toolbox

[zkInterface IR](/services/protocol-design/zkinterface-ir/) is our toolbox for the SIEVE Circuit IR, the format in which teams in DARPA's SIEVE program exchanged zero-knowledge statements. It validates and evaluates circuits, provides a builder API, and converts between the SIEVE IR and zkInterface's R1CS format.

- [About zkInterface IR](/services/protocol-design/zkinterface-ir/) · [GitHub](https://github.com/QED-it/zkinterface-ir)

## Zcash Shielded Assets

We designed Zcash Shielded Assets (ZSAs), which let arbitrary assets move privately on Zcash, and develop their implementation in public forks of the Zcash libraries, [librustzcash](https://github.com/QED-it/librustzcash/tree/zsa1) and [orchard](https://github.com/QED-it/orchard/tree/zsa1). The [ZSA Hub](/zsa-hub/) collects the specifications, the swap protocol and our talks.

- [ZSA Hub](/zsa-hub/) · [Zcash ZSA case study](/services/protocol-design/zcash-zsa/)

## Working with us

Our open-source work is part of how we approach every engagement: precise specifications, implementations that others can check, and tooling that makes the guarantees reproducible. If you need [formal verification](/services/formal-verification/), a [cryptography security audit](/services/audits/) or [protocol design](/services/protocol-design/), [get in touch](/contact-us/).
