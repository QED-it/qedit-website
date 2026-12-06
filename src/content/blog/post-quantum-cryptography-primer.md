---
title: "A primer on post-quantum cryptography: why lattices resist quantum computers"
description: "Why do quantum computers break RSA and elliptic curves but not lattices? A primer on post-quantum hardness assumptions: LWE, SIS, structured lattices, hash-based, code-based, multivariate and isogeny-based cryptography."
date: "2026-12-06"
authors: ["Antoine Rondelet"]
---

A large enough quantum computer would break RSA and elliptic-curve cryptography, but not the lattice-based schemes that NIST has standardised to replace them. Why is that? What makes some hard problems vulnerable to a quantum computer, and others not? And what do we mean when we call a scheme "quantum-safe", given that none of these problems has been proven hard?

In this post, I want to take a step back and look at these questions from the ground up. I will first go back to the complexity theory behind public-key cryptography, and explain what makes factoring and discrete logarithms vulnerable to Shor's algorithm. I will then look at the problems post-quantum cryptography is built on instead, and give a glimpse of why lattice problems in particular are believed to resist quantum attacks. Finally, I will close with a short tour of the other families: hash-based, code-based, multivariate and isogeny-based cryptography.

:::info
**Important note.** This post favours intuition over rigour. Many definitions are simplified and many results are omitted. For the bigger picture of what a quantum computer does and does not break, start with [post-quantum cryptography without the panic](/blog/post-quantum-cryptography-without-the-panic/).
:::

**Prerequisites.** Some familiarity with modular arithmetic and vectors helps. No knowledge of quantum computing is assumed.

## Easy and hard: the complexity theory behind public-key cryptography

Public-key cryptography rests on an asymmetry: some computations must be easy, and others must be hard. Theoretical computer science gives us the vocabulary to make this precise.

- **P** is the class of problems that can be solved in polynomial time. Informally, these are the "easy" problems: their running time grows reasonably with the size of the input.
- **NP** is the class of problems whose solutions can be *checked* in polynomial time. Given a candidate solution, you can quickly tell whether it is correct, even if finding it may be much harder.

Every problem in P is also in NP: if you can solve a problem quickly, you can certainly check a solution quickly. The famous open question is whether the converse holds, i.e. whether every problem whose solutions are easy to check is also easy to solve. The community broadly believes that it does not, that is, that **P ≠ NP**.

Public-key cryptography is built on this belief. In an encryption scheme, everything the honest parties do is easy: generating keys, encrypting, and decrypting *with* the secret key all run in polynomial time. The attacker's task, decrypting *without* the key or recovering the key from the public key, is an NP problem: given a candidate key, it is easy to check whether it is the right one. If P were equal to NP, the attacker's task would be easy too, and public-key cryptography as we know it could not exist.

The same pattern underlies proof systems such as zk-SNARKs. The statement being proven is an NP statement: "I know a witness $w$ such that $C(x, w)$ holds". With the witness in hand, generating a proof is easy, and verifying it is easy, often very fast. Without a valid witness, finding one should be hard, and producing a convincing proof anyway should be infeasible. That is what soundness means in practice.

Two clarifications keep this intuition honest:

- **P ≠ NP is necessary, but not sufficient.** It only guarantees that *some* instances of *some* problems are hard. Cryptography needs more: problems that are hard on *random* instances (since keys are generated at random), with a trapdoor that makes them easy for whoever holds the secret key. This is why cryptographers study specific assumptions, such as the hardness of factoring, rather than relying on P ≠ NP alone.
- **Factoring is not believed to be one of the "hardest" problems in NP.** It is in NP, but it is not believed to be NP-complete. It sits in a grey zone: no classical polynomial-time algorithm is known, yet it has more structure than the hardest NP problems.

Quantum computers come with their own notion of "easy". **BQP** is the class of problems a quantum computer can solve in polynomial time (with a small probability of error). It contains P, and it is believed to contain some problems outside P.

This is where Shor's algorithm comes in. It shows that factoring and discrete logarithms are in BQP. Intuitively, in the quantum world, these problems **move into the class of easy problems**, and the asymmetry that RSA and elliptic-curve cryptography rely on disappears. The attacker's task becomes as easy as the honest parties' tasks.

