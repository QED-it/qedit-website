---
title: "Post-quantum encryption for Zcash: NTRU vs Kyber (ML-KEM) in zero-knowledge circuits"
description: "How NTRU and Kyber (ML-KEM) compare for post-quantum encryption of Zcash transaction data, and what each costs inside a zero-knowledge circuit such as Halo2."
date: "2024-09-30"
updated: "2026-12-27"
authors: ["Antoine Rondelet"]
topics: ["Post-quantum cryptography", "Zero-knowledge proofs"]
---

This document investigates the best candidates for post-quantum encryption and key exchange in Zcash. More specifically, we look at the best quantum secure encryption schemes to encrypt the data to be stored on Zcash (e.g. transaction payloads).

:::info
**About this post.** I wrote this post in September 2024 as an internal R&D draft. Its aim was to start the conversation around post-quantum encryption in Zcash. This document does **not** serve as a recommendation or a formal proposal. We are publishing it as it was written, to share our early work on post-quantum encryption for Zcash. Some things have changed since: notes marked "Update (December 2026)" flag them, with sources. Everything else is the original text.
:::

In this document, we also look at post-quantum public-key encryption schemes that could be used within an arithmetic circuit. These will be used as building blocks for a post-quantum verifiable encryption protocol to e.g. prove predicates on encrypted transaction payloads and to prove the messages are correctly encrypted. Given our focus on verifiability, "performance" in the document, will refer to arithmetic circuit computation, not "native" (e.g. CPU/GPU) performance.

## Post-quantum encryption candidates: Kyber (ML-KEM), NTRU and Classic McEliece

Below, we look at the PKE schemes used in several well known quantum-secure KEMs.

