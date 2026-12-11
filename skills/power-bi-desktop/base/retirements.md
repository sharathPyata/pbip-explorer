# Retirements and deprecations

Apply this file whatever the cutoff: it says what will stop working, so new designs should avoid these features even when the target release still has them. Unlike the other `base/` files, it is kept current, so it includes retirements announced after September 2026 (the announcement month is in brackets).

| Item | Status | Use instead |
|---|---|---|
| Q&A visual, Q&A button, Q&A in dashboards, mobile and embedding, Q&A setup (synonyms, teach Q&A) | Retirement announced [2026-01] for December 2026, then moved to **February 2027** (announced 10 September 2026). Then Q&A stops working and reports show an error in place of Q&A visuals. No Copilot replacement for embedded (PaaS) Q&A. | Copilot; narrative visual; Prep data for AI |
| R and Python visuals (`scriptVisual`, `pythonVisual`) and R-powered custom visuals | Retire **May 2027** (announced 9 November 2026). They stop working in the service, even in reports published earlier, and are removed from later Desktop releases. Python and R scripts in Power Query are not affected. | Built-in visuals, AppSource custom visuals (for example Deneb), Fabric notebooks or Fabric apps |
| Map and Filled map (Bing) | Deprecation scheduled, date not set | Azure Maps (check region support), Shape map |
| Standalone Power BI Copilot (web, Home, Teams, mobile) and app-scoped Copilot in workspace apps | Standalone support planned to end by the end of January 2027; app-scoped Copilot removed in January 2027 (announced [2026-11]). Microsoft Copilot becomes the default Copilot in the service from 8 December 2026 (tenant setting). | Copilot inside reports (stays in Desktop and the service); Microsoft Copilot |
| Old Desktop file picker | Removed [2026-04]. From October 2026, Desktop releases from March 2026 or earlier can't save or share to OneDrive and SharePoint. | Current Desktop |
| PBIR-Legacy (`report.json`) | Converted to PBIR on edit from September 2026 [2026-09] | PBIR |
