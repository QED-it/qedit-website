---
title: "Post-quantum cryptography without the panic: what a quantum computer actually breaks"
description: "Not all cryptography falls to a quantum computer. What it breaks and what it does not, why key exchange is the weak link, the size and speed cost of post-quantum schemes, and how to plan a proportionate migration."
date: "2026-12-01"
authors: ["Antoine Rondelet"]
topics: ["Post-quantum cryptography"]
---

Whenever a headline announces that cryptography is broken, it is usually missing some nuance. Sometimes, a real result comes out showing that a specific curve, scheme or parameter set is weaker than we thought. That is news, and it deserves attention. But "cryptography is broken" is never the right way to think about it.

The same goes for quantum computers. A large enough quantum computer would break some cryptographic assumptions, not cryptography as a whole. Which assumptions, and which security properties rest on them, is exactly what you need to know to plan a post-quantum migration. In this post, I go back to a few pieces of nuance that are often lost in the noise:

1. Security guarantees come in two flavours, computational and information-theoretic, and a quantum computer only threatens the first.
2. Public-key cryptography is the weak link of most systems, even those that encrypt data with quantum-safe symmetric ciphers.
3. Post-quantum security is not free. Post-quantum schemes trade size and speed for security, and every system weighs these differently.
4. A good migration is proportionate and not rushed. Swapping a scheme that did not need swapping only adds cost and risk.

:::info
**Important note.** This post favours intuition over rigour. For a closer look at the problems that post-quantum schemes are built on, and why we believe they resist quantum attacks, see our upcoming primer on post-quantum cryptography.
:::

## What a quantum computer actually breaks

Two quantum algorithms matter for cryptography.

**Shor's algorithm** (1994) factors integers and computes discrete logarithms in polynomial time. This breaks the hardness assumptions behind most of the public-key cryptography deployed today:

- RSA (factoring),
- Diffie-Hellman and DSA (discrete logarithm over finite fields),
- ECDH, ECDSA and EdDSA (discrete logarithm over elliptic curves),
- pairing-based cryptography (BLS signatures, KZG commitments, many zk-SNARKs).

**Grover's algorithm** (1996) speeds up brute-force search quadratically. Searching through $2^{n}$ keys takes roughly $2^{n/2}$ quantum steps. In practice, this means symmetric primitives lose about half their security level, which is fixed by using larger parameters: AES-256 and SHA-256 remain comfortably secure.

So the picture is lopsided. Symmetric cryptography survives with a parameter bump. Public-key cryptography based on factoring and discrete logarithms does not survive at all, at any parameter size.

| Primitive | Example | Quantum impact |
| :--- | :--- | :--- |
| Symmetric encryption | AES-256 | Grover: security roughly halved, still secure |
| Hash functions | SHA-256, SHA-3 | Grover and collision search: still secure at standard sizes |
| Key exchange | ECDH, X25519, RSA key transport | Shor: broken |
| Signatures | ECDSA, EdDSA, RSA | Shor: broken |
| Pairing-based schemes | BLS, KZG, Groth16 | Shor: broken (but see below) |

The last line needs a closer look, because "broken" hides an important distinction.

## Computational vs information-theoretic security

A security guarantee is **computational** when it holds against adversaries with bounded resources, under the assumption that some problem is hard. RSA is secure only as long as factoring large integers is infeasible. If someone finds a fast way to factor, the guarantee disappears.

A guarantee is **information-theoretic** (also called statistical or perfect, depending on the details) when it holds against adversaries with *unbounded* computing power. No hardness assumption is involved: the information an attacker needs is simply not there. The one-time pad and Shamir secret sharing are classic examples.

A quantum computer is a very powerful computer, but it is still a computer. It can break computational assumptions. It cannot break information-theoretic guarantees.

### Example: Pedersen commitments

Pedersen commitments are a good illustration, because they mix both flavours in the same scheme.

Let $G$ be a group of prime order $p$ (for example, points on an elliptic curve), and let $g$ and $h$ be two generators such that nobody knows the discrete logarithm of $h$ in base $g$. To commit to a message $m$, pick a random $r$ and publish

$$C = g^m h^r.$$

A commitment scheme should be **hiding** (the commitment reveals nothing about $m$) and **binding** (the committer cannot later open $C$ to a different message).

- **Pedersen commitments are perfectly hiding.** Since $r$ is uniformly random, $h^r$ is a uniformly random group element, and so is $C$, whatever the value of $m$. Every message is equally consistent with a given commitment. Even an adversary with infinite computing power learns nothing about $m$.
- **Pedersen commitments are only computationally binding.** Suppose a committer can open $C$ in two ways, $(m, r)$ and $(m', r')$ with $m \neq m'$. Then $g^m h^r = g^{m'} h^{r'}$, which gives $\log_g h = (m - m') / (r' - r)$. So breaking binding is as hard as computing a discrete logarithm.

Now bring in a quantum adversary. With Shor's algorithm, they compute $\alpha = \log_g h$. From there, given any commitment $C$ with opening $(m, r)$, they can open it to any other message $m'$ by setting $r' = r + (m - m')/\alpha$. Binding is gone.

