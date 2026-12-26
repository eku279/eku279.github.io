# План дня за світлом · Plan your day around the power

https://eku279.github.io/den/

A free page for families living with power cuts, in Ukrainian with an English switch. A parent picks the outage group (Odesa and the region) or taps the hours without power, ticks what the home is like and what needs doing, and gets a timed plan to tick off, copy or print.

**Schedule.** Loaded from the open data project [outage-data-ua](https://github.com/uapowerguardkit/outage-data-ua) (MIT), file `data/odesa.json`. If it doesn't load, or the day isn't published yet, the page says so and people enter the hours by hand.

**Rules the planner keeps** (function `makePlan` in `index.html`): heavy appliances run one at a time, only when someone is home and awake, and not in the first half hour after power returns; laundry ends at least half an hour before a cut; vacuuming stays between 08:00 and 22:00. `node den/test.js` checks this on 60,000 random days.

The safety advice comes from the State Emergency Service of Ukraine and the CDC (links at the foot of the page, checked 26 December 2026). Task lengths are estimates. Every text is written as `['Ukrainian', 'English']`.

This is a draft. No electrician or emergency worker has checked it yet. Corrections are welcome: [open an issue](https://github.com/eku279/eku279.github.io/issues/new).

The page sends nothing about the family anywhere. What people enter stays in their browser (`localStorage`, key `light-day`).
