# MoodMix AI: From Sound to Intent

12-slide university project presentation, targeted at 9 minutes.

The editable deck is saved in the connected Slides viewer in Codex/Spaces. Export it as PowerPoint (.pptx) from that viewer's menu when you need an offline copy. The slide notes contain the full speaking script and slide-specific sources.

## Speaking materials

- `MoodMix-Presenter-Script.md`: editable script, timed handoffs and likely questions.
- `../output/pdf/MoodMix-Presenter-Script.pdf`: printable seven-page booklet with one section per presenter.
- `moodmix-talk.json`: the common source for scripts and slide notes.

Presenter timing: Jerome Khater 0:00–1:40; Lynn Mechrek 1:40–3:20; Lynn Najm 3:20–5:10; Karl Iskandar 5:10–7:00; Joseph Yaghi 7:00–9:00. These are speaking assignments, not asserted implementation ownership.

## Verified evidence

- FMA catalog manifest: 240 records across 12 genres. Track moods are unannotated.
- Original paired development run: six baseline/LLM pairs, five successful LLM outputs, one HTTP 503 fallback, twelve valid final outputs including fallback.
- Mean latency for the five successful LLM outputs: 2.1616 seconds, displayed as 2.16 seconds.
- Distinct artists in the 30-minute variety case: baseline 5, LLM 8. This does not establish listener preference.
- Studio: two earlier development runs exhausted their five-call budgets. One later tool-enabled trial completed a validated 600-second playlist and critique in four provider calls. Versions evolved between trials.
- Fresh verification during presentation preparation: 91 tests passed in 29.78 seconds. Automated checks establish software behavior, not music-recommendation accuracy.
- Human ratings remain uncollected. The original evaluation does not benchmark Studio.

Primary records: `../evaluation/results.json`, `../evaluation/studio-live-checks.json`, `../data/catalog.manifest.json`, and the test suite. Detailed implementation sources appear in slide notes.

## Design and reproducibility

The deck uses editable type, diagrams, a native artist-count chart and a native retrieval table. A generated illustration supplies decorative cover artwork. It is not a screenshot or an experimental result. `assets/cover-art-prompt.txt` records its prompt. All twelve slide renders and all seven script pages were visually reviewed, with text-wrap and connector repairs applied to the saved deck.

`build-deck.mjs` is an Artifact Session callback for authoring, not part of the application runtime. It depends on the Codex bundled presentation tooling. `build-script-pdf.py` uses ReportLab from the bundled runtime. Neither changes the MoodMix apps or makes Gemini requests.
