---
type: fixed
---

{"workOrder":"WO-5","name":"Archive old invoices","status":"In Review","repo":"acme/billing-api","approvedSpecVersion":3,"openQuestions":0,"pullRequests":[{"number":44,"state":"open","headSha":"ab12cd3","latestCheck":{"id":"chk_44","status":"completed","results":[{"requirementId":"REQ-001","verdict":"met","evidence":"src/archive.ts archives invoices older than the cutoff."},{"requirementId":"REQ-002","verdict":"unclear","evidence":"","gaps":"The requirement says archived invoices stay reachable, but not from where. The change keeps them in the API only."}]}}],"comments":[],"recentRuns":[{"kind":"build","status":"reported","commit":"ab12cd3"}]}
