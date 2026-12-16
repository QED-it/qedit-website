---
title: "Frequently Asked Questions"
questions:
  - question: "What does QEDIT do?"
    answer: "QEDIT is an applied cryptography firm. We formally verify critical code with machine-checked proofs in Lean, audit cryptographic protocols and their implementations, and help teams prepare for the transition to post-quantum cryptography. We also design quantum-secure cryptographic protocols."

  - question: "What kinds of engagements do you take on?"
    answer: "Four main kinds.<br><br>● <strong>Formal Verification</strong> — machine-checked proofs, in Lean, that critical code, such as a Rust implementation or a circuit, meets its specification.<br><br>● <strong>Security Audits</strong> — reviews of cryptographic protocols and their implementations, post-quantum included, covering both the design and the code.<br><br>● <strong>Post-Quantum Migration</strong> — mapping where a system depends on quantum-vulnerable cryptography, planning the transition, and building in crypto agility.<br><br>● <strong>Protocol Design</strong> — quantum-secure cryptographic protocols tailored to your requirements, from specification through security analysis to working implementation."

  - question: "What makes a cryptography audit different from a regular smart contract audit?"
    answer: "A cryptography audit goes into the mathematics, not just the code. We review constraint systems for missing or under-constrained checks, examine whether soundness and zero-knowledge properties actually hold, verify that primitives are correctly instantiated, and check that the implementation matches the specification. Bugs at this level do not show up in conventional code review, and they are the ones that break a protocol outright."

  - question: "What is formal verification, and when do I need it?"
    answer: "Formal verification replaces \"we tested it\" with \"we proved it.\" We build a mathematical model of your protocol or circuit and produce a machine-checked proof that its critical properties hold in every case, not just the cases someone thought to test. It is worth it when a failure would be catastrophic and irreversible — consensus-critical code, systems securing significant value, or anything where an edge case cannot be patched after the fact. Read our <a href=\"/blog/what-is-formal-verification/\">primer on formal verification</a>, or how to choose between <a href=\"/blog/formal-verification-vs-security-audit/\">formal verification and a security audit</a>."

  - question: "Can you formally verify Rust code?"
    answer: "Yes. We translate the Rust you ship into Lean 4 with Charon and Aeneas, write a specification of what each function must do, and prove that the code meets it. The proofs are about your actual Rust source at a pinned commit, and they are re-checked when the code changes. We structure this work with <a href=\"/services/formal-verification/keal/\">Keal</a>, our open-source tool for formal verification of Rust in Lean 4. See our <a href=\"/services/formal-verification/\">formal verification services</a>."

  - question: "Do you help with post-quantum cryptography migration?"
    answer: "Yes. We map where a system relies on cryptography that a quantum computer would break, decide what must migrate first, and plan the transition, using hybrid schemes where they reduce risk. We design quantum-secure protocols on standardized schemes (ML-KEM, ML-DSA and SLH-DSA), tailored to your target security level and your bandwidth, storage and speed requirements. NIST's transition plan, NIST IR 8547, deprecates quantum-vulnerable public-key algorithms after 2030 and disallows them after 2035. See <a href=\"/services/protocol-design/\">post-quantum migration and protocol design</a>."

  - question: "What is crypto agility?"
    answer: "Crypto agility is the ability to replace a cryptographic algorithm without redesigning the system around it. It matters for the move to post-quantum cryptography because post-quantum schemes are young, and some candidates have already been broken. We design protocols and code with versioning, negotiation and key rotation planned from the start, so the next migration is a configuration change rather than a rewrite."

  - question: "Which ecosystems and technologies do you work with?"
    answer: "We work across public blockchains and bespoke permissioned networks. Recent work includes Zcash (protocol design and audits, including Zcash Shielded Assets), Solana (confidential token standards), Ethereum, and enterprise and central bank systems. Our implementation work is largely in Rust, and our formal verification work in Lean."

  - question: "What are Zcash Shielded Assets (ZSAs)?"
    answer: "ZSAs bring arbitrary assets — stablecoins, tokens, NFTs — into Zcash's shielded pool, so they inherit the same privacy as ZEC. QEDIT designed the OrchardZSA protocol. Our <a href=\"/zsa-hub/\">ZSA Hub</a> is the canonical reference for the specifications, audits, tooling, and research behind it."

  - question: "Are your audit reports public?"
    answer: "Where the client agrees, yes. Published reports are available on the individual work pages under <a href=\"/services/audits/\">Security Audits</a>. Some engagements are confidential and are not published."

  - question: "What is ZKProof, and what is QEDIT's role in it?"
    answer: "ZKProof is the open, industry-and-academia initiative standardizing the use of zero-knowledge proofs. QEDIT was a founding contributor and remains active in the effort. You can read more on our <a href=\"/research/\">Research</a> page."

  - question: "How do engagements typically start?"
    answer: "Get in touch with a short description of what you are building, the scope you have in mind, and your timeline. We will get back to you to discuss what we would look at and what an engagement would involve."
---