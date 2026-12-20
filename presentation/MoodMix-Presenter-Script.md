# MoodMix AI: From Sound to Intent

## Speaking guide

Target: 9 minutes, 12 slides, approximately 1,200 spoken words. Allow brief pauses and handoffs. This script assigns speaking sections, not claims about who implemented each component. Native speaker notes in the presentation contain the same script and slide-specific sources.

| Presenter | Slides | Time |
|---|---|---|
| Jerome Khater | 1, 2, 3 | 1:40 |
| Lynn Mechrek | 4, 5 | 1:40 |
| Lynn Najm | 6, 7 | 1:50 |
| Karl Iskandar | 8, 9 | 1:50 |
| Joseph Yaghi | 10, 11, 12 | 2:00 |

## Slide-by-slide script

### 1. MoodMix AI

Jerome Khater | 0:00–0:20

Good morning. We are Jerome Khater, Lynn Mechrek, Lynn Najm, Karl Iskandar and Joseph Yaghi. Our project is MoodMix AI: From Sound to Intent. We built a system that turns a music excerpt or a listening request into an explainable playlist, then lets the user refine it through conversation.

Evidence: README.md; app/streamlit_app.py; app/agent_app.py

### 2. A playlist should follow a listening intention

Jerome Khater | 0:20–1:05

Imagine saying: I want ten minutes of jazz that starts gently and builds energy. That request contains more than a genre. It includes a time budget, an energy direction and a purpose. Our research question is whether we can connect that natural language to real catalog tracks while keeping the result inspectable. A language model can interpret the request, but it can also invent songs or miscalculate durations. Our design gives the model musical decisions and gives application code responsibility for facts and hard constraints. The product supports both a conventional baseline and generative planning so we can compare their behavior.

Evidence: backend/recommendation.py; backend/generation.py; backend/agent.py

### 3. Two working apps share one grounded pipeline

Jerome Khater | 1:05–1:40

We implemented two interfaces. The original MoodMix app contains audio analysis, playlist controls and an evaluation dashboard. MoodMix Studio adds conversation and a tool-using agent in a separate app. Both use the same validated track catalog and local analysis components. Streamlit provides the interface, FastAPI serves the original backend, and Python runs retrieval and validation. The existing Gemini connection supports both generative experiences. We kept the original planner intact so the agent remains an additional experiment. Lynn will explain how an uploaded recording becomes useful musical evidence.

Evidence: app/streamlit_app.py; app/agent_app.py; backend/main.py; scripts/start_moodmix.ps1

### 4. Audio becomes local, measurable musical cues

Lynn Mechrek | 1:40–2:35

Our audio pipeline accepts MP3 or WAV files up to two hundred mebibytes. For a longer song, it decodes and analyzes only the first thirty seconds. Librosa extracts estimated tempo, RMS signal level, spectral centroid, bandwidth, rolloff and zero-crossing rate. A pretrained MusiCNN encoder with local ONNX inference supports four independent mood attributes and a nine-class genre head. These scores are estimates, rather than calibrated confidence or verified emotions. An important design choice is that we do not equate RMS amplitude with the catalog's Echo Nest energy. They describe different quantities. Raw recordings stay local. Gemini receives only a small tempo and model-score summary when an audio reference is attached.

Evidence: backend/audio.py; backend/music_model.py; backend/audio_recommendation.py; data/audio-models.manifest.json; docs/audio-models.md

### 5. 240 real tracks anchor every playlist decision

Lynn Mechrek | 2:35–3:20

The catalog contains two hundred and forty genuine FMA metadata records across twelve genres. Each track has a canonical ID, artist, title, duration and published tempo and energy attributes. We rank eligible tracks by numeric feature distance and compatible audio genre cues. The original planner retrieves up to sixty candidates. The agent can expand its pool through a search tool, with a ceiling of one hundred and twenty. This is retrieval-grounded generation: model decisions refer back to supplied track records. We do not claim a vector database, a newly trained recommender or verified mood labels. We also distribute metadata rather than the catalog recordings. Lynn will now show where generation enters the system.

Evidence: data/catalog.manifest.json; backend/catalog.py; backend/recommendation.py; backend/agent.py; data/ATTRIBUTION.md

### 6. Gemini generates decisions and explanations

Lynn Najm | 3:20–4:10

In the original LLM mode, Python constructs up to eight valid playlist alternatives, including the baseline. Gemini considers the request and candidate metadata, selects an option, and generates a title, rationale and track notes. That selection changes the actual track sequence when the model chooses another option. We ask for structured JSON and validate it with Pydantic, so generated text cannot overwrite the canonical song facts. This connects course concepts to an application: pretrained Transformer inference, prompt conditioning, retrieved context, structured output and evaluation. We use an existing pretrained Gemini model through its API. We have not trained or fine-tuned a large language model ourselves.

Evidence: backend/generation.py; backend/planning.py; backend/schemas.py; docs/planner-reliability.md

### 7. Studio gives the model an explicit tool loop

Lynn Najm | 4:10–5:10

Studio extends that approach. First, Gemini generates a structured musical brief: preferences, a summary and phases with time and energy targets. The phase budgets must add up to the requested duration. Then the model selects actions through our JSON tool protocol. It can search the catalog, propose a playlist for validation, or ask the duration-fitting tool to build a valid mix from its preferred track order. Python executes those actions and returns feedback. Gemini reviews the actual result and can revise it before finishing. The model can propose its own candidate subsets rather than selecting only from the original eight options. We cap each message at five provider calls. Phase boundaries remain soft intentions, and we label any fallback or unfinished critique explicitly.