Hiding, however, is untouched. A commitment published today reveals nothing about its message, today or after a quantum computer is built.

This is not a corner case: it is a general trade-off. No commitment scheme can be both perfectly hiding and perfectly binding, so at least one of the two must rest on a computational assumption; Pedersen chooses binding. The same pattern appears in zero-knowledge proofs. Many SNARKs, such as Groth16, are *perfectly* zero-knowledge but only *computationally* sound. A quantum adversary could forge proofs of false statements, but could not extract the secrets hidden in proofs that were already published.

### Why this matters for planning

The question "is this system quantum-safe?" is too coarse. The useful question is "which property of this system rests on which assumption?". In the examples above:

- **Privacy** is information-theoretic, so data that was committed to or proven about in the past stays private.
- **Integrity** is computational, so the system must be migrated *before* a quantum adversary appears, otherwise they can forge commitments or proofs from that point on.

One caveat: this applies to the commitments and proofs themselves. Deployed systems often add computational components around them, for example by encrypting transaction details to their recipient with an elliptic-curve key exchange. That data can be recorded today and decrypted once a quantum computer exists (see Harvest now, decrypt later below).

These two answers lead to very different migration timelines. Treating them as the same risk leads either to panic or to complacency.

## Why public-key cryptography is the weak link

A common objection goes like this: "We encrypt our data with AES-256, and AES-256 is quantum-safe, so we are fine." Unfortunately, this misses how encryption is used in practice.

Symmetric encryption requires both parties to share a secret key. On the internet, parties who have never met cannot share a key in advance, so they *agree* on one using public-key cryptography. In a typical TLS connection:

1. The client and server run a key exchange, typically elliptic-curve Diffie-Hellman (ECDHE).
2. They derive symmetric session keys from the shared secret.
3. They encrypt the traffic with a symmetric cipher such as AES-256-GCM.

The symmetric cipher may be quantum-safe, but the session key is only as secret as the key exchange that produced it. An adversary who records the handshake and later breaks the elliptic-curve discrete logarithm recovers the shared secret, derives the session keys, and decrypts everything. The strength of AES-256 is irrelevant: the attacker never attacks it.

A chain is as strong as its weakest link, and in most systems the weakest link is public-key cryptography.

### Harvest now, decrypt later

This leads to the most important consequence for planning. An adversary does not need a quantum computer today to threaten today's data. They only need to record encrypted traffic now, and decrypt it once a quantum computer exists. This is known as *harvest now, decrypt later*.

So for **confidentiality**, the relevant date is not when a quantum computer is built. It is when that computer is built *minus* how long your data must remain secret. Medical records, state secrets, long-lived credentials and financial data can stay sensitive for decades.

Signatures are a different story. A forged signature only matters if it is accepted, so the threat starts when a quantum adversary exists, not before. The exception is long-lived trust: root certificates, firmware signing keys, and blockchain accounts whose public keys are visible on-chain all need to be migrated well before that point.

This is why key exchange is typically migrated first. Hybrid key exchange, which combines a classical scheme such as X25519 with a post-quantum one such as ML-KEM, is already deployed by major browsers and content delivery networks. If either scheme holds, the session key stays secret.

## There is no free lunch: security, speed and size

Every cryptographic scheme makes trade-offs, and post-quantum schemes make them very visible. The schemes we use today happen to sit in a sweet spot: an Ed25519 public key is 32 bytes, a signature is 64 bytes, and both signing and verifying are fast. Post-quantum schemes give up some of this to resist a quantum adversary, and most of the bill is paid in bytes.

| Scheme | Role | Public key (bytes) | Signature or ciphertext (bytes) |
| :--- | :--- | ---: | ---: |
| X25519 | Key exchange, classical | 32 | 32 |
| ML-KEM-768 | Key exchange, post-quantum | 1,184 | 1,088 |
| Ed25519 | Signature, classical | 32 | 64 |
| ML-DSA-44 | Signature, post-quantum | 1,312 | 2,420 |
| FN-DSA-512 (Falcon) | Signature, post-quantum | 897 | 666 |
| SLH-DSA-SHA2-128s | Signature, post-quantum | 32 | 7,856 |

In short, a post-quantum signature is one to two orders of magnitude larger than an Ed25519 one.

A useful way to think about it is a Venn diagram with three circles: *small* (keys, signatures and ciphertexts), *fast* (signing, verifying, encapsulating) and *conservative* (security resting on long-studied assumptions). Each scheme sits somewhere in this diagram:

