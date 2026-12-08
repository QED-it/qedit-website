---
title: "Why we're called QEDIT"
metaTitle: "QEDIT and QED: The Meaning Behind Our Name"
description: "QEDIT (also written QED-it, Quedit or Q Edit) takes its name from QED, quod erat demonstrandum, the words that close a mathematical proof. What the name means and why it fits our work."
faq:
  - question: "Is it QEDIT, QED-it or Quedit?"
    answer: "The company name is QEDIT. You will also see it written QED-it, which shows where the name comes from. Quedit, Q Edit, Qedid and Qidit are common misspellings. They all refer to us, the applied cryptography firm at qed-it.com."
  - question: "What does QED stand for?"
    answer: "QED is short for the Latin quod erat demonstrandum, \"which was to be demonstrated\". Mathematicians write it at the end of a proof to mark that the claim has been proved."
  - question: "How do you pronounce QEDIT?"
    answer: "Say the first three letters, then \"it\": Q-E-D-it."
  - question: "Is QEDIT related to other companies called QED?"
    answer: "No. Many companies use QED in their name. QEDIT is the applied cryptography firm, founded in 2016, that audits and formally verifies cryptographic systems and designed Zcash Shielded Assets (ZSAs)."
---

QEDIT is an applied cryptography firm. Our name comes from three letters every mathematician knows: **QED**.

## What QED means

QED stands for *quod erat demonstrandum*, Latin for "which was to be demonstrated". It is the line traditionally written at the end of a mathematical proof. Once it appears, the claim stated at the start has been shown to follow from the assumptions, step by step.

The phrase is older than Latin. Euclid closed the proofs in his *Elements* with the Greek *ὅπερ ἔδει δεῖξαι*, and medieval translators rendered it as *quod erat demonstrandum*. Many authors now use a small square, ∎, instead. The meaning is the same: proved.

Read as QED-it, our name is an instruction: prove it.

## Why it fits what we do

Cryptographic systems are only as strong as the arguments behind them. A single missing constraint in a zero-knowledge circuit can let an attacker forge a proof for a false statement and mint value out of nothing. Tests cannot rule that out. Proofs can.

Our work is to produce those arguments and check them:

- **[Security audits](/services/audits/).** We check that cryptographic code, ZK circuits, and proof systems enforce exactly what their specifications require.
- **[Formal verification](/services/formal-verification/).** We write machine-checked proofs in Lean 4 that a protocol or circuit is sound and correct in every case, not only the ones someone thought to test.
- **[Protocol design](/services/protocol-design/).** We design cryptographic protocols with their security arguments from the start, such as [Zcash Shielded Assets](/zsa-hub/).

## QED in proof assistants

The phrase did not stay on paper. In the Rocq proof assistant (formerly Coq), a finished proof is closed with the command `Qed.`, and the system only accepts it once every step has been checked. Isabelle's Isar language ends structured proofs with `qed`. Lean 4, the language we use most, has no closing keyword: a theorem is accepted only once its kernel has checked the proof.

This is QED taken literally. A machine checks that the proof is complete, so nobody has to take it on trust. Our [primer on formal verification](/blog/what-is-formal-verification/) explains how this works.

## How to spell QEDIT

Our name is written **QEDIT**. You will also see **QED-it**: our domain is qed-it.com and our code lives at github.com/QED-it. People looking for us often type **Quedit**, **Q Edit**, **Qedid** or **Qidit**. Whatever the spelling, if you are looking for the applied cryptography firm behind Zcash Shielded Assets and a co-founder of ZKProof, you are in the right place.

:::cta /contact-us/ Work with us
**Need a proof, not a promise?** Tell us about your protocol, circuit, or codebase.
:::