| Scheme | Reference | SK (bytes, KEM) | PK (bytes) | Ct (bytes) | Security level |
| ------ | --------- | ---------- | ---------- | ---------- | -------------- |
| Kyber-512$^{\dagger}$ (n = 256, modulus q = 3329) | [pq-crystals.org](https://pq-crystals.org/kyber/) (see also [here](https://pq-crystals.org/kyber/data/kyber-specification-round3-20210131.pdf) for the parameter sets) | 1632 | 800 | 768 | 128 bits (see [here](https://csrc.nist.gov/csrc/media/Projects/post-quantum-cryptography/documents/faq/Kyber-512-FAQ.pdf)), although caveats about this security claim are shared [here](https://blog.cr.yp.to/20231125-kyber.html). See Table 1 page 11 [here](https://pq-crystals.org/kyber/data/kyber-specification-round3-20210131.pdf) for details on parameter instantiation. |
| NTRU (ntruhps2048509, n=509, q=2048)\* | [ntru.org](https://ntru.org/) | 935 | 699 | 699 | Part of the recommended parameters (see Section 1.6 page 9). It has a security Category 1 relative to local models but misses a Category for non-local models. |
| NTRU (ntruhps4096821, n=821, q=4096)\* | [ntru.org](https://ntru.org/) | 1590 | 1230 | 1230 | - |
| Streamlined NTRU Prime (sntrup653) | [ntruprime.cr.yp.to](https://ntruprime.cr.yp.to/security.html) | 1518 | 994 | 897 | Category 1 (128-bit) - according to [this](https://ntruprime.cr.yp.to/warnings.html) sntrup has the least risks associated to the security analysis |
| Streamlined NTRU Prime (sntrup761) | [ntruprime.cr.yp.to](https://ntruprime.cr.yp.to/security.html) | 1763 | 1158 | 1039 | 128+ bits - used in established crypto libraries (e.g. [libgcrypt](https://git.gnupg.org/cgi-bin/gitweb.cgi?p=libgcrypt.git;a=commit;h=cf9923e1a59f2f535311f3676345d34e593ba108), [libssh (WIP)](https://gitlab.com/libssh/libssh-mirror/-/merge_requests/400), see [here](https://blog.josefsson.org/tag/openssh/) for more) |
| Classic McEliece | See [classic.mceliece.org](https://classic.mceliece.org/impl.html) for all instantiations | LARGE | VERY LARGE | SMALL | See all sizes for all parameters in the reference document. |

$^{\dagger}$ *Kyber is now usually replaced by ML-KEM. ML-KEM is the name given to the algorithm (in the [FIPS 203 standard](https://nvlpubs.nist.gov/nistpubs/fips/nist.fips.203.pdf)) derived from CRYSTALS-KYBER.*

:::info
**Update (December 2026):** FIPS 203 was published on August 13, 2024 and specifies three parameter sets, ML-KEM-512, ML-KEM-768 and ML-KEM-1024 ([NIST](https://csrc.nist.gov/pubs/fips/203/final)). In practice, deployments have settled on ML-KEM-768, usually in a hybrid with X25519. In March 2025, NIST also [selected HQC](https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption), a code-based KEM, as a backup to ML-KEM, based on different mathematics. NTRU and NTRU Prime were not standardized by NIST.
:::

*\* From: "NTRU: Algorithm Specifications And Supporting Documentation" (September 30, 2020) - the most recent archive on https://ntru.org/index.shtml (dated: 2020-10-16)*

:::info
**Update (December 2026): which NTRU parameters to use.** We asked this question on [Cryptography Stack Exchange](https://crypto.stackexchange.com/questions/112415/what-are-the-recommended-parameters-for-ntruencrypt). The accepted answer recommends the parameter sets of the third-round NIST submission, summarized in Section 1.6 (page 9) of the round-3 NTRU specification of September 30, 2020, available on [ntru.org](https://ntru.org/). They are not a standard, but NIST's [third-round report](https://nvlpubs.nist.gov/nistpubs/ir/2022/NIST.IR.8413-upd1.pdf) (pp. 48-49) assesses them as protecting against all known attacks, and NIST dropped NTRU after selecting Kyber, mostly for performance reasons rather than security. For a scheme endorsed by a standards body, the older IEEE P1363.1 NTRUEncrypt is an option, with parameter sets in [its 2008 draft](https://eprint.iacr.org/archive/2008/361/1219850119.pdf) (Table 15, p. 69). For NTRU Prime, the third-round parameter sets are also considered secure. NIST found its concrete security roughly comparable to the other lattice schemes, and was not convinced that its unusual ring gives it a security advantage (pp. 49-50).
:::

As we can see from the table summary, two main encryption families emerge as promising post-quantum candidates for provable encryption: NTRU-type schemes and Kyber. These two categories of schemes are secure against quantum adversaries (to the best of our knowledge), can be instantiated with different parameter sets to target different security levels, and have moderate key and ciphertexts sizes.

Additionally, NTRU constructions and Kyber-512 have undergone significant review and cryptanalysis by the community through their NIST submissions. NIST standardized Kyber-512 (aka ML-KEM-512), and both Kyber and NTRU schemes are starting to be rolled out in production by reputable projects and organizations (e.g. [Cloudflare rolling out support for X25519+Kyber](https://blog.cloudflare.com/post-quantum-to-origins/) and [OpenSSH rolling out Streamlined NTRUPrime+x25519 key exchange method](https://www.openssh.com/txt/release-9.0) - see also [X-Wing](https://eprint.iacr.org/2024/039.pdf), implemented [here](https://github.com/X-Wing-KEM-Team/xwing)).

:::info
**Update (December 2026):** Deployment has moved fast towards hybrid ML-KEM. OpenSSH 10.0 (April 2025) made `mlkem768x25519-sha256` its default key agreement, replacing `sntrup761x25519-sha512`, which had been the default since OpenSSH 9.0 ([OpenSSH](https://www.openssh.com/pq.html)). Cloudflare reported in October 2025 that the majority of human-initiated traffic it serves uses post-quantum key agreement, with `X25519MLKEM768` ([Cloudflare](https://blog.cloudflare.com/pq-2025)). X-Wing, the X25519 and ML-KEM-768 hybrid, is still an IETF Internet-Draft ([draft-connolly-cfrg-xwing-kem](https://datatracker.ietf.org/doc/draft-connolly-cfrg-xwing-kem/)).
:::

Constructions like Classic McEliece, on the other hand, have different performance characteristics. They have large key parameters which, in the context of arithmetic circuits, significantly increases the number of constraints, deteriorating performance overall (i.e. larger circuits and slower proof generation).

## Using NTRU to encrypt Zcash transaction data
    
### The NTRU variants

N-th degree Truncated polynomial Ring Units ("aka" NTRU) was created in [1996 by Jeffrey Hoffstein, Jill Pipher and Joseph H. Silverman (HPS)](https://web.securityinnovation.com/hubfs/files/ntru-orig.pdf) and patented one year later by NTRU Cryptosystems Inc.

Since then, multiple lattice-based encryption schemes were invented, building on the original NTRU paper (also, referred to as NTRU-HPS).
These variants include:
- NTRUEncrypt by Cong Chen, Jeffrey Hoffstein, William Whyte, Zhenfei Zhang
- [NTRU-HRSS](https://cryptojedi.org/papers/ntrunistr1-20171130.pdf) by Andreas Hülsing, Joost Rijneveld, John M. Schanck, and Peter Schwabe
- [NTRU Prime](https://eprint.iacr.org/2016/461.pdf) by Daniel J. Bernstein, Chitchanok Chuengsatiansup,
Tanja Lange, and Christine van Vredendaal

More information on the NTRU-based variants can also be found in [this blog post from D. J. Bernstein](https://blog.cr.yp.to/20231125-kyber.html) and [these NTRU resources](https://ntru.org/resources.shtml).
    
![The NTRU family of lattice-based encryption schemes and its variants](/images/blog/ntru-variants.png)

During NIST's post-quantum key exchange standardization competition, both NTRUEncrypt and NTRU-HRSS submissions converged to give birth to a submission called: "NTRU". NTRU Prime, was a different NIST submission, however, using a prime $q$ (large modulus), instead of as a power of 2. See [here](https://ntruprime.cr.yp.to/nist/ntruprime-20201007.pdf) "3 List of parameter sets (part of 2.B.1)" for the parameters.


:::info
**NOTE:** Overall, there is a big focus on KEM and digital signatures in PQ crypto, which makes sense given that major internet protocols use key-exchanges and digital signature schemes that rely on the discrete logarithm hardness assumption. Protocols like TLS, for instance, rely on a Diffie-Hellman key exchange (dlog-based, not quantum safe) to then use symmetric key encryption schemes (quantum secure).

Here, we're curious to see if we can use a post-quantum PKE scheme to store encrypted data on Zcash.
:::
    
As per the "Streamlined NTRU Prime" section [here](https://ntruprime.cr.yp.to/nist/ntruprime-20201007.pdf) we see that:
"Streamlined NTRU Prime has two layers. The inner layer is Streamlined NTRU Prime Core, a perfectly correct deterministic PKE. The outer layer is Streamlined NTRU Prime, a perfectly correct KEM."
    
Here, we are looking for a PKE, so we only look at the inner layer of Streamlined NTRU Prime. See [2.1 Shared notation](https://ntruprime.cr.yp.to/nist/ntruprime-20201007.pdf) for definition of *Short* and *Rounded*.
In fact, we first start by looking at the base version of NTRU.

---
    
### General NTRU Parameters
    
- $N$: Degree bound. A prime that bounds the degree of all polynomials in the truncated ring over which the scheme is defined.
- $p$: Small modulus. Frequently set to 3 in the literature.
- $q$: Large modulus. Must be much bigger than $p$ and must be co-prime with $p$. $q$ is usually chosen as a power of 2 in NTRU for efficient implementations (although it must be prime in the NTRU Prime variant).

### Key Generation Overview (outside of the circuit)

We work over the ring of truncated polynomials $P = Z_q[X]/(X^N − 1)$.
This means, all polynomials are of the form $a_0 + a_1 X + ... + a_{N−1} X^{N−1}$ (all polynomials of $P$ can be expressed as vectors of $N$ coefficients $a_i$ where $a_i \in Z_q$). Generating the keys is done via the following steps:
    
- **Step 1:** $f \gets^{r} T(d_f, d_f - 1)$ - $f$ must be invertible in $P \mod p$ and $\mod q$. If not, repeat the operation. Here $\gets^{r}$ represents a random sampling from a space, and $T(d_1, d_2)$ represents the space of ternary polynomials having $d_1$ coefficients equal to $1$, $d_2$ coefficients equal to $-1$, and all others equal to $0$.
- **Step 2:** Compute the inverse of $f$ in $P \mod p$ and $\mod q$:
    - $f_p \equiv f^{-1} \mod p$
    - $f_q \equiv f^{-1} \mod q$
- **Step 3:** $g \gets^{r} T(d_g, d_g)$.
- **Step 4:** Compute $h$ as $h \equiv g * f_q \mod q$
    
#### Output
    
- Public params: $(N, p, q, d_f, d_g, d_r, d_m)$ - here the $d$'s define how many non-zero coefficients the $f, g, r, m$ polynomials must have in the scheme ($r$ and $m$ are defined and used in the encryption algorithm below)
- Public key: $h$
- Private key: $f, f_p$

### Encryption Overview (in the arithmetic circuit)
    
- **Step 1:** Transform the plaintext message (a string in natural/spoken language) into an input message with the correct format for NTRU, i.e. a polynomial from the plaintext space $Z_p[X]/(X^N − 1)$, with coefficients taken in $\{-1, 0, 1\}$ for $p = 3$.
- **Step 2:** Pick a random $r$ as such: $r \gets^{r} T(d_r, d_r)$
:::info
**NOTE:** This step can either be done in circuit, by e.g. building $r$ from the hash of the plaintext message (to simulate a random sampling in the circuit, in the Random Oracle Model); or it can be done outside of the circuit and $r$ can be passed as a private input to the encryption circuit.
:::
    
- Step 3: Encrypt $m$ with the recipient's public key $h$ as follows:
$$
    e \gets p * r * h + m \mod q
$$

#### Step 3: Circuit Inputs

- Public inputs (instance):
    - Encryption scheme's public params: $(N, p, q, d_f, d_g, d_r, d_m)$
    - Expected ciphertext: $e$

- Private inputs (witness):
    - Recipient's public key: $h$ (private for recipient privacy, but it must be bound to the recipient, e.g. by a public commitment, otherwise the proof does not say who can decrypt)
    - Plaintext polynomial (encoded in NTRU's input space): $m$
    - Randomizer polynomial: $r$

#### Step 3: Intermediary values

$$
    e' \gets p * r * h + m \mod q
$$

#### Step 3: Constraints

- $e' = e$
- $r \in T(d_r, d_r)$: every coefficient of $r$ is in $\{-1, 0, 1\}$, with exactly $d_r$ coefficients equal to $1$ and $d_r$ coefficients equal to $-1$
- $m$ is a valid plaintext: every coefficient of $m$ is in $\{-1, 0, 1\}$ (with the weight bound $d_m$, if the parameter set imposes one)

The last two constraints are what make the statement meaningful. Without them, a prover could satisfy $e' = e$ with an arbitrary $r$ and $m$, and the proof would not show that $e$ is a well-formed ciphertext that the recipient can decrypt to $m$. They cost $O(N)$ constraints (e.g. $x(x-1)(x+1) = 0$ per coefficient, plus a weight check), which is small next to the polynomial multiplication.

### Approximative Costs

In order to study the feasibility of implementing an NTRU-based system in an arithmetic circuit to obtain a provable - quantum-secure - encryption protocol, we look at the main costs of NTRU schemes. As such:
1. We ignore the plaintext conversion step from a natural language (e.g. English) string into an NTRU polynomial (i.e. we ignore the cost of **Step 1** above). 
2. We assume that the cost of **Step 2**, and of the smallness constraints on $r$ and $m$, is negligible / small compared to the cost of **Step 3**, and
3. We omit the overhead of doing non-native field arithmetic in the circuit.

Looking at step 3, we know that $e$'s coefficients can be computed as follows - omitting Fourier Transforms-based polynomial multiplications (e.g. NTT):
$$
    e_k \gets p * \sum_{i+j \equiv k \mod N} r_i * h_j + m_k \mod q
$$
For each $e_k$ there are at most $N$ pairs of $(r_i, h_j)$ such that $i+j \equiv k \mod N$, and $e$ has at most N coefficients.
    
Using simple multiplication gates, the computation of $e$ thus takes $N^2 + N$ constraints. In fact, for each coefficients $e_k$, we must compute $N$ multiplications for all the $N$ pairs of $(r_i, h_j)$ such that $i+j \equiv k \mod N$. Then, given these multiplied pairs (1 per gate) we can compute the linear combination $e_k \gets p * \sum_{i+j \equiv k \mod N} r_i * h_j + m_k$ with a single gate (e.g. using R1CS arithmetization). This gives $N+1$ constraints per $e_k$ coefficient. Given that $e$ has $N$ coefficients (i.e. $e$ is an element of the truncated polynomial ring over which NTRU is defined), then we must compute $N * (N+1)$ constraints to get the polynomial $e$ (i.e. ciphertext).
    
If $N = 761$ ([sntrup761](https://ntruprime.cr.yp.to/nist/ntruprime-20201007.pdf), see page 16 "List of parameter sets (part of 2.B.1)", where $p$ corresponds to our notation $N$ here), then this gives roughly $761^2 = 579,121$ constraints to compute $e$. Again, this is assuming that the plaintext is in the appropriate format and that there is no non-native field arithmetic overhead. Note that `sntrup761` itself works over a different ring, $Z_q[X]/(X^p - X - 1)$, and encrypts by rounding $h * r$, so this is an estimate for an NTRU-style scheme of the same size rather than for `sntrup761` exactly.

This is a schoolbook upper bound. A polynomial product $c = a * b$ in the ring does not have to be computed coefficient by coefficient in the circuit: it can be checked by taking $c$, the quotient $Q$ and a multiple $K$ of $q$ as range-checked witnesses and verifying $a(z) \cdot b(z) = c(z) + Q(z) \cdot (z^N - 1) + q \cdot K(z)$ at a random point $z$ chosen after the witnesses are committed (Schwartz-Zippel), which costs $O(N)$ constraints.

:::info
As noted, we omitted the overhead of doing non-native field arithmetic. That being said, given that the emulated field (e.g. q=4591, in [sntrup761](https://ntruprime.cr.yp.to/nist/ntruprime-20201007.pdf)) is significantly smaller than the prime over which we do arithmetic in the Halo2 circuit, we have "plenty of space to overflow" when we do operations $\mod q$. We can then reduce $\mod q$ after multiple operations using a custom "ReductionModQ" gate. This keeps the overhead of doing "emulated field" arithmetic very low and makes full use of the fact that the NTRU field characteristic is much smaller than the field characteristic over which the circuit is defined. See [Arithmetization](#arithmetization-post-quantum-encryption-in-a-halo2-circuit) for more details.
:::
    
:::warning
**Finding better NTRU params to fit our arithmetization model:**
It would be good to set the $q$ of NTRU to the characteristic of the scalar field of Halo2 (over which we do field arithmetic) to avoid "emulating" another field in the circuit. i.e. to avoid having to do "reduction mod $q_{NTRU}$" in the circuit.
<details>
<summary>But, we can't! ❌</summary>
When q is too large relative to the secrets and the noise, the underlying lattice problems become easier, which reduces the security of the cryptographic scheme.
    
- Correctness needs the noise to be small relative to $q$ (so that decryption does not fail), but security needs the noise-to-modulus ratio not to be *too* small.
    - If we consider LWE, its hardness depends on the size of the error relative to $q$. If $q$ grows while the error distribution stays the same, that ratio shrinks, and it becomes easier to distinguish LWE samples from uniform (and to recover the secret) with lattice reduction. Note: scaling the error up proportionally is possible in principle, but it gives a different scheme: the secrets and errors are no longer small (so they need many more bits to represent and range check in the circuit), keys and ciphertexts get much larger, and the parameters and the error distribution must be re-derived and re-analysed from scratch. See [here](https://cims.nyu.edu/~regev/papers/lwesurvey.pdf) for a survey on LWE.
- For NTRU specifically, keeping $f$ and $g$ small while $q$ becomes very large gives "overstretched" NTRU, for which dedicated lattice attacks recover the secret key far faster than for standard parameters (see [Albrecht, Bai and Ducas](https://eprint.iacr.org/2016/127) and [Kirchner and Fouque](https://www.di.ens.fr/~fouque/euro17a.pdf)). With $q$ equal to a 255-bit field characteristic, the scheme would be broken.
</details>
:::
    
Note: The NTRU params (see table), e.g. N=761 and q=4591, are rather small and can thus be represented with short binary strings, e.g. $(4591)_{10}$ = $(1000111101111)_2$ which makes doing range checks relatively "cheap" because we don't have to check bits over very long binary strings.

## Using Kyber-512 (ML-KEM-512) to encrypt Zcash transaction data
    
Kyber-512 has been selected for standardization by NIST. Kyber is seen as offering good compromise between efficiency on modern hardware architectures, good key and ciphertext size and appropriate security levels. See Table 1 page 11 [here](https://pq-crystals.org/kyber/data/kyber-specification-round3-20210131.pdf) for details on params instantiation.

Kyber-512 is a construction defined over polynomials of degree less than n = 256, with coefficients in $Z_{3329}$ and manipulates vectors of polynomials of size 2. Kyber's ciphertexts are vectors of 3 polynomials computed as polynomial multiplication and addition of the public key, a noise polynomial and the plaintext (expressed as a polynomial too). Given that "standard" polynomial multiplication has complexity $O(n^2)$, with $n$ being the number of coefficients of the multiplied polynomials, we see that both NTRU and Kyber have the same algorithmic complexity. Now, given that Kyber operates over polynomials of relatively smaller degrees (i.e. 256 for Kyber-512 vs 761 for `sntrup761`), Kyber might be more efficient in the circuit given the smaller parameters chosen (ignoring ciphertext compression for now).
    
### General Kyber Parameters
    
- $n$: Degree bound. All polynomials in the ring over which the scheme works have degree less than $n$ (i.e. $n$ coefficients). For Kyber-512, $n = 256$.
- $q$: Small prime chosen to satisfy n | (q − 1); which is required to enable the fast NTT-based multiplication (see [page 11 here](https://pq-crystals.org/kyber/data/kyber-specification-round3-20210131.pdf)). $q$ is used to define the polynomial ring $Z_q[X]/(X^n+1)$ of the scheme. For Kyber-512, $q = 3329$.
- $k$: number of polynomials per vector. For Kyber-512, $k = 2$.
- $\eta_1, \eta_2$: parameters that control how big coefficients of "small" polynomials (i.e. the error and randomizers polynomials). For Kyber-512 we have $\eta_1 = 3$ and $\eta_2 = 2$
- $d_u, d_v$: the compression parameters, set to $d_u = 10$ and $d_v = 4$ in Kyber-512.

### Encryption (in circuit)
    
#### Circuit inputs:

- Public inputs (instance):
    - Encryption scheme's public params (e.g. $q$, $n$)
    - Expected ciphertext: $(\vec{u}, v)$, where $\vec{u}$ has dimension 2.

- Private inputs (witness):
    - Recipient's public key (bound to the recipient, as for NTRU): $(\rho, \vec{t})$ where $\rho$ is a 32-byte seed and $\vec{t}$ is a vector of dimension 2 whose elements are polynomials in $Z_q[X]/(X^n+1)$.
    - The 2x2 matrix $\vec{M}$ of polynomials in $Z_q[X]/(X^n+1)$. $\vec{M}$ is not part of the public key: it is expanded from the seed $\rho$ with SHAKE-128. Here we take the expanded matrix as a witness and omit the cost of proving the expansion in the circuit (see the costs below).
    - Plaintext polynomial $m$
    - Error polynomials: $\vec{e_1}$ (dimension 2) and $e_2$ (simple polynomial)
    - Randomizer: $\vec{r}$ (dimension 2)
    
#### Intermediary values

- $\vec{u'} = \vec{M}^{T} * \vec{r} + \vec{e_1}$, where $\vec{u'}$ is a vector with 2 elements and where $\vec{M}^{T}$ is the transpose matrix of $\vec{M}$.
- $v' = \vec{t}^{T} * \vec{r} + e_2 + \lceil q/2 \rfloor \cdot m$, where $v'$ is a single polynomial.

Let's break these down.
To do so, we denote by $t_i$ the ith element of vector $\vec{t}$ and we denote by $M_{ij}$ the element of matrix $\vec{M}$ on the ith row and jth column.
Given these notations, computing the intermediary values is done with the following:
   
1. $$
\begin{pmatrix}
u'_1 \\
u'_2
\end{pmatrix}
= \begin{pmatrix}
M_{11} & M_{21} \\
M_{12} & M_{22}
\end{pmatrix} * \begin{pmatrix}
r_1 \\
r_2
\end{pmatrix} + \begin{pmatrix}
(e_1)_1 \\
(e_1)_2
\end{pmatrix}
$$

which gives:
- $u'_1 = M_{11} * r_1 + M_{21} * r_2 + (e_1)_1$
- $u'_2 = M_{12} * r_1 + M_{22} * r_2 + (e_1)_2$
    
2. $v' = \begin{pmatrix}
t_{1} & t_{2}
\end{pmatrix} * \begin{pmatrix}
r_1 \\
r_2
\end{pmatrix} + e_2 + \lceil q/2 \rfloor \cdot m$
    
which gives:
- $v' = t_1 * r_1 + t_2 * r_2 + e_2 + \lceil q/2 \rfloor \cdot m$
    
#### Constraints
    
- $\vec{u} = \vec{u'}$
- $v = v'$
- Every coefficient of $\vec{r}$ is in $[-\eta_1, \eta_1]$, and every coefficient of $\vec{e_1}$ and $e_2$ is in $[-\eta_2, \eta_2]$
- Every coefficient of $m$ is in $\{0, 1\}$

Here $m$ is the message polynomial with binary coefficients, scaled by $\lceil q/2 \rfloor$ as in Kyber, and $(\vec{u}, v)$ is the ciphertext before compression. Checking the compressed ciphertext additionally requires proving the rounding, with range checks.

As for NTRU, the smallness constraints on $\vec{r}$, $\vec{e_1}$, $e_2$ and $m$ are what make the statement meaningful: without them, a prover could satisfy the two equations with arbitrary "noise", and the proof would not show that $(\vec{u}, v)$ is a well-formed ciphertext that the recipient can decrypt to $m$. They are small range checks, with a cost linear in $n$.
    
### Approximative Costs
    
As we see, computing the ciphertext in the circuit basically requires to compute the 3 following elements:
- $u'_1 = M_{11} * r_1 + M_{21} * r_2 + (e_1)_1$
- $u'_2 = M_{12} * r_1 + M_{22} * r_2 + (e_1)_2$
- $v' = t_1 * r_1 + t_2 * r_2 + e_2 + \lceil q/2 \rfloor \cdot m$

To do so, we need to do:
- 6 polynomial multiplications
- 7 polynomial additions

As for NTRU, we leave out the (linear) cost of the smallness checks. We also leave out the cost of proving that $\vec{M}$ was correctly expanded from $\rho$ with SHAKE-128, which would be significant if it had to be done in the circuit.

Given that Kyber-512 works with polynomials of $n = 256$ coefficients, a simple in-circuit polynomial multiplication will require around $256^2 = 65,536$ steps (this comes from the fact that simple polynomial multiplication is of complexity $O(m * n)$ where $m$ and $n$ are the numbers of coefficients of the two multiplied polynomials).
Given this, all the polynomial multiplications will require around $6 * 65,536 = 393,216$ multiplication gates in the circuit.

:::info
**IMPORTANTLY:** The products must also be reduced modulo $(X^n + 1)$ to stay in the polynomial ring. This does not add multiplications: in the schoolbook product, the reduction is folded into the coefficient formula, since $X^n = -1$ in the ring:
$$
    c_k = \sum_{i+j=k} a_i b_j - \sum_{i+j=k+n} a_i b_j
$$
so each output coefficient is a signed sum of $n$ products, as in the NTRU case. The total for Kyber is therefore:
- 6 polynomial multiplications ($O(n^2)$ complexity, $n = 256$ being the polynomials degree bound)
- 7 polynomial additions ($O(n)$ complexity)

which brings the total number of operations to:
$$
    6 * 65,536 + 7 * 256 = 395,008
$$
As for NTRU, this is a schoolbook upper bound: checking each product at a random point, with the quotient by $(X^n + 1)$ and a multiple of $q$ as witnesses, reduces each product to $O(n)$ constraints.
:::

## NTRU vs Kyber (ML-KEM)
    
When speaking about performances, we need to be careful with "what is measured". A PKE has multiple algorithms to:
- Generate the keys
- Encrypt
- Decrypt

Furthermore, bandwidth efficiency needs to be assessed to see how big are keys and ciphertexts for each scheme. The size of ciphertexts is particularly relevant in our case given that we consider use cases where the ciphertexts are part of the transaction data. In its evaluation, NIST looked at all these metrics to determine the most efficient scheme.
    
Having said that, one scheme might be more efficient than another for, say the key generation, but less efficient, for, say, the encryption.
    
In our case, given that only the encryption is done in the circuit, we mostly care about the performance (in the circuit) of the encryption step **(noting that performance in a "zk circuit" is different from performance on a CPU)**. As such, we care about the computational cost of running the encryption scheme in the circuit which is a function of the public key size and the computational complexity of the encryption algorithm.
    
## NTRU vs Kyber performance: an ongoing debate
    
TL;DR: NTRU and Kyber are roughly as efficient, but Kyber seems to have a small performance advantage on modern CPUs and FPGA **for a specific set of parameters.**
    
:::info
Emphasis is mine in all quotes below
:::
    
From [this](https://pq-crystals.org/kyber/data/kyber-specification-round3-20210131.pdf):
    
> When compared to Kyber, NTRU [53] has all the advantages and disadvantages of RLWE, but in addition has two further negative points against it. First **NTRU key generation is considerably more expensive** than in RLWE when the ring does not support NTT. [...] The one possible advantage of using **NTRU is a small performance advantage during encryption** (encapsulation), but given the disadvantages we do not consider this a good tradeoff.
    
From Sophie Schmieg's blog post ["Kyber512's security level"](https://web.archive.org/web/20231118135344/https://keymaterial.net/2023/11/18/kyber512s-security-level/) (November 2023; here MLWE refers to Kyber):
    
> From my probably more relevant perspective as an applied cryptographer, **MLWE is easier to implement and promises greater performance compared to NTRU at a very comparable security level**. While these might seem like “nice to haves”, these considerations tend to matter greatly in practice, and are often what makes or breaks a cryptographic algorithm.
    
This claim that Kyber beats NTRU performance-wise is actively debated by Bernstein (DJB) [here](https://blog.cr.yp.to/20231125-kyber.html):
    
> Kyber beats NTRU **at some security levels but loses at others**. See my first blog post for numbers and graphs.
    
DJB claims that Kyber doesn't always beat NTRU and claims that [NIST took a biased stance against NTRU](https://blog.cr.yp.to/20231003-countcorrectly.html):

> Public material regarding Kyber-512 already shows how **NIST multiplied costs that should have been added, how NIST sabotaged public review of this calculation**, and how important this calculation was for NIST's narrative of Kyber outperforming NTRU, filling a critical gap left by other steps that NIST took to promote the same narrative.
    
Looking at [NIST's third-round status report (NIST IR 8413)](https://web.archive.org/web/20230824124130/https://nvlpubs.nist.gov/nistpubs/ir/2022/NIST.IR.8413-upd1.pdf) (page 17):

> At the end of the second round of the NIST PQC Standardization Process, NIST selected KYBER, NTRU, and Saber as finalists for the selection of a general-purpose KEM and indicated an intention to select at most one of them [7]. **All three have good performance on both x86-64 processors with AVX2 extensions [33, 34] and the ARM Cortex-M4** [35]. **The overall performance of NTRU is not quite as good as KYBER or Saber as a result of its slower key generation and somewhat larger public keys and ciphertexts**. However, the overall performance of any of these KEMs would be acceptable for general-use applications.

Also, as mentioned page 23 of the same document:
> As with KYBER, NTRU, and Saber (see Figure 2), with the exception of SIKE, the total cost for using these schemes on x86-64 processors is dominated by the cost of data transmission. **NTRU Prime’s performance is comparable to that of NTRU.**
    
NIST's opinion of NTRU Prime's performance ([page 50](https://web.archive.org/web/20230824124130/https://nvlpubs.nist.gov/nistpubs/ir/2022/NIST.IR.8413-upd1.pdf)):
> **Streamlined NTRU Prime’s performance profile is fairly similar to that of NTRU. In particular, Streamlined NTRU Prime’s key generation is relatively slow.** NTRU LPRime’s key generation is much faster, resulting in a performance profile more similar to that of KYBER and Saber. **The choice of the NTRU Prime ring prevents the use of certain fast algorithms for polynomial multiplication. However, the use of a ring whose degree is not a power of 2 allows for more flexibility in tuning the parameters of the cryptosystem to reach the desired security levels.** NTRU Prime’s public keys and ciphertexts are each on the order of 1000-2000 bytes (see Table 7). On an Intel x86-64 processor, depending on the desired security level, encryption takes on the order of 50-100 thousand cycles, decryption takes on the order of 50-150 thousand cycles, and key generation takes on the order of 500-2500 thousand cycles (for Streamlined NTRU Prime) and 50-100 thousand cycles (for NTRU LPRime). Faster performance can be obtained by generating many keys simultaneously in batches and implementing the scheme in an FPGA

:::info
Noting that these optimizations mentioned in the excerpts above might not be relevant to performances in arithmetic circuits!
:::
    
NIST's opinion of Kyber's performance ([page 37](https://web.archive.org/web/20230824124130/https://nvlpubs.nist.gov/nistpubs/ir/2022/NIST.IR.8413-upd1.pdf)):
> Like the other structured lattice KEMs, KYBER’s public key and ciphertext sizes are on the order of a thousand bytes, which should be acceptable for most applications (see Table 6). In comparison, **KYBER’s bandwidth is smaller than NTRU but about 10% larger than Saber. KYBER has fast key generation, encapsulation and decapsulation in software** [33] (see Section 2.2.2). There have been several works on optimizing implementations of KYBER in both software and hardware, as well as in hybrid hardware/software settings [35, 40– 45, 80]. **For high-speed FPGA implementations, [46] shows that in terms of speed and resource realization, KYBER is a leading performer for all operations: key generation, encapsulation and decapsulation (among the finalist lattice KEMs).**

TL;DR: Kyber seems slightly more efficient, **for some params** (see Bernstein's post) than NTRU. NIST only wanted to standardize ONE scheme, see [page 17](https://web.archive.org/web/20230824124130/https://nvlpubs.nist.gov/nistpubs/ir/2022/NIST.IR.8413-upd1.pdf):
> At the end of the second round of the NIST PQC Standardization Process, NIST selected KYBER, NTRU, and Saber as finalists for the selection of a general-purpose KEM and indicated an **intention to select at most one of them.**
    
and NIST mentioned that all 3 of NTRU, Kyber and Saber would be acceptable for general use, based on current knowledge, see [page 17](https://web.archive.org/web/20230824124130/https://nvlpubs.nist.gov/nistpubs/ir/2022/NIST.IR.8413-upd1.pdf):
> At the end of the second round of the NIST PQC Standardization Process, NIST selected KYBER, NTRU, and Saber as finalists for the selection of a general-purpose KEM and indicated an intention to select at most one of them [...]. **However, the overall performance of any of these KEMs would be acceptable for general-use applications.**
    
### Performances: Conclusion

Both NTRU and Kyber are fit for use in general-use applications according to NIST. However, NIST only wanted to standardize AT MOST one of the submission and decided to move with Kyber partly due to better performance on modern CPUs and FPGAs. Members of the community such as DJB actively dispute NIST's computations, arguing that the security level of Kyber-512 is lower and far less certain than claimed, and that once Kyber-512 is set aside, Kyber loses its size advantage over the NTRU submission at several security levels (e.g. NTRU-677 has smaller keys and ciphertexts than Kyber-768). In his view, NIST should have selected the NTRU submission, fundamentally because of the patent situation around Kyber's design family, which he calls "a patent minefield" ([Bernstein](https://blog.cr.yp.to/20231125-kyber.html)).
    
Given that FPGA/CPU computation is different from computation in an arithmetic circuit, the performance benchmark of Kyber/NTRU aren't immediately relevant to our setting. **In fact, modern PQC implementations use algorithms like [the Number Theoretic Transform (NTT)](https://eprint.iacr.org/2024/585.pdf) to carry out fast polynomial multiplication. The cost model inside a circuit is different: the NTT is a linear map with constant twiddle factors (almost free in R1CS, $O(n \log n)$ rows in a PLONKish circuit), and a polynomial product can even be checked in $O(n)$ constraints at a random point. So the CPU and FPGA benchmarks of Kyber and NTRU do not translate directly inside of the circuit.** As such, it seems safe to pick the one scheme (between NTRU and Kyber) that better fits the computational model of circuit, and implement it in Halo2.

If we want to stay as close as possible to the scheme NIST selected, we can build on Kyber's inner public-key encryption scheme (called K-PKE in FIPS 203). Note that this is not ML-KEM itself: there is no Fujisaki-Okamoto transform (the step that gives ML-KEM its chosen-ciphertext security), and FIPS 203 does not approve K-PKE for stand-alone use, so this would not count as a FIPS-compliant use of ML-KEM. Else, we can use NTRU Prime which [Openssh chose to implement](https://www.openssh.com/txt/release-9.0). These 2 choices look fine from both an implementation and CPU performance perspective. Their algorithmic complexity are very close, so what remains to be seen is whether these constructions can efficiently be implemented in an arithmetic circuit.
    
:::info
See also: https://blog.cloudflare.com/nist-post-quantum-surprise for further reading and benchmarks by Cloudflare.
:::

## Arithmetization: post-quantum encryption in a Halo2 circuit

Kyber and NTRU share lots of similarities from an algebraic stand point. They both rely on the same type of operations: polynomial multiplications and additions in a polynomial ring.
    
As such, the implementations of both Kyber and NTRU need:
1. A circuit gate/gadget to carry out modular reduction in a non native field for the coefficients of the polynomials (i.e. coefficients are elements of $Z_q$ where $q$ is different from the field characteristic of the finite field the Halo2 circuit is defined upon),
2. A circuit gate/gadget to carry out modular reduction modulo a polynomial, to keep the resulting polynomials in the desired polynomial ring.
    
These 2 operations are the common building blocks of NTRU and Kyber. These schemes are instantiated over different fields and polynomials rings and their polynomial operations are slightly different, but they both fundamentally rely on the 2 building blocks mentioned above.

:::info
Given this, it could be relevant to start prototyping these operations with Halo2, because whether or not we go for NTRU or Kyber, we need to do the same operations.
:::

### Implementing non native field arithmetic

Arithmetization is usually carried out over a specific finite field. This is the case for both R1CS or "PLONK"-type arithmetization [like Halo2](https://zcash.github.io/halo2/concepts/arithmetization.html). The finite field over which the arithmetization is carried out (i.e. over which the arithmetic circuit is defined) is referred to as "the native field".

In the rest of this section, $p$ denotes the prime of the native field and $q$ denotes the modulus of the emulated field (this $p$ is not NTRU's small modulus).
    
In [this doc](https://web.archive.org/web/20231202154252/https://hackmd.io/@arielg/B13JoihA8#), AZTEC was looking to emulate field arithmetic from a prime field that was larger than the native field of the circuit. To do this, they split field elements into limbs are run range checks on these limbs to:
1. Split the computational steps in chunks
2. Make sure each chunk/limb is in the correct range (each limb needs to be a valid $F_{p}$ element) and that the final result is in $F_{q}$ (the emulated field), where $q > p$.
   
:::info
See also [this doc](https://hackmd.io/@JkY-zACaSqerTtn_UwFjKg/SJZw6x75o) that explains how to concretely implement arithmetic over a different field, which comes with [this code in Rust](https://github.com/privacy-scaling-explorations/zk-eigentrust/blob/master/eigentrust-zk/src/integer/mod.rs) to demonstrate how it is implemented in practice.
:::
    
Importantly, in the case where NTRU and/or Kyber are implemented in a circuit, the primes used by the quantum secure PKE are significantly smaller than the characteristic of the prime field over which the Halo2 circuit is defined, i.e. the emulated field is much smaller than the native field over which we do circuit arithmetic. As such, we don't need to split elements into limbs etc as specified in the AZTEC paper. To do a modular multiplication over $F_q$ in a circuit defined over $F_p$ where $q << p$, we just need to:
- **Step 0:** Range check $a$ and $b$ to be $< q$ (i.e. make sure the 2 numbers to multiply are indeed elements of $F_q$)
- **Step 1:** Compute witnesses $k$ and $r$, such that: $c = ab = qk+r$. Here, $k, r$ are private inputs to the circuit and we prove constraint satisfaction of $c = qk+r$, **and we range check $k$** (e.g. $k < 2^{\ell}$ with $q \cdot 2^{\ell} < p$) so that $qk + r$ cannot wrap around the native modulus $p$. Without this check the constraint is meaningless: in $F_p$ we can divide by $q$, so for any $r$ the prover could set $k = (c - r)/q$.
- **Step 2:** Use the value $r$ (i.e. the residue $\mod q$) in following computational steps and range check it to make sure it's a valid residue, i.e. prove that $r < q$. This ensures that the result $r$ is within the valid range of $F_q$. This way we can prove that $r$ is the residue of $c = ab$ modulo $q$. We can do the same with polynomials.
    
    
Given that $q << p$ (emulated field is much smaller than circuit's native field), we don't need to reduce $\mod q$ at every computational step, we can "accumulate the modular residues by overflowing in the native field" and reduce $\mod q$ only once in the end.
    
For instance:
- Let's assume the arithmetic circuit is defined over $F_{9973}$
- Let's assume our encryption scheme is defined over $F_{7}$ as $Encrypt(m, pk, e_1, e_2) = e_1 * (pk * e_2) + m$, where $m, pk, e_1, e_2$ are the plaintext, public key and "noises" respectively. They are all elements of $F_{7}$.

Given that $9973 >> 7$, we have plenty of "space to overflow in the native field". What this means is that, to compute, e.g. $Encrypt(m = 3, pk = 5, e_1 = 2, e_2 = 6)$ we can simply do arithmetic in the native field, i.e. in $F_{9973}$ to get: $Encrypt(m = 3, pk = 5, e_1 = 2, e_2 = 6) = 2 * (5 * 6) + 3 = 63$, and **only then**, we can bring the final result back into $F_{7}$ to get $63 = 0 \mod 7$.
    
Doing so is equivalent to modular reduction at each step:
- $5*6 \mod 7 = 2$
- $2*2 \mod 7 = 4$
- $4+3 \mod 7 = 0$
    
Likewise, doing the field translation ONLY ONCE at the end of the computation, by "overflowing in the native field" is much more efficient than doing emulated field arithmetic at every step of the computation. In other words, it's much **less** efficient to do $[2 * [(5 * 6) \mod 7] \mod 7 ]+ 3 \mod 7$ because here we incur the overhead of "emulated field modular reduction" for EACH OPERATION.
                                       
#### How to know when to reduce modulo the emulated field's prime?
    
If we follow the approach aforementioned and do the "emulated field operations in the circuit's native field", then, if we sum and multiply emulated field elements indefinitely in the circuit, we might end up "wrapping around the wrong/native modulus".
    
For instance, if the arithmetic circuit is defined over $F_{9973}$ and if the encryption scheme is defined over $F_{7}$, then if we do:
- 6 + 6 = 12 ($\mod 9973 = 12$), 6 being the largest element of $F_7$
- 12 + 6 = 18 ($\mod 9973 = 18$)
- ...
- 9966 (=6*1661) + 6 = 9972
- 9972 + 6 = 9978 = $5 \mod 9973$ <-- wrapped around the native field modulus!!
    
So if we add 6 ($\in F_7$) 1663 times to itself in the circuit (defined over $F_{9973}$) then we wrap around the field's circuit. This is an issue because then, if we only want to reduce modulo $7$ (the prime of the emulated field) at the end of the computation, then we will get $(9972 + 6 \mod 9973) \mod 7 = 5 \mod 7 = 5$ which is the wrong result because $9978 \mod 7 = 3$!
    
So, to make sure that the emulated field operations we do in the native fields don't "wrap around" the native field modulus, we must make sure that we reduce modulo the emulated field prime at the right moment in the circuit.

Here's how to know when the right moment is to do a reduction modulo the emulated field's prime (i.e. here how  to know where to place "modulo reductions checkpoints" in the circuit). As above, let $p$ be the prime of the native field and let $q$ be the prime of the emulated field.
1. The number of $F_q$ elements we can add together without wrapping around the native field modulus is given to us by: $t_{add} = floor( (p-1)/(q-1) )$, where $floor$ rounds down to the nearest integer.
2. The number of $F_q$ elements we can multiply together without wrapping around the native field modulus is given to us by: $t_{mul} = floor(\log(p-1)/\log(q-1))$. In fact, we want the largest $t_{mul}$ such that $(q-1)^{t_{mul}} \leq p-1$, which gives $t_{mul} \leq \log(p-1) / \log(q-1)$. So, following our example with $p = 9973$ and $q = 7$, we know we can safely multiply 5 elements of $F_7$ (i.e. 4 consecutive multiplications) using the native field arithmetic of $F_{9973}$ before having any issues w.r.t wrapping around the wrong modulus (i.e. $6^5 = 7776$ while $6^6 = 46,656$).

## Using Kyber or NTRU as key encapsulation mechanisms (KEMs)

:::info
We looked at potential quantum-secure public key encryption methods in the section above. However, we can also stick to KEMs to securely exchange symmetric keys with which the messages get encrypted.
:::

While we have looked into NTRU and Kyber in the context of quantum secure public key encryption, these two schemes are first and foremost two key encapsulation mechanisms that can be used for two parties to "agree" on a symmetric key.

As such, we could also let the two transacting parties exchange a key to then secure their communications with AES or Chacha20, which are both quantum-safe.

:::info
**Update (December 2026):** This is the direction now proposed for Zcash. In December 2026, draft ZIPs by Jack Grigg proposed *hybrid note encryption*: the note key is derived from both the existing Sapling or Orchard ECDH shared secret and **Xiphos**, a diversifiable variant of the **Kopis** KEM, with the Kopis-768 parameter set. The note commitment and the spending circuit are unchanged, so encryption is not proved in-circuit ([draft ZIPs, zcash/zips PR #1499](https://github.com/zcash/zips/pull/1499)). Kopis is a Module Learning-with-Rounding KEM that is nearly identical to Saber, the third lattice finalist quoted above ([Kopis paper](https://eprint.iacr.org/2026/2268)). Separately, ZIP 2005 (Ironwood quantum recoverability) specifies how notes in the new Ironwood shielded pool are constructed, so that funds can be recovered under a future post-quantum protocol; funds left in the Orchard pool are not covered, and it does not make Zcash post-quantum on its own ([ZIP 2005](https://zips.z.cash/zip-2005), [Ironwood book](https://zcash.github.io/ironwood/concepts/quantum-recoverability.html)).
:::

:::info
**Update (December 2026):** In November 2026, Anthropic reported a *quantum*, quasi-polynomial-time algorithm against some module-lattice problems, including versions of Ring- and Module-LWE, the family Kyber belongs to ([Anthropic's results](https://github.com/anthropics/formal-math/tree/main/lattices)). The Cryptography Incident Review Group's [initial assessment](https://cirg.org/statements/1/) is that it does not threaten ML-KEM or ML-DSA in practice: at their parameters, the attack needs vastly more computation than the best known attacks, and on a quantum computer. Its significance is asymptotic, in the ring degree, which ML-KEM keeps fixed at 256 while it raises security through the module rank. No classical attack improved. The [lead paper](https://raw.githubusercontent.com/anthropics/formal-math/main/lattices/papers/01-quasi-polynomial-quantum-algorithms.pdf) also has an NTRU result: for NTRU lattices modulo $q$ with a key of norm below $\sqrt{q}$, it finds the densest rank-one submodule, which contains the key. Like the Module-LWE result, it is asymptotic and stated for power-of-two cyclotomic rings, which are not the rings of the NTRU submission ($X^N - 1$, $N$ prime) or of NTRU Prime ($X^p - X - 1$). So it is not specific to Kyber's family, but it does not directly cover the NTRU schemes in this post either. CIRG still recommends continuing the migration, choosing the highest security level an application supports, combining schemes with different mathematical foundations in hybrids, and designing systems that can swap schemes quickly.
:::

## Conclusion

Despite heated debates in the cryptography community over which post-quantum public key encryption scheme should have been standardized, there seems to be a consensus emerging around the security and performance of both NTRU schemes (including variants like Streamlined NTRU Prime) and Kyber. Despite having standardized Kyber-512, NIST agrees that NTRU is also fit for purpose and offers acceptable security and performances. Moreover, reputable projects and organizations have already started to roll out both Kyber (in practice Kyber-768 / ML-KEM-768) and `sntrup761`, reinforcing the confidence in both schemes.

Both NTRU and Kyber use similar types of operations a their core. They rely on polynomial multiplications and additions over specific polynomial rings, which give them similar computational asymptotics.
We carried out rough estimates of the core polynomial operations for both NTRU-based schemes and Kyber. To do this, we omitted computational steps related to plaintext conversion and parsing, compression (if relevant), randomness sampling and smallness checks, the expansion of Kyber's matrix from its seed, non-native field arithmetic, polynomial division etc. Instead, we only focused on the cost of polynomial multiplications and additions.

Given this, the degrees of the polynomials used by the selected scheme has tremendous influence over the number of constraints in the arithmetic circuit. With schoolbook multiplication, Kyber-512 needs fewer multiplication constraints than an NTRU-style scheme of `sntrup761`'s size (about 395k vs 579k), because of its smaller polynomial degree. With products checked at a random point, both drop to a cost linear in the polynomial degree. However, more effort will need to be invested to design optimized arithmetic circuits for the relevant schemes in order to come up with tight in-circuit performance estimates for both schemes.

:::info
**Update (December 2026):** The timeline has also firmed up. NIST's final transition plan, NIST IR 8547 (October 2026), deprecates quantum-vulnerable public-key algorithms after 2030 and disallows them after 2035 ([NIST IR 8547](https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf)). For blockchains that store encrypted data permanently, "harvest now, decrypt later" makes encryption the most urgent part of the migration. Our post [post-quantum cryptography without the panic](/blog/post-quantum-cryptography-without-the-panic/) covers what a quantum computer breaks, and what it does not.
:::

:::cta /contact-us/ Get in touch
**Planning a post-quantum migration for your protocol?** We [design quantum-secure cryptographic protocols](/services/protocol-design/) tailored to your bandwidth, storage and proving constraints, and help you carry out the transition.
:::

---

## Appendix

### Key privacy (anonymity) for post-quantum encryption

No matter which encryption scheme we use to encrypt the transaction data, we must make sure that the encryption key **cannot be inferred from the ciphertext to ensure user privacy / indistinguishability**. In other words, we must pick a "Key Private" scheme to limit information leakages about the transaction.

This property is called *key privacy*, or *anonymity*: an eavesdropper who sees a ciphertext and a set of public keys should not be able to tell which key it was encrypted under ([Bellare, Boldyreva, Desai and Pointcheval, 2001](https://www.iacr.org/archive/asiacrypt2001/22480568.pdf)). On Zcash, it is what stops an observer from linking an encrypted note to its recipient.

For the schemes discussed here, it has been studied in detail since the NIST competition. [Grubbs, Maram and Paterson (Eurocrypt 2022)](https://eprint.iacr.org/2021/708) started a systematic study of anonymity for post-quantum KEMs and the hybrid encryption schemes built from them. [Xagawa (Eurocrypt 2022)](https://iacr.org/archive/eurocrypt2022/132760209/132760209.pdf) showed that NTRU is anonymous in the quantum random oracle model, and [Maram and Xagawa](https://eprint.iacr.org/2022/1696) established the post-quantum anonymity of Kyber and of the hybrid encryption schemes derived from it.

So both families can provide key privacy, but it is a property of the full construction (the KEM, the symmetric encryption and how keys and ciphertexts are encoded), and it must be checked for the exact scheme deployed.