Importantly, quantum computers are *not* believed to solve NP-complete problems efficiently. Shor's algorithm does not make everything easy: it exploits a very specific structure that factoring and discrete logarithms happen to have. Post-quantum cryptography is the search for problems that are believed to stay hard even for quantum computers. Let's look at what that structure is.

## Why factoring and discrete logarithms fall

Quantum computers are not uniformly faster computers. They are very good at a few specific tasks, and one of them is **finding hidden periods**.

Take factoring. Pick a random $a$ and look at the function $f(x) = a^x \bmod N$. This function is periodic: there is some $r$ such that $f(x + r) = f(x)$ for all $x$. Classically, finding $r$ for a large $N$ is as hard as factoring. But once you know $r$, a few lines of arithmetic usually reveal a factor of $N$. Shor's insight was that a quantum computer can find the period efficiently, using the *quantum Fourier transform*. Intuitively, it evaluates $f$ "in superposition" and makes the periodic structure interfere constructively, so that measuring the result reveals the period. The figure below walks through it on a toy example: factoring 15.

![Shor's algorithm on a toy example, factoring 15 with a = 7. The function 7^x mod 15 is evaluated on every x from 0 to 15 at once and repeats with period 4. Measuring f(x) = 4 leaves x = 2, 6, 10 and 14. The quantum Fourier transform makes amplitudes add up at 0, 4, 8 and 12 and cancel elsewhere. Measuring 12 gives 12/16 = 3/4, so r = 4, and the factors 3 and 5 follow.](/images/blog/shor-period-finding.png)

Discrete logarithms work the same way. Given $h = g^\alpha$, the function $f(a, b) = g^a h^{-b}$ is periodic in two dimensions, and its periods reveal $\alpha$. This holds whether the group is the integers modulo a prime or the points of an elliptic curve.

Both problems are instances of a more general problem: the **hidden subgroup problem** over *abelian* (commutative) groups. The quantum Fourier transform solves this problem efficiently. This is the root cause of the vulnerability: factoring and discrete logarithms have exactly the kind of clean, periodic, commutative structure that quantum computers exploit.

## What makes a problem "post-quantum"?

A post-quantum scheme is built on a problem for which **no efficient quantum algorithm is known**, despite serious effort. It is worth being honest about what this means:

- **It is not a proof.** We cannot prove that any of these problems is hard, even for classical computers. Doing so would, in particular, prove that P ≠ NP.
- **It is evidence.** The evidence comes from decades of failed attacks, from the absence of the periodic structure that Shor's algorithm exploits, and, in the best cases, from *reductions* showing that breaking the scheme is at least as hard as solving a well-studied problem.

This is why we say that these schemes are *plausibly* quantum-secure. The same caveat applies to RSA classically: we have never proven that factoring is hard, we have just failed to break it for a long time.

## Lattices in a nutshell

A **lattice** is a regular grid of points in $n$-dimensional space. Formally, given $n$ linearly independent vectors $b_1, \dots, b_n$ (a *basis*), the lattice is the set of all integer combinations

$$L = \{ x_1 b_1 + \dots + x_n b_n \;:\; x_1, \dots, x_n \in \mathbb{Z} \}.$$

The same lattice has many bases. A *good* basis is made of short, nearly orthogonal vectors. A *bad* basis is made of long, nearly parallel vectors. Both describe exactly the same points, but they are very different to work with.

Two problems are central:

- **Shortest Vector Problem (SVP).** Given a basis, find the shortest non-zero vector of the lattice.
- **Closest Vector Problem (CVP).** Given a basis and a target point, find the lattice point closest to the target.

With a good basis, approximate versions of these problems are easy. With a bad basis in high dimension (several hundred and more), the best known algorithms, classical or quantum, take time exponential in the dimension. Cryptography uses this asymmetry. Roughly speaking, a good basis acts as a secret key, and a bad basis of the same lattice acts as a public key.

A subtlety worth knowing: exact SVP is NP-hard (under randomised reductions), but cryptography relies on *approximate* versions, with approximation factors where the problem is not believed to be NP-hard. So, like all public-key cryptography, lattice cryptography needs P ≠ NP, but it does not follow from it. It rests on the more specific belief that these approximate problems are hard, for classical and quantum computers alike.

## The hardness assumptions: SIS and LWE

Lattice-based schemes are rarely built directly on SVP. Instead, they use two average-case problems that are easier to build cryptography from.

**Short Integer Solution (SIS).** Given a random matrix $A$ with entries modulo $q$, find a *short*, non-zero integer vector $z$ such that $A z = 0 \bmod q$. Without the shortness constraint, this is linear algebra. With it, the problem is hard. SIS is used for hash functions and signatures.

**Learning With Errors (LWE).** Given a random matrix $A$ and

$$b = A s + e \bmod q,$$

where $s$ is a secret vector and $e$ is a vector of small random "errors", recover $s$. Without the errors, Gaussian elimination solves this in a fraction of a second. With them, the problem becomes, as far as we know, very hard. LWE is used for encryption and key exchange.

What makes these assumptions special is a property most cryptographic assumptions lack: **worst-case to average-case reductions**. Ajtai (1996) showed for SIS, and Regev (2005) for LWE, that solving *random* instances of these problems is at least as hard as solving approximate lattice problems on *every* lattice, including the hardest ones. Regev's reduction is quantum, and later work made parts of it classical. In plain terms: to break a randomly generated key, you would need an algorithm that works against all lattices, a problem that has resisted decades of attacks.

## Why quantum computers do not seem to help

Here is the glimpse of an answer. It is not a proof, but it explains why experts are fairly confident.

**There is no period to find.** Shor's algorithm needs a clean periodic structure. In LWE, the small errors $e$ destroy any exact algebraic structure: the function you would want to analyse is only *approximately* periodic, and quantum Fourier sampling does not cope well with noise.

**The relevant hidden subgroup problem is non-abelian.** Regev showed in 2002 that certain lattice problems would become easy if we could solve the hidden subgroup problem over the *dihedral group*, the group of symmetries of a regular polygon. Unlike the abelian case behind factoring, the dihedral case has no known efficient quantum algorithm. The best one, due to Kuperberg, runs in subexponential time, and even that does not translate into an efficient attack on lattices.

**Quantum speedups on lattice algorithms are modest.** The best known algorithms for SVP (sieving and enumeration) gain only a small improvement in the exponent from quantum computers: roughly from $2^{0.292 n}$ classically to about $2^{0.26 n}$ with quantum search. That is a Grover-type gain, handled by choosing slightly larger parameters, not a Shor-type collapse.

## Structured lattices: efficiency at a price

Plain LWE needs large keys, since the matrix $A$ alone takes a lot of space. To make schemes practical, cryptographers use **structured lattices**: Ring-LWE and Module-LWE replace random matrices with polynomials in a ring such as $\mathbb{Z}_q[X]/(X^{n} + 1)$. A single polynomial describes a whole structured matrix, which shrinks keys and speeds up computation dramatically.

This is what NIST standardised. **ML-KEM** (formerly Kyber) for key encapsulation and **ML-DSA** (formerly Dilithium) for signatures are both based on Module-LWE and related module-lattice problems.

The price is extra algebraic structure, and structure is what attackers look for. This is not a theoretical worry. In 2016, quantum attacks were found on certain problems over *ideal* lattices, the most structured case, although they did not affect LWE-based schemes. In late 2026, a quasi-polynomial quantum algorithm was reported by Anthropic against some module-lattice problems over power-of-two cyclotomic rings. Its cost remains far beyond reach for deployed parameters, but it shows that structured lattices lose quantum security more quickly than we thought as parameters scale.

The takeaway is not that lattices are broken. It is that the structure that makes schemes efficient is also where new attacks come from, which is why diversity of assumptions matters.

## The other families

Lattices are not the only option. Each family rests on a different problem, and each has its own trade-offs.

**Hash-based signatures.** Their security reduces to properties of a hash function, such as collision resistance. This is the most conservative assumption available: if hash functions fall, much more than signatures is in trouble. Quantum computers only give generic speedups against hash functions. The price is large signatures. NIST standardised **SLH-DSA** (formerly SPHINCS+).

**Code-based cryptography.** Security rests on the hardness of decoding a random linear error-correcting code, studied since McEliece's scheme in 1978. Like LWE, the problem is about recovering a structured signal hidden by noise. Classic McEliece has huge public keys but a long track record. **HQC** was selected by NIST as an additional key encapsulation mechanism, based on different assumptions than ML-KEM.

**Multivariate cryptography.** Security rests on the difficulty of solving systems of quadratic equations over finite fields, a problem that is NP-hard in general. Schemes must hide a trapdoor inside the equations, and that is where they tend to break: Rainbow, a NIST finalist, was broken in 2022 by a classical attack that ran in a weekend on a laptop. Unbalanced Oil and Vinegar (UOV) schemes remain under consideration.

**Isogeny-based cryptography.** Security rests on the difficulty of finding a path of *isogenies* (structure-preserving maps) between two elliptic curves. This is the family that saw the most dramatic failure: SIKE, a NIST finalist, was broken in 2022 by a *classical* attack that recovered keys in about an hour on a laptop. The attack exploited extra information that SIKE published, not the core isogeny problem itself, and other isogeny schemes survive, notably the very compact **SQIsign** signature. Some isogeny schemes based on commutative group actions, such as CSIDH, face a subexponential quantum attack, once again via Kuperberg's algorithm, which forces larger parameters.

The last two examples carry an important lesson: a "post-quantum" scheme can fall to a classical attack. Post-quantum security is not a property of a family. It is a property of a specific scheme, with specific parameters, that has survived scrutiny.

## Summary

| Family | Hard problem | Examples | Main trade-off |
| :--- | :--- | :--- | :--- |
| Lattices | SIS, LWE, Module-LWE | ML-KEM, ML-DSA, FN-DSA (Falcon) | Efficient; structured variants carry extra algebraic structure |
| Hash-based | Hash function security | SLH-DSA | Most conservative; large signatures |
| Code-based | Decoding random linear codes | Classic McEliece, HQC | Long track record; large keys |
| Multivariate | Solving quadratic systems | UOV | Small signatures; history of broken trapdoors |
| Isogenies | Finding isogenies between curves | SQIsign | Very compact; young, SIKE broken in 2022 |

## Conclusion

Quantum computers do not break hard problems in general. They break problems with a very specific structure. To recap:

- Public-key cryptography relies on an asymmetry between easy computations (in P) for honest parties and hard ones for attackers, which requires P ≠ NP and specific hardness assumptions on top.
- Shor's algorithm puts factoring and discrete logarithms in BQP: for a quantum computer, they become easy, and the asymmetry disappears.
- Shor's algorithm works because factoring and discrete logarithms are abelian hidden subgroup problems, which the quantum Fourier transform solves efficiently.
- Post-quantum schemes are built on problems where no such structure is known, and where decades of attacks, classical and quantum, have failed. This is evidence, not proof.
- For lattices, the evidence is unusually strong: worst-case to average-case reductions, noise that destroys exploitable periodicity, a connection to a *non-abelian* hidden subgroup problem with no efficient quantum algorithm, and only modest quantum speedups on the best attacks.
- Structured lattices trade some of that confidence for efficiency, which is why hybrids, conservative parameters and diverse assumptions remain good practice.
- Post-quantum security belongs to schemes and parameters, not families. SIKE and Rainbow are reminders that new schemes can fail, sometimes classically.

All in all, "quantum-safe" is shorthand for "we know why the obvious quantum attacks do not apply, and we have tried hard to find others". That is a strong statement, but it is a different statement from "proven secure", and the difference is exactly why crypto-agility matters.

:::cta /contact-us/ Get in touch
**Planning a migration to post-quantum cryptography, or designing a protocol that needs to stay secure in the long run?** We can [audit your cryptography](/services/audits/), help you choose schemes and parameters, or [formally verify](/services/formal-verification/) your implementation. Tell us about your project.
:::