---
type: fixed
---

{"checkId":"chk_32","workOrder":"WO-8","requirements":{"toCheck":["REQ-001"],"photos":[],"files":[],"markdown":"### REQ-001: Show the invoice count\nAcceptance criteria:\n- The Invoices page header shows the number of invoices in the list."},"pullRequest":{"number":32,"title":"WO-8: invoice count in header","description":"Adds the count.","changedFiles":["src/pages/invoices.tsx","src/pages/invoices.test.tsx"],"diff":"+ <h1>Invoices ({invoices.length})</h1>\n+ it(\"shows the invoice count in the header\", ...)"},"context":{"rules":[],"protectedPaths":[]},"otherPullRequests":[]}
