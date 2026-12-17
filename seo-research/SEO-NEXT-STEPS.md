# INSYRAA: next SEO priorities

## Baseline — 17 December 2026

Google read [the sitemap](https://insyraa.com/sitemap.xml) and discovered 21 URLs. A separate live crawl found that all 21 returned HTTP 200, declared their own canonical URL and allowed indexing. Google’s [Page indexing](https://search.google.com/search-console/index?resource_id=https%3A%2F%2Finsyraa.com%2F) and [Performance](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Finsyraa.com%2F) reports were still processing. URL Inspection provided these individual results:

| URL | Google index status at inspection | Action on 17 December |
|---|---|---|
| `/` | Indexed | No request needed |
| `/services/web-mobile-development` | Discovered – currently not indexed | Google confirmed the URL was added to its priority crawl queue |
| `/services/ai-automation` | Discovered – currently not indexed | Search Console confirmed “Indexing requested” |

These requests do not establish indexing, and the other 18 URLs were not individually inspected. Check the reports again on 18 December or once processing finishes. If Google reports an exclusion, check its reason, last crawl, rendered page and chosen canonical before changing the URL.

## Tamil Nadu service-page improvements

At baseline, only the homepage and `/work` linked directly to the three case studies. The [Tamil Nadu review](TAMIL-NADU.md) informed 18 buyer questions across all eight services. Six services now link to a relevant case study, and those studies link back to the services. The branding and SEO pages lead to the QR colour preview and the live XML sitemap respectively.

| Page | Buyer question | Supporting example |
|---|---|---|
| [AI automation](https://insyraa.com/services/ai-automation) | What can an AI assistant collect, and what does the visitor approve? | [How the assistant turns an enquiry into a project brief](https://insyraa.com/work/ai-discovery-brief-engine) |
| [Web & mobile development](https://insyraa.com/services/web-mobile-development) | What happens to a lead if an email notification fails? | [How the enquiry dashboard stores and tracks leads](https://insyraa.com/work/enquiry-admin-operations) |
| [Security engineering](https://insyraa.com/services/network-infrastructure) | How do staff access submitted enquiries? | [How access to the enquiry dashboard works](https://insyraa.com/work/enquiry-admin-operations) |
| [QR generator](https://insyraa.com/tools#qr-code-generator) | Can I generate a QR code without sending its contents to a server? | [How QR codes are generated in the browser](https://insyraa.com/work/browser-local-qr-studio) |

The linked examples describe INSYRAA’s own systems. Evidence: `server/src/routes/ai.ts`, `client/src/components/chat/SynergyXConsultant.tsx`, `server/src/routes/enquiries.ts`, `client/src/pages/admin/AdminDashboardPage.tsx` and `client/src/pages/ToolsPage.tsx` in `Nexoracrew-new-main/`.

## Measure the outcome

1. **Once Search Console has data:** review each service URL’s indexed status and actual queries. Separate searches for INSYRAA from searches for a service. The synthetic queries in `KEYWORD-COMBINATIONS.csv` test internal search only.
2. **Track successful enquiries:** distinguish the organic landing page from the contact form, wizard or AI assistant used to submit. Count a completion once the server confirms the save. Keep names, contact details, chat messages, form text and reference numbers out of analytics.
3. **After a full reporting period:** compare non-brand impressions, clicks and completed organic enquiries by landing page over equivalent 28-day periods. If impressions rise but few people click, review the title against the actual queries. If clicks rise without enquiries, review the example, offer and contact flow. Create a new page only where a distinct user need warrants a separate answer.
