1. Predict before delegating
I did a live check for the data rendering correctly based on the results in the video.

2. Direct Copilot and audit its output
<img src="suggestion.png" alt="suggestion">

I choose to receive help from ai to implement pagination. I accepted the implementation
presented to me because this is a common pattern that is available in many articles as well.
The evidence correctly supported the implementation because the state of the pages seems to correcly
limit the number of rows per page and correcly enables switching between pages.


3. Check three things automatically

 ✓ src/test/data-processing.test.ts (3 tests) 11ms
   ✓ Homework Assignment - Requirement #3 Acceptance Tests (3)
     ✓ 1. verification.csv: normalized types and all-record metrics match independent calculations; blank and zero differ 3ms
     ✓ 2. edge-cases.csv: counts, first-valid-duplicate handling, and quoted/newline text are correct 1ms
     ✓ 3. Combined filters and sorting: expected matching IDs/metrics, unchanged source order, and matching export contents 6ms

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  00:02:52
   Duration  117ms (transform 47%, tests 22%, import 19%, worker 12%)

