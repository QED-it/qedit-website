---
title: "zkInterface: A Standard for Zero-Knowledge Proof Interoperability"
context: "Zero-Knowledge Standards"
types: ["Design", "Implementation", "Open Source"]
summary: "An open standard and toolkit, designed and built by QEDIT, that lets zero-knowledge circuits written in one framework be proved by another. Born in the ZKProof community, it led to our work on the SIEVE IR for DARPA."
metaTitle: "zkInterface - Zero-Knowledge Proof Interoperability Standard and Toolkit"
metaDescription: "zkInterface is QEDIT's open standard and toolkit for zero-knowledge proof interoperability: an R1CS format that connects ZK frontends such as ZoKrates and libsnark to proving systems such as Groth16 and Bulletproofs."
date: "2019-01-01"
report: ""
order: 5
blogTopics: []
---

zkInterface is an open standard and toolkit for interoperability between zero-knowledge proof systems. It lets a circuit written with one tool be proved by another, by giving them a common format for the statement being proved and the secret inputs that satisfy it. QEDIT designed and built it in 2019, in the [ZKProof](https://zkproof.org/) standardization community, and it became one of our most widely used [open-source projects](/open-source/).

## The problem: fragmented zero-knowledge tooling

A zero-knowledge proof system has two halves. A **frontend** turns a statement, such as "I know a preimage of this hash", into a constraint system: a set of equations over a finite field. A **backend**, the proving system, takes that constraint system and produces and checks proofs.

In 2019, most frontends were tied to one backend. A circuit written with ZoKrates, libsnark or Bellman was generally proved with the proving system its framework shipped with, each with its own formats and conventions. Switching proving system meant rewriting the circuit, reusing a component from another framework was rarely possible, and comparing proving systems on the same statement was hard.

zkInterface separates the two halves. Application developers choose the frontend that suits how they want to express a statement, and the backend that suits their performance and security needs.

## How zkInterface works

zkInterface standardizes the boundary between frontends and backends around **rank-1 constraint systems (R1CS)**, the constraint format used by many zk-SNARKs. It defines three messages:

- **`CircuitHeader`** describes the statement: its public variables and the field it is defined over. Earlier versions called it `Circuit`.
- **`R1CSConstraints`** lists the constraints, each of the form *A · B = C* over linear combinations of variables.
- **`Witness`** assigns values to the private variables, so that a prover can produce a proof.

The messages are defined in a [FlatBuffers schema](https://github.com/QED-it/zkinterface/blob/master/zkinterface.fbs), which fixes a precise byte layout and generates readers and writers in many languages. Messages are self-contained and size-prefixed, so they can be written to files, streamed through pipes or sockets, or exchanged in memory.

The [specification](https://github.com/QED-it/zkinterface/blob/master/zkInterface.pdf), by Daniel Benarroch, Kobi Gurkan, Ron Kahat, Aurélien Nicolas and Eran Tromer, also covers two harder problems:

- **Gadgets.** A large circuit can be assembled from reusable components, or gadgets, possibly written in different frameworks. Calling a gadget works like a function call: the caller sends a header and receives the gadget's constraints and witness.
- **Witness reduction.** Building the constraint system and computing the witness are separate steps, so zkInterface works with proving systems that need a preprocessing step and with those that do not.

## Supported frontends and proving systems

zkInterface was integrated into the main open-source zero-knowledge frameworks of the time ([source](https://github.com/QED-it/zkinterface#implementations)):

| Frontend | Circuit type | Exports circuits | Imports circuits |
| --- | --- | --- | --- |
| [ZoKrates](https://github.com/QED-it/ZoKrates/blob/zkinterface/zokrates_core/src/proof_system/zkinterface.rs) | R1CS | Yes | No |
| [libsnark](https://github.com/QED-it/zkinterface/tree/master/cpp) | R1CS | Yes | No |
| [Mir r1cs](https://github.com/mir-protocol/r1cs-zkinterface) | R1CS | Yes | No |
| [PySNARK](https://github.com/meilof/pysnark) | R1CS | Yes | No |
| [Bellman](https://github.com/QED-it/zkinterface-bellman) | R1CS | Yes | Yes |

| Backend | Proving system |
| --- | --- |
| [Bellman](https://github.com/QED-it/zkinterface-bellman) | Groth16 |
| [Dalek](https://github.com/QED-it/bulletproofs/blob/zkinterface/src/r1cs/zkinterface_backend.rs) | Bulletproofs |
| [libsnark](https://github.com/QED-it/zkinterface/tree/master/cpp) | BCTV14a |

## The zkInterface toolkit

The reference implementation is a [Rust crate](https://docs.rs/zkinterface/), with C++ bindings for libsnark and an npm package for JavaScript. It ships a command-line tool, `zkif`, for working with zkInterface messages:

```sh
cargo install zkinterface

zkif example > example.zkif   # generate an example circuit and witness
zkif explain < example.zkif   # print its messages
zkif validate < example.zkif  # check the format, as a verifier would
zkif simulate < example.zkif  # check that the witness satisfies the constraints
zkif to-json < example.zkif   # convert to JSON (or to-yaml)
```

From version 1.3, the tools stream messages, so they handle constraint systems too large to hold in memory. `zkif metrics` generates circuits for benchmarking proving systems. The [changelog](https://github.com/QED-it/zkinterface/blob/master/Changelog.md) lists every release, from 2019 to version 1.3.4 in 2021.

## Live demo: ZoKrates to Bulletproofs in the browser

The [zkInterface demo](https://qed-it.github.io/zkinterface-wasm-demo/) runs a complete zero-knowledge workflow in your browser. A ZoKrates program, compiled to WebAssembly, produces the constraints and the witness for the statement *x² + y² − 1 = z*. The Dalek Bulletproofs proving system, also compiled to WebAssembly, receives them as zkInterface messages and generates and verifies a proof. The two tools only share the zkInterface format. The [code of the WebAssembly modules](https://github.com/QED-it/zkinterface-wasm) is open source.

## From zkInterface to the SIEVE IR

zkInterface led directly to QEDIT's work in DARPA's SIEVE program, which advances zero-knowledge proofs for complex statements such as proving that software has a vulnerability without revealing it. QEDIT took part in [Project Fromager](https://www.galois.com/project/fromager), led by Galois.

SIEVE required its teams to exchange statements in a common intermediate representation, and the QEDIT team [proposed zkInterface](https://hackmd.io/@danib31/BkP9HBp2L) as a starting point. The program's teams then designed the SIEVE Circuit IR together, a gate-based format that goes beyond R1CS. QEDIT built and maintained its toolbox, [zkInterface IR](/services/protocol-design/zkinterface-ir/), which converts between the two formats.

## Why zero-knowledge interoperability still matters

Today's zero-knowledge ecosystem is larger and still fragmented, across circuit languages, zkVMs and proving systems. The ideas behind zkInterface, a precisely specified statement format, a clear frontend and backend boundary, and reusable components, carry over to any of them. They also matter for assurance: a constraint system in a well-defined format can be inspected, tested against a reference and audited independently of the tools that produced it. That is the kind of work we do in [cryptography security audits](/services/audits/) and [formal verification](/services/formal-verification/).

## Frequently asked questions

### What is zkInterface?

zkInterface is an open standard and toolkit for interoperability between zero-knowledge proof systems. It defines a common format for R1CS constraint systems and witnesses, so that circuits written in one framework can be proved by another.

### What is R1CS?

A rank-1 constraint system is a set of constraints of the form *A · B = C*, where A, B and C are linear combinations of variables over a finite field. Many zk-SNARKs, including Groth16, prove statements expressed as R1CS.

### Who created zkInterface?

QEDIT designed and built zkInterface in 2019, in the ZKProof community. The specification's authors are Daniel Benarroch, Kobi Gurkan, Ron Kahat, Aurélien Nicolas and Eran Tromer, all with QEDIT at the time; Eran Tromer was also with Columbia University and Tel Aviv University.

### Is zkInterface still maintained?

The R1CS toolkit's last release was version 1.3.4, in 2021. Its successor for circuit-based statements, the [zkInterface IR toolbox](/services/protocol-design/zkinterface-ir/), was updated to SIEVE IR version 2.1.0 in 2023. Both remain available on GitHub under the MIT license.

## Resources

- **Specification:** [zkInterface specification (PDF)](https://github.com/QED-it/zkinterface/blob/master/zkInterface.pdf)
- **Code:** [zkInterface on GitHub](https://github.com/QED-it/zkinterface), and the [Rust crate documentation](https://docs.rs/zkinterface/)
- **Demo:** [ZoKrates to Bulletproofs in the browser](https://qed-it.github.io/zkinterface-wasm-demo/)
- **Successor:** [zkInterface IR, the SIEVE IR toolbox](/services/protocol-design/zkinterface-ir/)
- **Standardization:** [ZKProof](https://zkproof.org/), and our [research and standardization work](/research/)