Evidence: backend/agent.py: Brief, Action, create_mix; docs/studio.md

### 8. A conversation revises the existing musical plan

Karl Iskandar | 5:10–6:00

Here is the interaction we designed. The user asks for ten minutes of jazz, starting gently and building energy. Studio produces a brief and a validated playlist. The user can then say: keep the duration, but make it calmer and include more artists. For a refinement, we send the previous structured brief and selected track metadata alongside the new message. The agent therefore has context for what it should preserve and what it should change. The conversation persists within the active Streamlit session. This slide illustrates the interaction pattern rather than a measured improvement in musical quality. For a classroom demo, we can show a saved result and its tool activity without depending on a live API response.

Evidence: backend/agent.py: previous_mix history; app/agent_app.py; tests/test_agent.py

### 9. Six paired cases expose successes and failures

Karl Iskandar | 6:00–7:00

We recorded six paired development cases for the original planner. They span jazz, electronic, rock, pop and unrestricted requests, with durations from five to thirty minutes. Five of the six Gemini attempts succeeded. One received HTTP five-oh-three and fell back to the baseline. All twelve final playlists passed constraint validation, but that includes the fallback and benefits from deterministic construction. Among successful LLM outputs, mean measured latency was two point one six seconds. In the thirty-minute variety case, the baseline returned five distinct artists and Gemini returned eight. That is evidence of a different selection and more artist variety in this case, not proof of better listening quality. We have not collected human relevance ratings or conducted a held-out quality study.

Evidence: evaluation/results.json: development-v1, recorded 2026-11-11; scripts/evaluate.py; docs/evaluation.md

### 10. A recorded Studio trace shows tool-based recovery

Joseph Yaghi | 7:00–7:50

Our Studio evidence shows why tools matter. Two early free-form development runs exhausted their five-call budgets after duration validation failures. In the later tool-enabled run, Gemini created the brief, then requested fitting with invalid IDs. The tool rejected that request. Gemini corrected it, the fitting tool returned a valid playlist, and the model completed its critique. The result lasted exactly six hundred seconds and used four provider calls. This is one successful integration trial after development changes, rather than a general success-rate estimate. We retain the failed runs as well. The contribution is an observable feedback loop where application code checks model actions and helps the model recover.

Evidence: evaluation/studio-live-checks.json: trials 1â€“3; backend/agent.py

### 11. 91 tests check the system’s behavior

Joseph Yaghi | 7:50–8:35

Our current test suite covers ninety-one checks, including known audio signals, malformed uploads, track identity, duration constraints, progression, provider failures, form handoff and agent call limits. These tests verify software behavior. They do not establish that the mood model is accurate on every genre or that listeners prefer Gemini's mixes. Our main limitations are a small historical catalog, unannotated track moods, estimated tempo, external API availability and no built-in playback of catalog recordings. The next research step is a frozen evaluation set with blinded human ratings for relevance and instruction satisfaction, followed by separate evaluation of Studio against the existing planners.

Evidence: tests/; evaluation/results.json: human_ratings null; docs/evaluation.md; docs/studio.md; current verification run

### 12. Generative planning with inspectable evidence

Joseph Yaghi | 8:35–9:00

MoodMix connects local audio understanding with a generative planner and a conversational agent. Its strongest feature is that users can inspect the musical plan, the real track metadata and the tool feedback behind a result. We built working applications and preserved measured successes alongside failures. Our next goal is to establish whether that added generative control improves the listener's experience. Thank you. We are ready for your questions.

Evidence: https://github.com/Jerome397/moodmix-ai; docs/studio.md; docs/evaluation.md

## Rehearsal and demo backup

Keep this to nine minutes by avoiding a live generation during the main talk. Studio can take multiple provider calls. Open the two applications beforehand and use a saved JSON result if asked for a demonstration. A live provider failure is a chance to show the labelled fallback, rather than to claim an LLM success.

## Likely questions

**What makes this GenAI?** Gemini generates a musical brief, tool actions, playlist decisions and explanations, and revises a previous mix from conversational context. Audio feature extraction and mood classification are separate analysis tasks.

**Did you train Gemini?** No. We integrate a pretrained model, design prompts and structured contracts, and build the grounding, orchestration, validators and application around it.

**Is this RAG?** It is retrieval-grounded generation over structured catalog metadata. We do not claim a vector database, semantic embedding search or custom retrieval-model training.

**Why keep deterministic code?** Exact identity, duration and progression checks need reliable execution. Tool fitting uses the agent-proposed order as priority and may change membership. The app labels tool notes and shows the actual result for critique.

**Does the project generate music audio?** No. It generates playlist plans, decisions and explanations using real track metadata.

**What do the evaluation numbers establish?** The paired development run establishes observed output validity, fallback, latency and variety on six prompts. It does not establish listener preference or general model accuracy. The final Studio trial is an integration check, not a measured success rate.

**What is private?** Audio inference runs locally. User chat, preferences, prior selected metadata and optional compact audio scores go to Gemini. The API key stays in the ignored .env file.

**What is the main next step?** A frozen held-out prompt set and blinded human relevance and instruction-satisfaction ratings, with separate comparisons for Studio.
