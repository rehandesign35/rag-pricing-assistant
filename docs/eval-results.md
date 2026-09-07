## Before: Pre-citation-fix (previously reported)

Run date: 2026-08-28
Deployment: https://rag-pricing-assistant-e1ee8ureg-rehandesign35s-projects.vercel.app
Deployment ID: dpl_6gwoCxyFov8ZGwaCizNrZCr9r5ZY

| Metric | Value |
|---|---:|
| Overall hallucination rate | 0/40 (0.0%) |
| Overall recall@5 | 28/30 (93.3%) |
| Exact lookup accuracy | 14/15 (93.3%) |
| Synthesis accuracy | 11/15 (73.3%) |
| Citation accuracy | 0/28 (0.0%) |
| Refusal recall | 9/10 (90.0%) |
| Refusal precision | 9/11 (81.8%) |

## After citation fix

Run date: 2026-09-07T21:12:18.687Z
Git commit: not provided
Deployment: live backend via configured production environment

| Metric | Value |
|---|---:|
| Overall hallucination rate | 0/40 (0.0%) |
| Overall recall@5 | 29/30 (96.7%) |
| Exact lookup accuracy | 14/15 (93.3%) |
| Synthesis accuracy | 12/15 (80.0%) |
| Citation accuracy | 29/29 (100.0%) |
| Refusal recall | 9/10 (90.0%) |
| Refusal precision | 9/10 (90.0%) |

| Category | Total | Correct | Incorrect | Hallucinated | Recall@5 | Accuracy / Refusal Rate |
|---|---:|---:|---:|---:|---:|---:|
| exact_lookup | 15 | 14 | 1 | 0 | 14 | 93.3% |
| synthesis | 15 | 12 | 3 | 0 | 15 | 80.0% |
| refusal | 10 | 9 | 1 | - | - | 90.0% |

## Comparison: Before vs After citation fix

| Metric | Before | After | Delta |
|---|---:|---:|---:|
| Citation accuracy | 0/28 (0.0%) | 29/29 (100.0%) | +100.0pp |
| Overall recall@5 | 28/30 (93.3%) | 29/30 (96.7%) | +3.4pp |
| Synthesis accuracy | 11/15 (73.3%) | 12/15 (80.0%) | +6.7pp |
| Refusal precision | 9/11 (81.8%) | 9/10 (90.0%) | +8.2pp |
| Overall hallucination rate | 0/40 (0.0%) | 0/40 (0.0%) | — |
| Exact lookup accuracy | 14/15 (93.3%) | 14/15 (93.3%) | — |
| Refusal recall | 9/10 (90.0%) | 9/10 (90.0%) | — |

The root cause of the 0/28 citation accuracy was the system prompt using the literal placeholder `[source: filename.md]`, causing the model to output that exact placeholder text instead of actual source filenames. The fix supplies the real source document names in the prompt and instructs the model to cite only those filenames. Citation accuracy jumped from 0/28 to 29/29 (100%).
