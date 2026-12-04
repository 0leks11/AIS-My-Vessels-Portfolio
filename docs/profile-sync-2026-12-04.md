# Profile synchronization on 4 December 2026

This change continues commit ca3c96b. It keeps the mechatronics layout, featured hardware cases, and Cloudflare deployment configuration.

Oleksii directly confirmed these service records in chat on 4 December 2026:

- MILADY, now BREB TIMBER, IMO 9319430: Engine Cadet, 23 June 2014 to 24 December 2014. These exact dates replace an earlier approximate seven-month description.
- GSL VIOLETTA, IMO 9214202: Third Engineer, February to June 2024. Exact days are not specified. The employment agreement and return ticket are not used as actual boarding or discharge days.

The aggregate timeline describes periodic contracts from June 2014 to June 2024. It does not claim ten years of accumulated time on board. Rank names do not imply an uninterrupted promotion sequence.

The About text now focuses on practical embedded and electromechanical work for art studios and exhibition teams. Existing project stages remain unchanged.

`resume-source/cv_mechatronics.html` is the source for the main two-page CV. `scripts/build_profile_cv.py` renders it with WeasyPrint 70 and checks its key facts with pypdf. The extended and legacy technical-parts PDFs retain their existing designs with the previously audited degree and sea-time corrections.

`cloudflare-worker/data-updates/2026-12-04-confirmed-service.sql` changes only the two confirmed service histories. It leaves vessel identities, coordinates, tracks, comments, and analytics intact. The seed contains the same histories.

Verification: existing application test passed. The two-page CV passed text checks and visual review. The frontend production build is required before release. Production readback must confirm both service histories and the new About text.
