# Test-health inputs from Hesperus (2026-11-30)

1. **flake census:** every red from 7 days of CI (220 runs) and 386 local gates, grouped by class. Some classes are fixed since, by #377, #380, #389, #395, #398, #400, #402, #403, #405.
2. **#333 backlog, reconciled on 11-23:** rows still true at that date, in bundles. Group C is test quality (~300 rows): rows that can't fail, wait on clocks, or check the wrong thing. Bundles C9, C10, C13 and C14 have landed since, through #398. The rest is as of 11-23.

"R" in these notes is Rabscuttle, a maintainer.
