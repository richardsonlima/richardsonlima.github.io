## 2026-12-04 (aeon-core 0.7.1)

- home: version 0.7.1 in the PyPI button, badge and eyebrow ("Token streaming through the gate")
- docs: synced to aeon-core b0cb8f7 (release 0.7.1)

## 2026-12-02 (audit against aeon-core 0.7.0)

- core: the seven-layer loop (FMEA, RRIndex, service mesh, GitOps, on-chain provenance, self-evolving policy) replaced by the seven real components an action passes through: agent, gate, approval, Safe State, monitor, audit chain, chaos campaigns; measured gate latency with its context; integration chips limited to what exists (no A2A, CrewAI, shell or browser); component table with the real modules and commands
- standards: four verdicts with their real semantics and default CUSUM thresholds; budget and absolute envelope as implemented; audit table with measured figures and stated limits instead of blockchain-style requirements (500 ms, permissioned, smart contracts, on-chain); conventions limited to what the code does
- personal-assistant: build guide rewritten on the real API (aeon.agents.Agent with "provider:model", Gate(registry(), monitor=Monitor(Budget(...))), @axiom from aeon.axioms, deny_pattern guardrail, cli_app, aeon chaos run "poisoned output", aeon report); removed playwright, Capability, aeon.integrations, Telegram, Discord, AWS Bedrock and the standalone aeon-axioms package; providers match the agent SDK (Ollama, OpenRouter, OpenAI, Anthropic, Groq); snippets run against aeon-core main
- footers: "Alpha · not certified"

## 2026-12-02 (later)

- scenarios.dc.html: all six scenarios playable: satellite ground segment, infusion pump (soft limit as LIMIT with clinician approval, hard limit as BLOCK), aircraft maintenance (inspector sign-off, append-only records), lab automation (immutable results, edited log caught by aeon audit verify with its stated limit), aerospace factory (cure profile drift, door interlock), patient-note injection (the gate judges the action, plus a residual-risk act where an in-range injected change passes); scenario is linkable by URL hash (#pump, #mro, #lims, #fab, #ehr)

## 2026-12-02

- index "high-consequence domains": rewritten as four target scenarios on released gate features (aerospace ground segment, energy, industrial control and edge, biomedical devices), each labelled "simulator in progress"; title "Designed for"; critical-infrastructure card dropped; link to the scenario player
- industrial (safety-critical): sector list matched to the four planned sectors; scenarios replaced (ground-segment telemetry, setpoint drift against the approved plan, infusion pump soft limit as LIMIT) and marked illustrative; the unbuilt `@CriticalAxiom`, `SafetyLevel.SIL4`, `response_time_ms=0.1`, triple modular redundancy voter and "sub-millisecond" claim replaced by real `aeon.axioms` code, measured latency with its context, the four verdicts with their real semantics, and Safe State plus kill switch; compliance cards (certification paths, ISO 27001, managed dissimilarity) replaced by "not certified", tamper-evident audit with its stated limit, and shadow first
- new scenarios.dc.html: scenario player, satellite ground segment in three acts (poisoned telemetry, irreversible burn, slow drift) with a shadow/enforce toggle, `aeon audit tail` lines and the deciding axiom; illustrative, synthetic values; respects prefers-reduced-motion

- index hero: animated safety-envelope loop (SVG/SMIL, no external assets; freezes on the Safe State frame for prefers-reduced-motion)
- index "How it works": 25 s explainer video (aeon-explainer.mp4 + poster) with EN and PT captions (.vtt); captions switch with the EN/PT toggle. Click-to-play, no autoplay, preload=metadata.
- removed unmeasured '0.1 ms' from the proof strip label (now 'design target'), hero animation and explainer video
