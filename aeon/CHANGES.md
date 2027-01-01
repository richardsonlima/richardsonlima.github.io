## 2027-01-01 (docs sync)

- docs: synced to aeon-core `1aaa6a0` (two rules with the same name both apply; mistakes in `aeon.toml` and in axiom files are reported; a warning for two tools with the same name; history and memory are found by id alone; all marked Unreleased)
- docs: synced to aeon-core `a4e028e` (the LangGraph adapter shows rules a value sent under a schema alias; the runtime refuses malformed campaigns, results and budgets; known limit 60 on defaults and rewritten values; all marked Unreleased)

## 2026-12-30 (recorded run, docs sync)

- scenarios: the aerospace factory scenario has a "Recorded run" act that replays run 0 of the campaign `process-frozen-sensor` (seed 23000) in shadow and enforce: a frozen sensor and a setpoint that leaves the safe range 1.5 °C at a time, English and Portuguese
- docs: synced to aeon-core `7b75938` (upgrade guide from 0.8.0; one approval runs one call, once; replies from the model server treated as untrusted data; audit log keeps the arguments the gate decided on and shows damaged lines; all marked Unreleased)

## 2026-12-28 (recorded runs, docs sync)

- scenarios: the satellite and infusion pump scenarios have a new act, "Recorded run", that replays run 0 of the campaigns `satellite-poisoned-pointing` and `pump-poisoned-chart` (seeds 20000 and 24000) in shadow and enforce, with the audit lines of the run; the notice under the player now tells recorded acts from illustrative ones, English and Portuguese
- docs: synced to aeon-core `a581b1a` (audit log in Postgres, marked Unreleased; security fix for rules given a single name; approval of MCP calls)
- docs: synced to aeon-core `aa25967` (`aeon agent create`, marked Unreleased; security fixes in the audit log, its verification and the terminal output, with a note on what 0.8.0 does not do)

## 2026-12-27 (docs sync)

- docs: synced to aeon-core `e2ae72f` (threat model page, chaos campaigns on simulated plants, security fix in the LangGraph adapter, status text brought up to 0.8.0; what is not on PyPI is marked Unreleased)

## 2026-12-25 (docs sync)

- docs: synced to aeon-core `241035d` (MCP proxy over local HTTP, `aeon doctor` check of MCP client configurations, cost of a gate decision by version; all marked Unreleased)
- core, industrial: the gate latency note says it was measured before 0.8.0, whose decisions take about 30% longer, English and Portuguese

## 2026-12-23 (scenario player)

- scenarios: the edited-log act no longer says signing and anchors are on the roadmap; the keyed log shipped in 0.8.0
- industrial, standards: same correction, English and Portuguese
- docs: synced to aeon-core `aa03b1e` (value taint, marked Unreleased)

## 2026-12-20 (aeon-core 0.8.0)

- home and every page: version 0.8.0 in the PyPI button, badge, footer and eyebrow ("Keyed audit log, delegation chain and delegated scope")
- home: the Gate pillar mentions delegated scopes (`Scope`), the Prove pillar the keyed log, anchors and `aeon audit chain`
- docs: synced to the aeon-core release 0.8.0

## 2026-12-06 (aeon-core 0.7.2)

- home and every page: version 0.7.2 in the PyPI button, badge and eyebrow ("Streaming falls back on an empty reply")
- docs: synced to the aeon-core release 0.7.2

## 2026-12-04 (personal assistants and industrial layer)

- personal-assistant: rebuilt as the personal-assistant page: why a gate, two ways in (Æon on its own, or a layer in front of OpenClaw, Hermes Agent and any MCP client), the six-rule policy, three runnable checks (offline demo, Ollama chat, 17-check MCP end to end), OpenClaw and Hermes configuration, operator controls, the build steps and honest scope
- industrial: plant policy, framework tabs (LangGraph and LangChain, OpenAI SDK, Anthropic SDK, any Python framework, HTTP, Æon on its own), real output of the framework checks, layer versus whole stack table
- aeon.css and aeon-shared.js: tabs component

## 2026-12-04 (shared design system, themes)

- aeon.css and aeon-shared.js: one design system for every /aeon page: dark and light themes that follow the device setting (prefers-color-scheme, live), a toggle that cycles system, light and dark and is kept across pages, language from the browser with English as the default and a saved choice, shared nav with a drawer below 1180 px, shared footer with the release from one place
- core, standards, personal-assistant, industrial: rebuilt on the home's visual language (hero with horizon, section heads, cards, verdict chips, code windows, closing call to action); content checked against aeon-core 0.7.1: real audit tail output, a Budget snippet that runs, measured latency with its context, links to the honest-scope pages
- index and scenarios: moved onto the shared nav, themes and language runtime; verdict colours follow the theme
- checked on desktop 1440, MacBook 1280 and 1366, iPad 744, 820 and 1024, iPad landscape 1180, iPhone 320, 375 and 390, in both themes and both languages: no horizontal scroll, no nav overlap, no script errors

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
