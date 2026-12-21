# DataPrep E-Testing — Data Science & AI practice test

A self-contained static practice test: 100 multiple-choice data science and
AI questions in a timed, exam-style runner. No build step, no dependencies.

## Run locally

    node serve.cjs

Then open http://127.0.0.1:8777 (serve over HTTP, not file://).

## Features

- 100 four-option questions with an answer key
- Countdown timer (100 minutes) and a live answered/total progress bar
- Four view modes: One At A Time, All Questions, All Unanswered,
  All Marked For Review
- Mark any question for review; clear an answer
- Built-in calculator
- Three-stage submit confirmation: unanswered -> marked for review ->
  final confirm
- Results page with your score, your answer and the correct answer

## Topics covered

Statistics and inference, classic ML, model evaluation, deep learning,
NLP, transformers and LLMs (context windows, temperature, top-p, RAG,
RLHF, LoRA, quantization, prompt injection), reinforcement learning,
SQL and pandas, MLOps and ethics.

## Files

- `index.html`   — all screens
- `style.css`    — styling
- `app.js`       — test engine
- `questions.js` — the 100 questions and answer key (`a` = index of the
                   correct option)
- `serve.cjs`    — local static file server

## Note on the answer key

`questions.js` is served to the browser, so the answer key is visible in
view-source. That is fine for a study aid; it is not suitable as a graded
assessment.
