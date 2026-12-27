---
hero:
  title: "Securing Digital Assets at Scale with Applied Cryptography"
  disciplines:
    - "Formal Verification"
    - "Security Audits"
    - "Post-Quantum Cryptography"
    - "Protocol Design"
  claim: "Machine-checked proofs of critical code, cryptography audits, and a clear path through the post-quantum transition."
  primaryCta:
    text: "Work with us"
    href: "/contact-us"
  secondaryCta:
    text: "See our work"
    href: "#what-we-do"

trustedBy:
  title: "Trusted by"
  clients:
    - name: "Solana Foundation"
      logo: "/images/customers/solana.png"
    - name: "Tachyon"
      logo: "/images/customers/tachyon.png"
    - name: "Electric Coin Company"
      logo: "/images/customers/zcash.png"
    - name: "DARPA"
      logo: "/images/customers/darpa.png"
    - name: "Financial Privacy Inc."
      logo: "/images/customers/financial-privacy-inc.png"
    - name: "Deloitte"
      logo: "/images/customers/deloitte.png"
    - name: "VMware"
      logo: "/images/customers/vmware.png"
    - name: "Samsumg SDS"
      logo: "/images/customers/samsung_sds.png"

capabilities:
  title: "What we do"
  subtitle: "We design, audit, and prove the cryptography behind critical systems that move real value."
  items:
    - title: "Security Audits"
      description: "We find the bugs that matter in cryptographic protocols and their implementations, post-quantum included, before they reach production."
      link: "/services/audits"
      linkText: "See audit reports"
    - title: "Post-Quantum & Protocol Design"
      description: "We design quantum-secure cryptographic protocols tailored to your requirements, and help teams navigate the transition to post-quantum cryptography."
      link: "/services/protocol-design"
      linkText: "See our protocol work"
    - title: "Formal Verification"
      description: "We prove Rust and cryptographic code correct with machine-checked proofs in Lean. No critical edge case left to chance."
      link: "/services/formal-verification"
      linkText: "Learn more"
    - title: "Research & Standardization"
      description: "We co-founded the ZKProof standardization effort, take part in post-quantum and crypto agility initiatives, and publish work that moves the field forward."
      link: "/research"
      linkText: "Read our research"

work:
  title: "Selected work"
  subtitle: "A sample of the protocols we've designed, audited, and verified."
  ctaText: "View all work"
  ctaHref: "/services/audits"
  items:
    - title: "Ragu Proof-Carrying Data"
      context: "Tachyon / Zcash"
      types: ["Audit"]
      description: "Audit of the PCD scheme behind Zcash's next-generation architecture."
      link: "/services/audits/ragu-tachyon"
    - title: "Token-2022 Confidential Transfer"
      context: "Solana"
      types: ["Audit"]
      description: "Security audit of Solana's confidential token extension."
      link: "/services/audits/solana-token-2022"
    - title: "Solana zk-sdk in Lean 4"
      context: "Solana"
      types: ["Formal Verification", "Open Source"]
      description: "Machine-checked proofs that the verifiers behind confidential transfers are correct."
      link: "/services/formal-verification/solana-zk-sdk"
    - title: "Zcash Shielded Assets (ZSAs)"
      context: "Zcash"
      types: ["Protocol", "Implementation"]
      description: "Designed the protocol bringing arbitrary assets to Zcash, plus a decentralized ZSA swap."
      link: "/zsa-hub"
    - title: "Digital Shekel"
      context: "Bank of Israel"
      types: ["Protocol"]
      description: "Selected by the Bank of Israel to design privacy for its CBDC challenge."
      link: "/services/protocol-design/digital-shekel"
    - title: "Project Fromager"
      context: "DARPA"
      types: ["Research", "Protocol"]
      description: "US government-funded research advancing zero-knowledge proofs under DARPA's SIEVE program."
      link: "/research"

tools:
  eyebrow: "Open source"
  title: "Contributing to open-source cryptography and formal verification"
  description: "Our work builds on open-source tools such as Lean, Charon and Aeneas, and we give back to that community. Keal, our tool for formal verification of Rust in Lean 4, is our latest open-source release. zkInterface, our standard for zero-knowledge proof interoperability, is our most widely used."
  items:
    - name: "Keal"
      logo: "/images/tools/keal-mark.svg"
      status: "v0.1.0 · Experimental"
      tagline: "Formal verification of Rust in Lean 4"
      description: "Keal orchestrates Charon and Aeneas to extract Rust to Lean, pins the toolchain, records every run, and gives your specs and proofs a place to live."
      link: "/services/formal-verification/keal"
      linkText: "About Keal"
      repo: "https://github.com/QED-it/keal"
      repoText: "View on GitHub"
    - name: "zkInterface"
      status: "Stable"
      tagline: "Interoperability between zero-knowledge proof systems"
      description: "An open standard and toolkit that lets circuits written in one ZK framework, such as ZoKrates or libsnark, be proved by another, such as Groth16 or Bulletproofs."
      link: "/services/protocol-design/zk-interface"
      linkText: "About zkInterface"
      repo: "https://github.com/QED-it/zkinterface"
      repoText: "View on GitHub"

blog:
  title: "Latest articles on formal verification and applied cryptography"
  limit: 3
zsaHub:
  title: "The home of Zcash Shielded Assets"
  description: "We designed ZSAs and the protocol that lets arbitrary assets move privately on Zcash. The ZSA Hub is the reference for the specs, the swap protocol, talks, and everything we're building next."
  ctaText: "Enter the ZSA Hub"
  ctaHref: "/zsa-hub"

closing:
  title: "Secure what you're building"
  subtitle: "Talk to the team about an audit, a post-quantum cryptography migration, or a formal-verification engagement."
  ctaText: "Get in touch"
  ctaHref: "/contact-us"
---