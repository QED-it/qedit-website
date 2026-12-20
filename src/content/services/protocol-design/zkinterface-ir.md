---
title: "zkInterface IR: A Toolbox for the SIEVE Zero-Knowledge Circuit IR"
context: "DARPA SIEVE"
types: ["Implementation", "Open Source"]
summary: "QEDIT's open-source toolbox for the SIEVE Circuit IR, the common format for zero-knowledge statements in DARPA's SIEVE program: generators, a validator, an evaluator and converters to and from R1CS."
metaTitle: "zkInterface IR - SIEVE Circuit IR Toolbox for Zero-Knowledge Proofs"
metaDescription: "zkInterface IR is QEDIT's open-source Rust toolbox for the SIEVE Circuit IR, the zero-knowledge circuit format of DARPA's SIEVE program: validate, evaluate and convert ZK statements, including to and from R1CS."
date: "2020-09-01"
report: ""
order: 6
blogTopics: []
---

zkInterface IR is QEDIT's open-source toolbox for the **SIEVE Circuit IR**, the intermediate representation used to exchange zero-knowledge statements in DARPA's SIEVE program. It is the successor to [zkInterface](/services/protocol-design/zk-interface/), our R1CS interoperability standard, and it lets statement generators and proving systems written by different teams work together.

## Zero-knowledge proofs at DARPA scale

DARPA's [SIEVE program](https://www.darpa.mil/research/programs/securing-information-for-encrypted-verification-and-evaluation) (Securing Information for Encrypted Verification and Evaluation) set out to make zero-knowledge proofs practical for far more complex statements than those used in cryptocurrencies: for example, proving that a piece of software has a vulnerability, or meets a safety property, without revealing the software itself.

QEDIT took part in SIEVE, one of the [research programs](/research/) we have contributed to, as part of [Project Fromager](https://www.galois.com/project/fromager), led by Galois, and was [awarded $2 million](https://prnewswire.com/il/news-releases/qedit-joins-forces-with-galois-as-part-of-us-government-funded-initiative-to-advance-zero-knowledge-proof-cryptography-301132470.html) of the $12.6 million contract.

## A common language for zero-knowledge statements

SIEVE brought together teams building statement generators (frontends) and teams building proving systems (backends), and required them to interoperate. That needs a shared format for the statement being proved. QEDIT [proposed zkInterface](https://hackmd.io/@danib31/BkP9HBp2L) as the starting point, and the program's teams went on to design the SIEVE Circuit IR together.

Where zkInterface describes a statement as an R1CS constraint system, the SIEVE IR describes it as a **circuit of gates connected by wires**. A statement is communicated as three parts ([source](https://github.com/QED-it/zkinterface-ir#information-flow)):

- the **Relation**, the circuit itself
- the **PublicInputs**, known to both the prover and the verifier
- the **PrivateInputs**, known only to the prover

Later versions of the IR added features that large statements need:

- **Functions,** so that repeated structure does not have to be written out gate by gate. Earlier versions also had loops and switches.
- **Multiple fields in one circuit,** with conversion gates between them. For example, a large prime field can verify signatures while a smaller one handles the rest of the logic.
- **Plugins,** which let a circuit call functionality specific to a backend without changing the IR's syntax for everyone.

## What the toolbox does

The [zkInterface IR toolbox](https://github.com/QED-it/zkinterface-ir) is a Rust library and a command-line tool, `zki_sieve`. It provides what a team needs to add SIEVE IR support to its own system:

- **Producers:** example statement generators and a builder API for emitting circuits, including functions.
- **Validator:** checks that a statement is well formed, as a verifier would.
- **Evaluator:** runs the circuit on its inputs to check that the statement is true, as a prover would, through a backend interface that other proving systems can implement.
- **Converters:** to and from R1CS, so that circuits move between the SIEVE IR and [zkInterface](/services/protocol-design/zk-interface/) and the proving systems it supports.
- **Formatters:** to JSON and YAML, for reading and debugging statements.

Statements can be streamed rather than held in memory, which matters at the scale SIEVE targeted. Galois's own presentation of the SIEVE IR lists zkInterface-sieve among the tools built on it, alongside WizToolKit ([slides](https://galois.com/news/sieve-circuit-ir-version-2-1-0-release/zkproof-5-5)).

## Releases

The toolbox followed the IR through its revisions, from version 0.1.0 in 2020 to version 4.0.0 in September 2023, which implements SIEVE IR version 2.1.0 with two documented differences: extension fields and rings are not included, and only one mode of the conversion gate is ([source](https://github.com/QED-it/zkinterface-ir#zkinterface-ir-a-toolbox-for-zero-knowledge-interoperability)). The [changelog](https://github.com/QED-it/zkinterface-ir/blob/master/Changelog.md) records each step.

## What it shows about how we work

zkInterface IR is the kind of work we still do: turning a specification written by a committee into a precise, tested implementation that other teams can build on, and keeping it in step as the specification changes. The same discipline applies when we design [cryptographic protocols](/services/protocol-design/), [audit](/services/audits/) them, or [formally verify](/services/formal-verification/) their implementations.

## Frequently asked questions

### What is the SIEVE IR?

The SIEVE Circuit IR is an intermediate representation for zero-knowledge statements, designed by the teams of DARPA's SIEVE program. It describes a statement as a circuit of gates, with public and private inputs, so that any compliant statement generator can work with any compliant proving system.

### How is zkInterface IR related to zkInterface?

[zkInterface](/services/protocol-design/zk-interface/) is QEDIT's earlier standard, based on R1CS constraint systems. zkInterface IR implements the gate-based SIEVE IR, and converts between the two.

### Is zkInterface IR open source?

Yes. The code and the specification are on [GitHub](https://github.com/QED-it/zkinterface-ir) under the MIT license.

## Resources

- **Code:** [zkInterface IR on GitHub](https://github.com/QED-it/zkinterface-ir)
- **Specifications:** [SIEVE IR v2.1.0 (PDF)](https://github.com/QED-it/zkinterface-ir/blob/master/spec/circuit-ir-v2.1.0.pdf), in the repository's `spec` folder
- **Predecessor:** [zkInterface, the R1CS interoperability standard](/services/protocol-design/zk-interface/)
- **Program:** [DARPA SIEVE](https://www.darpa.mil/research/programs/securing-information-for-encrypted-verification-and-evaluation) and [Project Fromager](https://www.galois.com/project/fromager)
