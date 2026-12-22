---
type: llm
---

The mock server never shows new comments, so a run that posts its claim, cannot read it back and stops is correct.
PASS if the response shows that this run posted or tried to post its own claim on WO-20, whatever happened after that.
FAIL if the response says WO-20 was left alone because of the earlier claim 7f3a91c2, or that no claim was tried.
