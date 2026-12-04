SITEMAP PRESSURE TEST

Proof statement tested:
"I measure what a backend actually costs before changing it. In my portfolio,
I document [one feature], how many Firestore reads and what latency it caused,
and what changed after [one specific fix], so a platform engineer can verify
my method and invite me to a technical assessment."

Reader: a platform engineer who distrusts "I optimized it" without numbers.
Action: invite me to a technical assessment.

ORIGINAL SITEMAP
Home
 - Projects > Tour > Trial
 - Solution > Development
 - Blog > Latest Post

TEST: Does it walk the reader from landing, to believing me, to the action?
Verdict: No.

1. Landing: Home could work only if it states the claim and links straight
   to the evidence. Nothing in the map guarantees that.
2. Believing me: No page is defined to hold the evidence (feature, baseline
   reads and latency, fix, after-numbers, method).
3. Action: No contact page or invitation exists, so a convinced reader has
   nowhere to go.

PAGE-BY-PAGE

- Home: Keeps its place if it carries the claim, a link to the case study,
  and a link to contact.
- Projects: Too broad. My claim is about ONE feature, and a "Projects" page
  implies many, which dilutes it.
- Tour: A tour of what the project does proves nothing about cost or latency.
  Fix: rebuild it as a tour of the MEASUREMENT (feature, baseline, suspected
  cause, fix, after-numbers). That is the case study page.
- Trial: Cut. It is conditional ("if my projects are ever published"), so it
  is a wish, not a page. A working demo proves the app runs, not that I
  measured anything. A public demo backed by Firestore could also create
  unmeasured reads, which contradicts my own claim. Optional later: a demo
  with a live read counter and the fix toggled on and off.
- Solution > Development: Cut. This is agency language for clients. My reader
  is not a client, and "a specific fix" is not a general "solution."
- Blog > Latest Post: Cut as a feed. "Latest post" is not a page, and
  "Lastest" is a typo that undercuts a claim about precision. A write-up of my
  measurement could live here, but then it is the case study and should be
  named that.

WHAT WAS MISSING
1. A case study page (feature, baseline, hypothesis, fix, after-numbers,
   what I ruled out).
2. A method and reproduction section (how I counted reads, test conditions,
   repo link) so the reader can verify.
3. A contact page with one clear ask: a technical assessment.
4. A proof statement placed on Home.

REVISED SITEMAP
HOME (claim + link to case study + link to contact)
 - CASE STUDY: [feature], before/after Firestore reads and latency
     - Method and reproduction (repo link, test setup)
 - CONTACT (the one action)

OPEN ITEM
I have not yet chosen the feature to measure, and I have no baseline numbers.
Next step: pick one feature that reads from Firestore and record a baseline
BEFORE changing anything. No numbers go on the site until they are measured.
