/* Course structure — single source of truth for sidebar nav, progress tracking, and prev/next links. */
const STR_COURSE = {
  title: "The Rental Loophole",
  subtitle: "A step-by-step course in rental property tax strategy — from the STR loophole to long-term holds",
  sections: [
    {
      label: "Start Here",
      items: [
        { id: "home", title: "Course Overview", file: "index.html" }
      ]
    },
    {
      label: "Part 1 · The Legal Foundation",
      items: [
        { id: "m01", title: "1. Why the Loophole Exists", file: "modules/01-passive-loss-basics.html", minutes: 14 },
        { id: "m02", title: "2. The 7-Day Average Stay Rule", file: "modules/02-seven-day-rule.html", minutes: 16 },
        { id: "m03", title: "3. Material Participation: 7 Tests", file: "modules/03-material-participation.html", minutes: 18 },
        { id: "m04", title: "4. Documentation & Audit-Proofing", file: "modules/04-documentation.html", minutes: 12 }
      ]
    },
    {
      label: "Part 2 · The Money",
      items: [
        { id: "m05", title: "5. Cost Segregation & Bonus Depreciation", file: "modules/05-cost-segregation-bonus-depreciation.html", minutes: 20 },
        { id: "m06", title: "6. Case Study: The Full Numbers", file: "modules/06-case-study-numbers.html", minutes: 16 },
        { id: "calc", title: "🧮 Tax Savings Calculator", file: "tools/calculator.html", tool: true },
        { id: "m07", title: "7. Schedule C vs. Schedule E", file: "modules/07-schedule-c-vs-e.html", minutes: 12 },
        { id: "m09", title: "8. The 20% QBI Deduction", file: "modules/09-qbi-199a.html", minutes: 10 }
      ]
    },
    {
      label: "Part 3 · Structure & Scaling",
      items: [
        { id: "m08", title: "9. Entity, Financing & Insurance", file: "modules/08-entity-financing-insurance.html", minutes: 14 },
        { id: "m11", title: "10. Tax-Free Cash-Out Refinancing", file: "modules/11-cash-out-refinance.html", minutes: 15 },
        { id: "m10", title: "11. Selling, Recapture & 1031s", file: "modules/10-depreciation-recapture-1031.html", minutes: 16 }
      ]
    },
    {
      label: "Part 4 · Execution",
      items: [
        { id: "m12", title: "12. Year-by-Year Action Checklist", file: "modules/12-action-checklist.html", minutes: 10 },
        { id: "m13", title: "13. Audit Risks & Common Mistakes", file: "modules/13-audit-risks.html", minutes: 14 },
        { id: "m14", title: "14. State, Local & Platform Risk", file: "modules/14-state-local-rules.html", minutes: 10 },
        { id: "m16", title: "15. Search-to-First-Guest Checklist", file: "modules/16-acquisition-checklist.html", minutes: 22 }
      ]
    },
    {
      label: "Part 5 · Advanced Strategy",
      items: [
        { id: "m17", title: "16. The Rehab → STR → LTR → Refi Combo", file: "modules/17-rehab-str-ltr-refi-combo.html", minutes: 26 }
      ]
    },
    {
      label: "Reference",
      items: [
        { id: "m15", title: "17. Glossary & Resources", file: "modules/15-glossary-resources.html", minutes: 8 }
      ]
    }
  ]
};

/* Flat ordered list (excludes the calculator tool) for prev/next paging. */
STR_COURSE.flatModules = STR_COURSE.sections
  .flatMap(s => s.items)
  .filter(i => !i.tool && i.id !== "home");

STR_COURSE.all = STR_COURSE.sections.flatMap(s => s.items);
