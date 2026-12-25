---
title: "What is formal verification? A primer for the age of AI"
description: "What is formal verification, and how does it work? Proof assistants, type theory, what AI can and cannot automate, the usual gotchas, and tools like Lean and Rocq."
date: "2026-11-25"
authors: ["Antoine Rondelet"]
topics: ["Formal verification", "Lean"]
---

Formal verification has long been a niche pursuit: powerful, but slow, expensive, and only done by a handful of specialists. Two things are changing this. First, the software we care most about (cryptographic libraries, zero-knowledge circuits, consensus code, smart contracts) is software where a single bug can be catastrophic and cannot be patched after the fact. Second, large language models (LLMs) are getting surprisingly good at writing machine-checked proofs, which changes the economics of formally verifying large code bases that run in production.

In this post, we go back to the basics. I will explain what formal verification is, give a gist of the type theory that underpins most modern proof assistants, and show how it is used to build mechanical proofs about programs. I will then discuss what can (and cannot) be automated with AI today (bear in mind, AI moves fast so things may not hold forever!), list the usual gotchas that turn a "verified" system into a false sense of security, and close with a short tour of the languages and tools used in practice.

:::info
**Important note.** This post favours intuition over rigour. Many definitions are simplified and many results are omitted. I give pointers throughout for readers who want to dig deeper.
:::