![A Venn diagram of three properties: small, fast and conservative. ML-KEM and ML-DSA are fast, FN-DSA is small and fast, SLH-DSA is conservative. Only Ed25519, which is not post-quantum, sits at the intersection of all three.](/images/blog/pq-tradeoffs-venn.png)

- **ML-KEM and ML-DSA** are fast, with keys and signatures of a few kilobytes. Their security rests on structured lattices, which are well studied but younger than the assumptions they replace.
- **FN-DSA** (Falcon) is the most compact and is fast to verify. However, signing relies on floating-point arithmetic that is notoriously hard to implement in constant time, and its standard (FIPS 206) is not yet finalised.
- **SLH-DSA** only relies on the security of a hash function, which is the most conservative assumption available. The price is large signatures and slow signing.

And no post-quantum scheme sits where Ed25519 used to: in the middle. Hence, the right choice depends on what your system needs to maximise:

- **Blockchains** pay for every byte. Signatures sit in every transaction, are gossiped to every node and stored forever, so moving from 64-byte to multi-kilobyte signatures changes block sizes, fees and throughput.
- **Payment and banking systems** care about latency and throughput, with thousands of signatures per second, often produced by hardware security modules that come with their own constraints.
- **Long-lived roots of trust**, such as firmware signing keys and root certificates, sign rarely but must stay secure for decades. Large but conservative signatures are a reasonable price there.
- **Constrained devices** have little memory and bandwidth, which can rule out some schemes altogether.

All in all, understand your use case and what you need to optimise for before picking a scheme.

## How to approach a post-quantum migration

### Act proportionately

A poorly crafted threat model leads to a disproportionate response. Swapping a scheme that did not need swapping does not make a system more secure: it makes it bigger, slower, and exposed to new code, which is where new vulnerabilities come from.

Every change in a migration should be justified by a property that is actually at risk.

### Do not rush

Rushing a migration is the best recipe for this kind of overreaction, and for mistakes along the way. Post-quantum implementations are young. In late 2023, [KyberSlash](https://kyberslash.cr.yp.to/) showed that several Kyber implementations, including the official reference code, leaked secret keys through the timing of division instructions. These were patched quickly, but they are a reminder that a scheme is only as secure as its implementation. Schemes themselves can fall too: SIKE, a candidate in NIST's standardisation process, was broken in 2022 by a [classical attack](https://eprint.iacr.org/2022/975) that recovers its keys in minutes on a single CPU core.

Picking an immature or unaudited library to tick a box can leave a system less secure than it was before the migration. A careful assessment comes first, and it is what makes the migration both proportionate and safe.

### A simple method

The nuance above translates into a simple method:

- **Inventory your cryptography.** Know where public-key cryptography is used, including in dependencies, protocols and hardware.
- **Classify each use by the property it protects.** Confidentiality of long-lived data? Integrity? Authentication? Is the guarantee computational or information-theoretic?
- **Know your constraints.** Bandwidth, latency, throughput, storage and hardware decide which schemes are viable for each use.
- **Prioritise by exposure.** Key exchange protecting long-lived secrets comes first, because of harvest now, decrypt later. Long-lived signing keys come next.
- **Prefer hybrids during the transition.** Combining classical and post-quantum schemes protects you against a break in either one, including a break in the newer, less studied scheme.
- **Build for agility.** Post-quantum schemes are young, and some candidates have already fallen. Make sure every primitive can be replaced without redesigning the system.

## Conclusion

A quantum computer breaks hardness assumptions, not cryptography as a whole. To recap:

- Shor's algorithm breaks factoring and discrete logarithms, and with them most deployed public-key cryptography. Grover's algorithm only weakens symmetric cryptography, which larger parameters fix.
- Information-theoretic guarantees, such as the hiding property of Pedersen commitments or the zero-knowledge property of Groth16, survive any adversary, quantum or not. Computational guarantees, such as binding or soundness, do not.
- Symmetric encryption is only as secure as the key exchange that produced its key. Recorded traffic can be decrypted later, so key exchange is the first thing to migrate.
- Post-quantum schemes trade size and speed for security. Pick them according to what your system needs to maximise.
- Migrate proportionately and carefully: what does not need to change should not change, and what does needs well-reviewed implementations, audited or [formally verified](/blog/what-is-formal-verification/).
- Plan by property and by assumption, not by headline.

All in all, the right response to "cryptography is broken" is a question: which assumption, and which property depends on it?

:::cta /contact-us/ Get in touch
**Preparing your systems for quantum adversaries?** We help teams assess what a quantum computer would actually break in their systems, [audit their cryptography](/services/audits/), and plan a [migration to post-quantum cryptography](/services/protocol-design/) that is proportionate to the risk. We have worked on systems where bandwidth and speed are critical, from banking infrastructure to blockchains, so we know the right scheme depends on your use case. Tell us about your needs.
:::