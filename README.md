# Solar RAG Pricing Assistant

This project answers solar pricing questions from the supplied source documents using hybrid retrieval. Answers include source citations or a documented refusal when the retrieved material is insufficient.

## Evaluation results

On September 7, 2026, **29 of 29 citations passed** in a 40-question evaluation. The first run failed all 28 citation checks because the model copied an example filename from the prompt. Supplying the actual filenames fixed that failure in the follow-up run.

| Metric | August 28, 2026 | September 7, 2026 |
| --- | ---: | ---: |
| Citation accuracy | 0/28 (0%) | 29/29 (100%) |
| Retrieval recall at 5 | 28/30 (93.3%) | 29/30 (96.7%) |
| Exact lookup accuracy | 14/15 (93.3%) | 14/15 (93.3%) |
| Synthesis accuracy | 11/15 (73.3%) | 12/15 (80%) |
| Refusal recall | 9/10 (90%) | 9/10 (90%) |

The citation score measures whether the assistant cited the right files. Answer accuracy is scored separately. These figures describe the [two recorded runs](docs/eval-results.md). The [live demo](https://rag-pricing-assistant.vercel.app/) may use a different model.

## Verification

Run the citation checker with:

```sh
npm test
```

The full evaluation uses the configured live OpenAI and Supabase services:

```sh
npm run eval:hybrid
```

The evaluation writes to [docs/eval-results.md](docs/eval-results.md). Review the changes before committing a new run so the historical comparison stays available.