**Prerequisites.** Some programming experience is enough to follow along. Familiarity with basic logic (implication, "for all", "there exists") will help, and code examples are written in [Lean 4](https://lean-lang.org/), but no prior knowledge of Lean is assumed.

## Formal verification vs testing

**Formal verification is the use of mathematically rigorous, machine-checked reasoning to show that a program meets its specification for every possible input, not just the ones that were tested.** To see why this matters, let's start with testing.

![A grid of possible inputs. Six inputs are tested and pass, while one untested input contains a bug that ships.](/images/blog/testing-vs-sample.png)

In his manuscript ["Concern for Correctness as a Guiding Principle for Program Composition"](https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD288.html) Dijkstra famously observed that **testing can show the presence of bugs, but never their absence**. What this means is that however thorough a test suite may be, it only ever checks a sample of the possible inputs. For example, a function taking one 64-bit integer as input would need $2^{64}$ test cases to be fully tested, which is not practical. Hence, if a bug is triggered only by an input nobody thought to test, every test passes and the bug ships anyway.

Formal verification takes a different route from testing. Rather than running the program on examples, we *prove* that it behaves correctly on **all** inputs.

![The same grid of inputs, entirely covered by one proof: a specification, a proof and a kernel check that holds for every input.](/images/blog/formal-verification-all-inputs.png)

Informally, a formal verification effort has four ingredients:

1. **A model of the system.** A precise, mathematical description of what the program does. This may be the program itself (if it is written in a language with a formal semantics), or a model obtained by translating real code (e.g. Rust or C) into the language of a proof tool.
2. **A specification.** A precise statement of what the program *should* do, e.g. "the output is sorted and is a permutation of the input", or "no execution of this circuit accepts a witness for a false statement".
3. **A proof.** An argument that the model satisfies the specification.
4. **A checker.** A program that mechanically verifies the proof, step by step, so that nobody has to trust the person (or the machine) that wrote it.

The last point is what makes formal verification different from a pen-and-paper proof. A human reviewer can be tired, rushed, or convinced by a plausible-looking argument. A proof checker cannot.

That said, formal verification does not replace testing; it complements it. A proof typically covers a slice of the system, e.g. the core logic of a library. Everything outside that slice (I/O, dependencies treated as black boxes, the tools that build the model, the compiler, the hardware) stays in the *trusted computing base* (TCB): the parts we trust rather than prove. Tests, fuzzing and audits exercise the system end to end, TCB included, which is exactly where they complement the proofs.

![A code base where most functions are proved correct while some, such as I/O and a hash function kept as a black box, are trusted, along with the toolchain and platform beneath them. Tests and audits run end to end through the whole stack.](/images/blog/fv-and-testing-in-practice.png)

Formal methods actually cover a spectrum of techniques, ranging from lightweight to heavyweight:

- **Type systems.** Every time the Rust compiler accepts your code, it has enforced a property of your program, e.g. that no reference outlives the data it points to. The properties are simple, but the checks are fully automatic.
- **Model checking.** Exhaustively exploring the states of a (finite or bounded) model of the system, e.g. to find a deadlock in a distributed protocol.
- **Automated deductive verification.** Annotating code with pre-conditions, post-conditions and invariants, and letting an SMT solver discharge the resulting proof obligations.
- **Interactive theorem proving.** Writing the specification and the proof in a *proof assistant* (Lean, Rocq, Isabelle, etc.), where a human (or, increasingly, a machine) guides the proof and a small trusted kernel checks it.

This post mostly focuses on the last category, which is the most expressive and the most demanding.

## How does formal verification work? A gist of type theory

Most modern proof assistants are built on some flavour of *type theory*. The core idea fits in one sentence, and it is one of the most beautiful ideas in computer science: **propositions are types, and proofs are programs** (the so-called [Curry-Howard correspondence](https://en.wikipedia.org/wiki/Curry%E2%80%93Howard_correspondence)).

What this means is that a logical statement can be encoded as a type, and a proof of that statement is simply a program (a "term") of that type. Proving a theorem becomes writing a program that type-checks. Nothing more.

A few examples make this concrete:

- A proof of $A \to B$ ("$A$ implies $B$") is a function that takes a proof of $A$ and returns a proof of $B$.
- A proof of $A \wedge B$ ("$A$ and $B$") is a pair made of a proof of $A$ and a proof of $B$.
- A proof of $\forall x, P(x)$ is a function that, given any $x$, returns a proof of $P(x)$.
- `False` is a type with no inhabitants: there is no way to construct a proof of it (at least, there should not be, more on that below).

**Example.** Let's prove that conjunction is commutative, i.e. that $A \wedge B$ implies $B \wedge A$. In Lean:

```lean
theorem and_swap (A B : Prop) : A ∧ B → B ∧ A :=
  fun ⟨ha, hb⟩ => ⟨hb, ha⟩
```

The statement after the colon is a type. The proof after `:=` is a function that takes a pair (a proof `ha` of `A` and a proof `hb` of `B`) and returns the swapped pair. If you have ever written a `swap` function on tuples, you have, in a sense, already proved this theorem.

Modern proof assistants go one step further and use *dependent types*, i.e. types that can depend on values. This lets us state rich properties directly in types: the type of vectors of length `n`, the type of natural numbers smaller than `k`, or the type of "lists together with a proof that they are sorted". Lean and Rocq are based on dependent type theories (variants of the [Calculus of Inductive Constructions](https://en.wikipedia.org/wiki/Calculus_of_constructions)), while Isabelle/HOL is based on (simply typed) higher-order logic, which is less expressive in its types but extremely well automated.

### Why does this all work?

Here is the key insight: **checking a proof is type-checking a term**. Type-checking is a mechanical procedure that can be implemented in a small program, called the *kernel*. The kernel is the only part of the proof assistant that needs to be trusted. Everything else (the parser, the [elaborator](https://inria.hal.science/hal-05706444/document), the user interface, the automation, the AI writing the proof) can be buggy, clever, or adversarial: whatever it produces is re-checked by the kernel.

This design principle is sometimes called the [*de Bruijn criterion*](https://en.wikipedia.org/wiki/De_Bruijn_criterion), and it is what makes proof assistants so well suited to automation. In practice, nobody writes proof terms by hand for real-world statements. Instead, we write [*tactic*](https://lean-lang.org/theorem_proving_in_lean4/Tactics/) scripts, i.e. small programs that search for and build the proof term for us. Tactics can be as sophisticated as we like, precisely because we do not need to trust them.

## How formal verification works on real software

So far, we have proved toy logical statements. How does this help with software? The workflow is, in essence, always the same: define the program, state the property, prove it.

**Example.** Consider a (very) simple function that returns the larger of two natural numbers:

```lean
def myMax (a b : Nat) : Nat :=
  if a ≤ b then b else a

theorem myMax_ge_left (a b : Nat) : a ≤ myMax a b := by
  unfold myMax
  split <;> omega
```

Here, the proof is a tactic script: we unfold the definition, split on the two branches of the `if`, and let the `omega` decision procedure (which handles linear arithmetic over integers and naturals) close each case. The kernel then checks the term that these tactics produced. Similarly, we would prove that `myMax a b` is greater than or equal to `b`, and that it is equal to one of `a` or `b`. Together, these three theorems form a complete specification of `myMax`.

Real verification efforts are, of course, much larger. The proof of the [seL4](https://sel4.systems/) microkernel (in Isabelle/HOL) and the [CompCert](https://compcert.org/) C compiler (in Rocq) each represent years of work and tens to hundreds of thousands of lines of proof. But they deliver something no test suite can. In fact, when researchers fuzzed C compilers at scale with [Csmith](https://users.cs.utah.edu/~regehr/papers/pldi11-preprint.pdf), they found bugs in every compiler they tested, but none in the verified parts of CompCert.

### Connecting proofs to real code

In the example above, `myMax` is written in Lean, not in the language the production system is written in. This is the crux of software verification: **the proof is about a *model*, and we need some assurance that the model faithfully captures the code we actually ship.**

![The code is modelled in Lean and the specification is formalised in Lean; a kernel-checked proof shows the two are equivalent.](/images/blog/model-vs-spec.png)

There are a few ways to get there:

- **Write the code in the proof assistant**, prove it correct, and *extract* executable code from it (e.g. Rocq's extraction to OCaml, which is how CompCert is built).
- **Write the code in a verification-aware language** (e.g. Dafny or F\*, which compile to mainstream languages, or Verus, which verifies annotated Rust directly).
- **Translate existing code into the proof assistant.** For instance, [Charon](https://github.com/AeneasVerif/charon) and [Aeneas](https://github.com/AeneasVerif/aeneas) translate Rust into a pure, functional model in Lean, on which we can then state and prove properties. Our open-source tool [Keal](/services/formal-verification/keal/) builds a verification project around this pipeline (see how it [compares with Google's Anneal](/blog/anneal-vs-keal-rust-formal-verification/)), and we use this approach for the [formal verification of Solana's zk-sdk](/services/formal-verification/solana-zk-sdk/). Similarly, [hax](https://github.com/cryspen/hax) translates Rust into backends such as F\* and Rocq.

Translating the code with a tool, rather than writing the model by hand, keeps the model close to what the code actually does, and lets it be regenerated when the code changes. Each approach moves the trust boundary to a different place, which brings us to an important point: **a formal proof is only ever as good as the assumptions it rests on.** We will come back to this in the gotchas section.

## AI and formal verification: what can be automated (and what cannot)?

Writing proofs has historically been the bottleneck of formal verification. Proof engineering is slow, requires rare expertise, and the effort is often several times larger than writing the code itself (especially when the verified code changes due to the usual software development cycles / releases). This is precisely where AI is changing the picture.

### Why proof assistants and AI are a good match

LLMs are notorious for producing plausible-sounding nonsense. In most settings, this is a serious problem, because a human has to review the output. Proof assistants turn this weakness into a non-issue: the kernel does not care how convincing a proof *looks*, it only accepts proofs that are correct. As such, an AI can try, fail, read the error message, and try again, with a perfectly reliable judge in the loop. Martin Kleppmann made this point well when he [predicted](https://martin.kleppmann.com/2025/12/08/ai-formal-verification.html) that AI will make formal verification go mainstream: if AI can prove that the code it generates is correct, we no longer need to review it by hand.

The progress has been striking. Specialised provers (e.g. the DeepSeek-Prover, Kimina-Prover, Goedel-Prover and Seed-Prover families) have been trained to write Lean proofs and reach state-of-the-art results on mathematical benchmarks, and frontier general-purpose models have closed much of the gap. Research on [*vericoding*](https://arxiv.org/abs/2509.22908) (generating code together with a machine-checked proof that it meets a specification) is moving fast too.

In [our formal verification work](/services/formal-verification/), the following is now largely automatable:

- **Routine proof obligations.** Arithmetic side conditions, case analyses, unfolding definitions, inductions with an obvious structure, etc.
- **Proof repair.** Fixing proofs that broke after a definition changed, which is a large share of the maintenance cost of any verification project.
- **Library search.** Finding the lemma in a large library (e.g. [Mathlib](https://github.com/leanprover-community/mathlib4)) that closes the current goal.
- **Translation.** Turning a well-structured pen-and-paper argument into a formal proof sketch, and filling in the details.
- **Boilerplate.** Writing the supporting definitions and lemmas around a well-specified core.

### What still needs a human in the loop

Here is the catch. The kernel guarantees that the proof proves the theorem. **It says nothing about whether the theorem is the right one.** Hence, the parts of the work that are about *meaning* rather than *mechanics* still need expert humans:

- **Writing the specification.** Deciding what "correct" means is a modelling and security question, not a proof-search problem. An AI asked to make a proof go through will happily prove a weaker statement, or exploit a loose specification. Researchers have observed exactly this kind of [*specification hacking*](https://arxiv.org/abs/2605.30914) when training models to generate verified programs.
- **Choosing the model and the trust boundary.** Every project builds on dependencies, so a line has to be drawn: what is modelled, and what is abstracted away as a black box? When verifying a Fiat-Shamir transform, for instance, is the hash function part of the model, or is it treated as a random oracle? Is the arithmetic modelled with unbounded integers or with 64-bit machine words? These choices determine what the final theorem actually means, and making them well takes domain expertise (e.g. in cryptography) as much as proof skills.
- **Auditing assumptions.** Every axiom, every admitted lemma and every trusted external component needs to be reviewed by someone who understands its consequences (see below, and our post on [auditing formal verification work](/blog/formal-verification-vs-security-audit/#auditing-formal-verification-work)).
- **Proof architecture.** For large developments, the hard part is designing the intermediate definitions and lemmas so that the proof is tractable and maintainable. Good abstractions are still a matter of taste and experience.
- **Adversarial review of the output.** Models trained with reinforcement learning against a proof checker will find any loophole that makes the checker say "yes". For example, a [study of Lean benchmarks](https://arxiv.org/abs/2606.29493) found that DeepSeek-Prover-V2 claimed proofs that relied on a (since fixed) Lean bug which let an incomplete proof pass without the usual warning.

All in all, AI is turning proof *writing* into a commodity, but proof *meaning* remains a human responsibility. This is good news: the expensive, mechanical part of the job is shrinking, and expert time (like our team's) can be spent where it matters most.

## The usual gotchas of formal verification

A proof checker gives an extremely strong guarantee, but a narrow one: *this* theorem follows from *these* assumptions. Most failures of formal verification in practice are not bugs in the kernel; they are problems with the theorem or the assumptions. Here are the ones to watch out for. For real-world cases and a review checklist, see [formal verification pitfalls](/blog/formal-verification-pitfalls/).

### 1. An unsound axiom proves everything

Proof assistants let you postulate facts without proof using axioms. This is useful (e.g. to model a cryptographic assumption or an external library), but dangerous. If a set of axioms is inconsistent, i.e. if it allows you to derive `False`, then *every* statement becomes provable (this is the [principle of explosion](https://en.wikipedia.org/wiki/Principle_of_explosion), *ex falso quodlibet*).

**Example.** Here is a blatantly wrong axiom, and a "proof" of any proposition whatsoever:

```lean
axiom oops : ∀ n : Nat, n = n + 1

theorem anything (P : Prop) : P :=
  absurd (oops 0) (by decide)

#print axioms anything  -- 'anything' depends on axioms: [oops]
```

Nobody would write `oops` on purpose. The problem is that inconsistent axioms are rarely this obvious. Consider a verification project that models a hash function as `hash : ByteArray → UInt256` and, to simplify proofs, assumes it is injective (i.e. collision-free). This sounds like a reasonable model of collision resistance, but it is *false*: there are more byte arrays than 256-bit values, so by the pigeonhole principle collisions must exist. From such an axiom, one can derive `False`, and from `False`, anything. Every theorem that depends on this axiom becomes meaningless, yet everything still compiles and the proof checker happily accepts it.

The same applies to the foundations themselves: naively assuming that `Type` is a member of itself, for instance, leads to a paradox ([Girard's paradox](https://en.wikipedia.org/wiki/System_U#Girard's_paradox)) and an inconsistent system. Hence:

- Keep axioms to an absolute minimum, and review each one as you would review a security-critical line of code.
- Model cryptographic assumptions *computationally* or as explicit hypotheses of the theorems that need them, rather than as global axioms that "cannot fail".
- Systematically check the axioms each top-level theorem depends on (`#print axioms` in Lean). In Lean, the standard ones are `propext`, `Quot.sound` and `Classical.choice`; anything else deserves scrutiny.

### 2. Unfinished and over-trusting proofs

Every proof assistant has an escape hatch to postpone a proof: `sorry` in Lean, `Admitted` in Rocq, `sorry` in Isabelle. These are essential during development and fatal if they survive to the end. Similarly, some tactics trade trust for speed. For instance, Lean's `native_decide` evaluates a decision procedure with the compiler rather than the kernel, which adds the compiler (and an extra axiom) to the trusted base.

When proofs are produced by AI, it is good practice to check them with tooling that does not rely on the same front-end that produced them: re-check the compiled proofs outside the editor session that produced them (e.g. with `lean4checker`, or the stricter `comparator`), restrict the allowed axioms, and disallow unsafe tactics such as `native_decide`.

### 3. Proving the wrong theorem

This is the most common and the most insidious failure. A few classic variants:

- **Vacuous hypotheses.** A theorem of the form "if $H$ then $P$" is [trivially true](https://en.wikipedia.org/wiki/Vacuous_truth) when $H$ can never hold. If a hypothesis is accidentally contradictory (e.g. requiring a natural number to be negative), the theorem proves nothing.
- **A specification that is too weak.** "The function returns a sorted list" is satisfied by a function that always returns the empty list. The specification must also say that the output is a permutation of the input.
- **A specification that is subtly different.** E.g. proving a property about unbounded integers when the code uses 64-bit arithmetic, or proving that a zero-knowledge proof system is *complete* when the security-critical property is that it is *sound*.

Some useful sanity checks: prove that the hypotheses are satisfiable (exhibit an example), prove the specification fails on known-bad implementations, and have someone who did not write the proof read the statement (and only the statement) carefully.

### 4. The gap between the model and the code

A theorem about a model is a theorem about the code **only if the model is faithful.** Translation tools may not support every language feature, may model some library functions as opaque axioms, or may themselves have bugs. Beyond the model, there is the compiler, the runtime, the hardware, and side-channels (e.g. timing), which most functional correctness proofs simply do not talk about. For instance, a proof about Rust source code says nothing about the binary or bytecode the compiler produces from it: a compiler bug can make the program that runs differ from the program that was proved in unexpected ways. Even the proof checker's kernel is part of the TCB, and kernels have had soundness bugs too.

There is always a trusted computing base. None of this makes verification less valuable, but it means a serious verification report should state **precisely** what is trusted, what is modelled, and what is out of scope.

### 5. Termination and partiality

In the logic of a proof assistant, every function must be total: if a non-terminating function were allowed, one could "prove" anything by appealing to its non-existent output. Proof assistants therefore require you to prove that recursive definitions terminate, or treat non-terminating ones as opaque. In Lean, for instance, functions marked `partial` are executable but [cannot be unfolded in proofs](https://lean-lang.org/doc/reference/latest/Definitions/Recursive-Definitions/#partial-functions).

## A short tour of formal verification tools

There is no single best tool. The right choice depends on what you verify, how much automation you need, and which language your code is written in. Here is a non-exhaustive summary.

| Tool | Foundation | Typical use |
| :--- | :--- | :--- |
| [Lean 4](https://lean-lang.org/) | Dependent type theory | Mathematics (Mathlib), program verification, AI-assisted proving; also a general-purpose programming language |
| [Rocq](https://rocq-prover.org/) (formerly Coq) | Calculus of Inductive Constructions | Verified compilers (CompCert), program logics (Iris), verified cryptographic code (Fiat Cryptography) |
| [Isabelle/HOL](https://isabelle.in.tum.de/) | Higher-order logic | Operating systems (seL4), strong automation via Sledgehammer |
| [Agda](https://github.com/agda/agda) | Dependent type theory | Dependently typed programming, research in type theory |
| [HOL4](https://hol-theorem-prover.org/) / HOL Light | Higher-order logic | Verified compilers (CakeML), formalised mathematics |
| [F\*](https://fstar-lang.org/) | Dependent types + SMT | Verified cryptography (HACL\*), protocol implementations |
| [Dafny](https://dafny.org/) / [Verus](https://github.com/verus-lang/verus) | Auto-active verification (SMT) | Verified programs with pre/post-conditions and invariants; Verus targets Rust |
| [TLA+](https://lamport.azurewebsites.net/tla/tla.html) | Set theory + temporal logic | Designs of concurrent and distributed systems, with model checking |
| [Kani](https://github.com/model-checking/kani) | Bounded model checking | Checking Rust code (e.g. absence of panics, overflow, undefined behaviour) up to a bound |

A few remarks:

- **Lean** has become the centre of gravity for AI-assisted proving: its small trusted kernel, its large mathematical library and its tooling make it a natural target for LLMs. Combined with the Charon/Aeneas toolchain, it can also be used to reason about real Rust code.
- **Rocq** is the historical heavyweight of program verification. The Coq Proof Assistant was renamed The Rocq Prover with version 9.0 in March 2025, so expect to see both names in the literature.
- **Isabelle/HOL** trades some expressiveness in its types for outstanding automation, which is part of why it carried projects as large as seL4.
- **SMT-based tools** (Dafny, Verus, F\*) are often the most productive option for verifying "ordinary" code, at the cost of a larger trusted base (the SMT solver) and proofs that can be brittle when the solver's heuristics change.
- **Model checkers** (TLA+, Kani) give push-button answers on bounded problems and are excellent at finding bugs early, before investing in full proofs.

## Conclusion

Formal verification adds "we proved it" to "we tested it". Thanks to the Curry-Howard correspondence, proving a theorem becomes writing a program that type-checks, and a small trusted kernel can mechanically check proofs no matter who (or what) wrote them. This is exactly why AI and proof assistants are such a good match: the AI can propose, and the kernel disposes.

To recap:

- A verification effort needs a model, a specification, a proof and a checker. Only the last one is fully mechanical.
- AI can increasingly automate proof *writing*: routine obligations, proof repair, library search and boilerplate.
- Humans remain essential for proof *meaning*: writing the specification, choosing the model and trust boundary, auditing axioms, and adversarially reviewing what the AI produced.
- The usual gotchas are inconsistent axioms, leftover `sorry`s and over-trusting tactics, proving the wrong theorem, the gap between model and code, and non-termination.
- There is always a trusted computing base (the compiler, the translation tools, the kernel itself), and tests and audits remain the way to cover it. For how the two fit together, see [formal verification or security audit?](/blog/formal-verification-vs-security-audit/)
- Lean, Rocq and Isabelle/HOL dominate interactive proving; SMT-based tools and model checkers fill the rest of the spectrum.

Done carefully, formal verification is the strongest assurance one can get that code does what it should. It does not make failure impossible, but it makes it extremely unlikely. All in all, a proof is only as good as the question it answers. The kernel checks the answer; it is still on us to ask the right question.

:::cta /contact-us/ Get in touch
**Interested in formally verifying a cryptographic protocol, a zero-knowledge circuit or consensus-critical code?** See our [formal verification services](/services/formal-verification/), or tell us about your project.
:::
