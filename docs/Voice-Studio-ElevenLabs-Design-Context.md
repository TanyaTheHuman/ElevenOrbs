# Voice Studio — ElevenLabs Mobile Designer Take-Home

**Purpose:** Handoff document for continuing work on the Voice Studio feature design. Summarises strategy, product approach, and design direction from discovery conversation.

**Company:** [ElevenLabs](https://elevenlabs.io/)  
**Role:** Product / Mobile Designer take-home (timebox ~3 days, compensated).

---

## Original Brief (Summary)

Design native mobile UI for **Voice Studio** — a new way for creators to build unique voices from scratch in the ElevenLabs mobile app.

**Suggested capabilities (brief is flexible):**

- Generate voices via prompts, parameter controls, or voice reference  
- Remix / combine voices into variants  
- Edit with fine-grain controls (pitch, tone, pace, texture)  
- Use finished voices across ElevenLabs (narration, characters, workflows)

**Evaluation:** Creative thinking, information architecture, visual craft (typography, layout, motion), communication. Design system provided but not mandatory — strong POV welcome.

---

## Audience & Positioning

- **Primary:** Creators (podcasters, content producers, storytellers) who think in “sounds like *this*,” not in engineering terms.  
- **Minority:** Sound engineering–savvy users who want precision.  
- UX must be **immediately legible** for non-experts without capping power users — **progressive disclosure**, plain language, optional precision.

---

## Central Product Idea

A voice is **abstract** (heard, not seen). Voice Studio gives each voice a **visible, manipulable form**: **spheres whose surfaces are living waveform topology** — not skeuomorphic materials (no metal, stone, liquid chrome). The aesthetic is **digital-native**: layered undulating waves, depth via light/shadow and **digital grain** (reference: abstract waveform / “sound wave experiment” style — e.g. [Dribbble — Sound wave Experiment](https://dribbble.com/shots/1973984-Sound-wave-Experiment)).

**Principle:** Deformation and motion come from **wave parameters** (frequency, amplitude, speed, regularity), not from imitating physical textures.

---

## Brand Continuity (ElevenLabs Sphere)

ElevenLabs already uses **spheres** in brand visuals (outline + internal ribbon waveform → more sculptural 3D sphere with surface deformation). The design **leans on that DNA** but pushes it: from **static illustration** to **parametric, interactive** objects where deformation **means** something about the voice. Colour and motion can evolve; the **sphere as the voice’s body** stays recognisably “ElevenLabs.”

---

## Orb System (Functional Model)

**Avoid:** One orb with many competing gestures (too complex for mainstream users).

**Use:** **Multiple orbs**, each governing a **related cluster** of qualities, with **one simple primary interaction** per orb (e.g. vertical drag, or 2D pad where appropriate).

| Orb (conceptual) | What it encodes | Wave / visual behaviour (digital, not material) |
|------------------|-----------------|--------------------------------------------------|
| **Texture** | Raspiness ↔ smoothness | **Wave frequency** — tight dense ridges vs wide rolling swells |
| **Pitch & tone** | High/low, warm/cool | **Wave scale + colour temperature** (e.g. 2D pad) |
| **Energy** | Pace & intensity | **Animation speed + amplitude** of the wave field |

Pair each orb with **plain-language prompts** (e.g. “How rough or silky should it sound?”) instead of jargon.

**Colour:** Treat **shape/deformation as “what it sounds like”** and **colour as identity** — user-chosen or auto-assigned so libraries stay scannable; two voices can share parameters but differ in colour.

---

## Four Creation Entry Points (Named)

All paths converge on the same orb-based studio; entry depends on what the user already has:

1. **Describe it** — Start from a **text prompt**; AI proposes a voice; orbs initialise to match; user can stop or continue.  
2. **Shape it** — Start **from scratch**; play with orbs; real-time audio feedback; exploratory, no wrong answers.  
3. **Remix it** — **Blend two existing voices**; two orbs (or two voice-presences) move together; blend ratio; merged result inherits visual “DNA” from both.  
4. **Learn from it** — Pick a voice from the **shared library or licensed marketplace** that you like; the system **decomposes** it into the same orb parameters so “I like this but don’t know why” becomes **visible**. User can **adopt the whole profile** or **cherry-pick** dimensions (e.g. only texture). Framed as **inspiration and selective inheritance**, not voice cloning / imitation — important for marketplace and ethics narrative.

*(Name for #4 chosen to parallel “Describe it / Shape it / Remix it” — adjust in copy if marketing prefers e.g. “Borrow from it” or “Steal the recipe.”)*

---

## Secondary Insight: Reference Voices

Many users cannot articulate *which* qualities they want (e.g. “like Michael Caine” without knowing rasp vs pitch). **Learn from it** turns the library/marketplace into a **teaching surface**: decomposition builds **visual and intuitive literacy** for texture, tone, energy over time.

---

## Progressive Complexity (Always Available)

1. **Automatic** — Prompt or reference sets orbs.  
2. **Exploratory** — Direct manipulation of orbs + preview.  
3. **Precise** — Optional numeric / expanded controls for fine tuning.

---

## Living, Synaesthetic Orbs

- **At rest:** Subtle ambient motion (breathing, slow drift).  
- **During preview:** Prefer driving surface from **actual audio** where possible — “what you see is what you hear.”  
- **Haptics:** Distinct feel per quality (e.g. rougher texture vs smoother) where product-appropriate.

---

## Showcase & Craft Focus

The **core “wow”** for demonstrating **UI skill and craft** is **orb interactions** — motion, clarity of mapping from parameters to waveform form, accessibility of gestures, and polish. Other flows support that centrepiece.

---

## Flows to Keep in Mind (Product, Not Deliverables)

- Voice Studio home / library (voices as cards with mini orb “thumbprints”).  
- Entry: Describe it / Shape it / Remix it / Learn from it.  
- Main studio: orbs + preview + save / name.  
- Remix: two-source blend.  
- Export / use across ElevenLabs (narration, characters, etc.) — as much as time allows.

---

## Document History

- Compiled from design strategy discussion (orb metaphor, digital waveform aesthetic, multi-orb simplicity, four entry points, reference decomposition, ElevenLabs sphere alignment).
