## 2026-12-02 (later)

- scenarios.dc.html: all six scenarios playable: satellite ground segment, infusion pump (soft limit as LIMIT with clinician approval, hard limit as BLOCK), aircraft maintenance (inspector sign-off, append-only records), lab automation (immutable results, edited log caught by aeon audit verify with its stated limit), aerospace factory (cure profile drift, door interlock), patient-note injection (the gate judges the action, plus a residual-risk act where an in-range injected change passes); scenario is linkable by URL hash (#pump, #mro, #lims, #fab, #ehr)

## 2026-12-02

- index "high-consequence domains": rewritten as four target scenarios on released gate features (aerospace ground segment, energy, industrial control and edge, biomedical devices), each labelled "simulator in progress"; title "Designed for"; critical-infrastructure card dropped; link to the scenario player
- industrial (safety-critical): sector list matched to the four planned sectors; scenarios replaced (ground-segment telemetry, setpoint drift against the approved plan, infusion pump soft limit as LIMIT) and marked illustrative; the unbuilt `@CriticalAxiom`, `SafetyLevel.SIL4`, `response_time_ms=0.1`, triple modular redundancy voter and "sub-millisecond" claim replaced by real `aeon.axioms` code, measured latency with its context, the four verdicts with their real semantics, and Safe State plus kill switch; compliance cards (certification paths, ISO 27001, managed dissimilarity) replaced by "not certified", tamper-evident audit with its stated limit, and shadow first
- new scenarios.dc.html: scenario player, satellite ground segment in three acts (poisoned telemetry, irreversible burn, slow drift) with a shadow/enforce toggle, `aeon audit tail` lines and the deciding axiom; illustrative, synthetic values; respects prefers-reduced-motion

- index hero: animated safety-envelope loop (SVG/SMIL, no external assets; freezes on the Safe State frame for prefers-reduced-motion)
- index "How it works": 25 s explainer video (aeon-explainer.mp4 + poster) with EN and PT captions (.vtt); captions switch with the EN/PT toggle. Click-to-play, no autoplay, preload=metadata.
- removed unmeasured '0.1 ms' from the proof strip label (now 'design target'), hero animation and explainer video
