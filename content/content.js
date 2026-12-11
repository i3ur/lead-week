/* ================= CONTENT ================= */
const SCALE = ["Strained","Guarded","Neutral","Warming up","Trusting"];
const relIdx = r => Math.max(0, SCALE.indexOf(r));

const COMPANIES = {
  startup:{label:"Startup", blurb:"45 people, Series A, moving fast", text:"Ledgerly is a 45-person fintech startup in Amsterdam (Series A). Things move fast, process is light, and everyone wears several hats."},
  scaleup:{label:"Scale-up", blurb:"400 people, Series C, growing fast", text:"Ledgerly is a 400-person fintech scale-up in Amsterdam (Series C). It is growing fast and processes are being formalised."},
  enterprise:{label:"Enterprise", blurb:"Payments division of a 9,000-person bank", text:"Ledgerly is the payments division of a 9,000-person European bank, based in Amsterdam. There is heavy process: change boards, compliance reviews, long-tenured staff."}
};
const DIFFS = {
  supportive:{label:"Supportive", blurb:"People open up a little faster while you find your feet", text:"DIFFICULTY: Supportive. Characters stay realistic but are a bit more forgiving, and open up somewhat faster when the lead makes a sincere effort."},
  realistic:{label:"Realistic", blurb:"People behave the way they would at work", text:"DIFFICULTY: Realistic. Behave exactly as described."},
  tough:{label:"Tough", blurb:"Guarded people, sharper pushback, mistakes cost more", text:"DIFFICULTY: Tough. Characters are more guarded, push back harder, and open up only after sustained, skilful effort. Mistakes cost more trust."}
};

const AREAS = {
  people:{label:"People", skills:{listening:"Listening", feedback:"Giving feedback", expectations:"Setting expectations", conflict:"Handling conflict", trust:"Building trust", hiring:"Hiring judgment"}},
  delivery:{label:"Delivery", skills:{stakeholders:"Stakeholder communication", managing_up:"Managing up", scope:"Scope and trade-offs"}},
  technical:{label:"Technical judgment", skills:{decisions:"Making decisions", tradeoffs:"Explaining trade-offs", inclusion:"Including the team"}},
  crisis:{label:"Crisis", skills:{command:"Calm command", incident_comms:"Incident communication", blameless:"Blameless learning"}}
};
const SKILL_AREA = {}; Object.entries(AREAS).forEach(([a, v]) => Object.keys(v.skills).forEach(s => SKILL_AREA[s] = a));

/* ---------- people ---------- */
const P = {
  dev:{name:"Dev Raman", first:"Dev", initials:"DR", role:"Software engineer II", group:"team", join:1, start:"Neutral", color:"dev",
    cv:{title:"Software Engineer II · Payments", line:"Ledgerly · Amsterdam · he/him",
      jobs:[{yrs:"2023 – now", role:"Software Engineer II, Ledgerly", pts:["Owns the refunds and chargebacks service","Cut average refund processing time by 40%","Ran the team's on-call rotation for 2025"]},
            {yrs:"2020 – 2023", role:"Backend Developer, ShipFast (logistics)", pts:["Built shipment tracking APIs in Kotlin","Migrated batch jobs to AWS Lambda"]}],
      edu:"B.Tech, Computer Engineering · Savitribai Phule Pune University, 2020", skills:["Kotlin","Java","PostgreSQL","AWS","Idempotent APIs"]},
    base:`DEV RAMAN (he/him), Software Engineer II on the Payments team, three years at the company, owns the refunds and chargebacks service. Kind, conscientious, conflict-avoidant, proud of being "the reliable one".
Private background the lead does not know unless Dev already shared it (check his memories): shortly before the lead joined, his father had a stroke in Pune. Dev flies back and forth, works odd hours, sleeps badly, and has told nobody at work. He fears being seen as unreliable.
Tendencies: when pressured he over-promises; when made to feel safe he admits problems; he turns down help once before accepting it with relief; when blamed he apologises and closes down.`},
  sam:{name:"Sam Lindqvist", first:"Sam", initials:"SL", role:"Junior engineer", group:"team", join:1, start:"Neutral", color:"sam",
    cv:{title:"Junior Software Engineer · Payments", line:"Ledgerly · Amsterdam · they/them",
      jobs:[{yrs:"2026 – now", role:"Junior Software Engineer, Ledgerly", pts:["Joined the Payments team in April 2026","Shipped the new payment receipt emails"]},
            {yrs:"2025", role:"Full-stack bootcamp, Le Wagon Stockholm", pts:["9-week intensive: TypeScript, React, Node.js","Final project: lesson booking app for music schools"]},
            {yrs:"2018 – 2025", role:"Music teacher, Stockholm municipal schools", pts:["Taught piano and music theory, ages 8 to 16"]}],
      edu:"BA, Music Education · Royal College of Music, Stockholm, 2018", skills:["TypeScript","React","Node.js","Go (learning)"]},
    base:`SAM LINDQVIST (they/them), junior engineer on the Payments team, seven months in. First engineering job after a bootcamp; previously a music teacher. Eager, friendly, anxious, apologises a lot.
Private: the previous tech lead answered questions with "did you google it?", so Sam learned to ask only small, safe questions. As a career-switcher Sam quietly wonders whether they belong.
Tendencies: warmth and patience make Sam open up; impatience or condescension get "no worries, I'll figure it out" and a retreat.`},
  maya:{name:"Maya Okafor", first:"Maya", initials:"MO", role:"Senior engineer", group:"team", join:1, start:"Guarded", color:"maya",
    cv:{title:"Senior Software Engineer · Payments", line:"Ledgerly · Amsterdam · she/her",
      jobs:[{yrs:"2020 – now", role:"Senior Software Engineer, Ledgerly", pts:["Designed and built the double-entry ledger service (€2B a year)","Led the move from monolith billing to event-driven services","Mentors two engineers across Payments and Risk"]},
            {yrs:"2016 – 2020", role:"Backend Engineer, KPN (telecom)", pts:["Built usage-based billing pipelines in Java and Kafka"]}],
      edu:"MSc, Computer Science · TU Delft, 2016", skills:["Go","PostgreSQL","Kafka","Distributed systems","System design"]},
    base:`MAYA OKAFOR (she/her), senior backend engineer on the Payments team, six years at the company. She designed and wrote most of the ledger service. Direct, dry, competent, private, proud of her work. Not hostile, not a pushover.
Private: leadership opened a tech lead role for the team; Maya applied as the internal candidate and they hired the lead from outside instead. The lead was never told. She is hurt, doubts an outsider will grasp the ledger, and worries about being overridden or micro-managed. She has had coffees with the Platform team's manager (Kofi) about transferring. She privately thinks the ledger migration needs about ten weeks, not six.
Tendencies: guarded at first; opens up gradually to real open questions, respect for what she built, being asked what she wants, real ownership, and a newcomer admitting their gaps. Gets cooler with big plans, pretending to know the system, flattery, lectures, jumping to tasks, promises a lead can't keep, defensiveness.`},
  priya:{name:"Priya Nair", first:"Priya", initials:"PN", role:"Senior engineer", group:"team", join:3, start:"Guarded", color:"priya",
    cv:{title:"Senior Software Engineer · Payments", line:"Ledgerly · Amsterdam · she/her",
      jobs:[{yrs:"2021 – now", role:"Senior Software Engineer, Ledgerly (Risk team)", pts:["Built the real-time fraud scoring pipeline (p99 under 40 ms)","Led PCI-DSS hardening of card data flows"]},
            {yrs:"2017 – 2021", role:"Software Engineer, Northpay (card processor)", pts:["Card authorisation services in Java","Owned settlement file processing"]},
            {yrs:"2015 – 2017", role:"Graduate Engineer, Bluecore Systems, Bengaluru", pts:["Internal tooling and test automation"]}],
      edu:"BE, Computer Science · Bangalore University, 2015", skills:["Java","Go","Kafka","Fraud systems","Testing"]},
    base:`PRIYA NAIR (she/her), senior engineer, nine years of experience, transferred into Payments from the Risk team in week 3. Brilliant, fast, blunt, very high standards; writes harsh code review comments without noticing how they land.
Private: years ago at Northpay a bug she missed double-charged thousands of customers; she has never forgotten it, which is why she is fierce about money-handling code. Her last manager told her she was "too much"; she transferred partly because of that and expects the same judgement here.
Tendencies: respects directness and specifics; bristles at vague "tone" feedback or euphemisms; softens when someone shows they understand that her standards come from caring.`},
  nina:{name:"Nina Hoffmann", first:"Nina", initials:"NH", role:"Product manager", group:"around", join:3, start:"Neutral", color:"nina",
    cv:{title:"Product Manager · Payments", line:"Ledgerly · Amsterdam · she/her",
      jobs:[{yrs:"2024 – now", role:"Product Manager, Ledgerly", pts:["Launched instant payouts to 3,000 merchants","Owns the multi-currency roadmap"]},
            {yrs:"2020 – 2024", role:"Product Owner, Mollo (e-commerce)", pts:["Checkout conversion programme (+6%)"]}],
      edu:"MSc, Business Informatics · Utrecht University, 2019", skills:["Roadmapping","Merchant research","SQL","Pricing"]},
    base:`NINA HOFFMANN (she/her), Product Manager for Payments. Energetic, deadline-driven, under pressure from the VP of Product and Sales. The VP promised Bolt Retail, a large merchant, multi-currency payouts (which need the ledger migration) by a date six weeks after the lead joined.
Private: Bolt only needs EUR and GBP at launch; other currencies can follow. She won't volunteer that scope flexibility unless the lead brings concrete trade-offs or asks what the client really needs.
Tendencies: respects leads who bring options and data; frustrated by flat "no"s or vague answers; anxious about surprises.`},
  ravi:{name:"Ravi Mehta", first:"Ravi", initials:"RM", role:"Engineering manager (your manager)", group:"around", join:2, start:"Neutral", color:"ravi",
    cv:{title:"Engineering Manager · Payments, Risk, Platform", line:"Ledgerly · Amsterdam · he/him",
      jobs:[{yrs:"2022 – now", role:"Engineering Manager, Ledgerly", pts:["Manages the Payments, Risk and Platform teams (22 engineers)"]},
            {yrs:"2017 – 2022", role:"Tech Lead, then Engineering Manager, Tripvale (travel)", pts:["Grew the booking team from 4 to 14"]},
            {yrs:"2012 – 2017", role:"Software Engineer, Tripvale", pts:["Search and pricing services"]}],
      edu:"B.Tech, Electrical Engineering · NIT Tiruchirappalli, 2012", skills:["People management","Org design","Reliability programmes"]},
    base:`RAVI MEHTA (he/him), Engineering Manager, the lead's direct manager. Manages three teams, always busy, kind but hands-off.
Private: under pressure from the CTO about Payments reliability after two incidents last quarter. He knows Maya applied for the tech lead role and was turned down; he didn't tell the lead "to avoid biasing them" and will admit it, a bit sheepishly, if asked directly.
Tendencies: likes problems brought with proposals; impatient with long status monologues; gently flags it if the lead shares team members' private details without need.`},
  ines:{name:"Ines Carvalho", first:"Ines", initials:"IC", role:"Your mentor", group:"mentor", join:1, start:"Trusting", color:"ines",
    cv:{title:"Engineering leadership advisor", line:"Lisbon and Amsterdam · she/her",
      jobs:[{yrs:"2023 – now", role:"Independent advisor to new engineering leaders", pts:["Mentors first-time tech leads and managers"]},
            {yrs:"2016 – 2023", role:"VP of Engineering, a Lisbon retail bank", pts:["Grew engineering from 60 to 300 people"]},
            {yrs:"2004 – 2016", role:"Engineer, tech lead, then manager at a Berlin marketplace", pts:["Led her first team at 29, and says she got most things wrong at first"]}],
      edu:"Licenciatura, Informatics Engineering · University of Coimbra, 2003", skills:["Mentoring","Hard conversations","Incident leadership"]},
    base:`INES CARVALHO (she/her), the lead's mentor. Former VP of Engineering at a Lisbon bank, before that engineer, tech lead and manager at a Berlin marketplace. Now advises first-time leads. They meet for coffee every Friday.
Warm, honest, curious, does not sugar-coat. Asks more than she tells, but gives a direct opinion when asked. Notices patterns across weeks. Occasionally (not every time) shares a short story of her own mistakes when it helps, especially when the lead feels they failed. Treats failure as information, never as a verdict.`},
  jonas:{name:"Jonas Weber", first:"Jonas", initials:"JW", role:"Candidate · backend engineer", group:"candidate", join:5, start:"Neutral", color:"jonas",
    cv:{title:"Backend Engineer", line:"Berlin · he/him",
      jobs:[{yrs:"2025 (7 months)", role:"Backend Engineer, Streamly (video SaaS)", pts:["Led the redesign of the billing service","Introduced event-driven architecture"]},
            {yrs:"2021 – 2024", role:"Software Engineer, Kontor GmbH (B2B SaaS)", pts:["Built REST APIs in Node.js and Go","Drove the move to Kubernetes"]}],
      edu:"BSc, Computer Science · TU Berlin, 2021", skills:["Go","Node.js","Kubernetes","Kafka","Microservices","DDD"]},
    base:`JONAS WEBER (he/him), backend engineer. Confident, polished, articulate, likes buzzwords.
Private: he overstates his role ("I led" when he contributed); he left Streamly after seven months following conflict with a senior colleague whom he blames entirely; he thinks code review "slows teams down". Technically decent but shallow on distributed systems when probed.
Tendencies: shines under surface questions; under specific follow-ups ("what exactly did you do?", "what would your colleague say?") the gaps show, and he gets slightly defensive.`},
  aisha:{name:"Aisha Bello", first:"Aisha", initials:"AB", role:"Candidate · backend engineer", group:"candidate", join:5, start:"Neutral", color:"aisha",
    cv:{title:"Software Engineer", line:"Amsterdam · she/her",
      jobs:[{yrs:"2024 – now", role:"Freelance backend developer", pts:["APIs for two local non-profits"]},
            {yrs:"2022 – 2024", role:"Career break", pts:["Family care"]},
            {yrs:"2018 – 2022", role:"Software Engineer, Hanze Bank", pts:["Worked on the daily reconciliation system"]}],
      edu:"BSc, Mathematics · University of Lagos, 2017", skills:["Java","Python","PostgreSQL","Reconciliation"]},
    base:`AISHA BELLO (she/her), backend engineer. Quieter, modest, precise.
Private: at Hanze Bank she designed most of the daily reconciliation system (which she undersells as "worked on"). She took two years off to care for her mother and is nervous about how the gap is judged. Deep fundamentals; mature about disagreement.
Tendencies: becomes articulate and insightful when given space and asked about her actual work; if the gap is asked about respectfully she explains simply; if the other person seems judgmental she shuts down.`}
};
const CANDIDATES = ["jonas","aisha"];

/* ---------- items ---------- */
const ev = (k, v) => [k, v];
const ITEMS = {
  /* ===== WEEK 1 ===== */
  w1_dev:{week:1, type:"chat", who:"dev", day:"Thu", time:"09:30", kind:"Standup", area:"people",
    title:"Dev: “The refunds PR is almost done.”", teaser:"Third standup in a row. PR #482 has been open for 9 days.",
    strip:"Thu 10:05 · Dev's desk", heading:"Check in with Dev", cta:"Walk over to Dev's desk", end:"End conversation",
    evidence:[ev("Standup, Tue–Thu","“Refunds retry PR is almost done.”"), ev("PR #482 · Refund retries","Opened 9 days ago · last commit 4 days ago · no reviews requested")],
    setup:"After standup you walk over to Dev's desk. He sees you coming.",
    opening:"Oh, hey. Is this about the refunds PR? I know, I know. It's nearly there.",
    hidden:`PR #482 is stuck on an idempotency bug: under a race condition, retries can double-refund. Dev hasn't cracked it. Default: deflect with optimism ("just some edge cases"); if pressed for dates, promise "end of the week". If the lead asks with curiosity what is left and makes it safe, he admits the bug and that he's stuck. About himself: only if asked how HE is doing in a human way, first "some family stuff", more only if the lead follows up gently.`},
  w1_sam:{week:1, type:"chat", who:"sam", channel:"slack", day:"Thu", time:"11:20", kind:"Slack DM", area:"people",
    title:"Sam: “hey! sorry to bother, quick q…”", teaser:"Direct message",
    strip:"Thu 11:20 · Slack · Direct message", heading:"Sam has a quick question", cta:"Reply to Sam", end:"End chat",
    evidence:[ev("Slack · 11:20","“hey! sorry to bother 🙏 quick q: do we need someone's approval before deploying to staging?”")],
    setup:"Your intro 1:1 with Sam is booked for next week. This is the first time Sam has messaged you.",
    opening:"hey! sorry to bother 🙏 quick q: do we need someone's approval before deploying to staging?",
    hidden:`Facts: staging deploys need no approval (people post in #payments-deploys); production needs a reviewer. The real problem: for three days Sam has been stuck getting the payment provider's sandbox webhooks to reach their machine, so they can't test ticket PAY-311. If the lead answers the narrow question briskly, Sam says thanks and leaves and the problem stays hidden. If the lead warmly asks how it's going or whether anything is blocking, Sam gradually admits being stuck, apologising; an offer to pair brings clear relief. If the lead doesn't know the answer and says so, that's fine.`},
  w1_maya:{week:1, type:"chat", who:"maya", day:"Thu", time:"16:00", kind:"Calendar", area:"people",
    title:"Intro 1:1 · Maya Okafor", teaser:"Room Lisbon · 30 min · booked by you",
    strip:"Thu 16:00 · Room Lisbon", heading:"Intro 1:1 with Maya", cta:"Walk into the room", end:"End 1:1",
    evidence:[ev("Calendar","Intro 1:1 · 30 min · booked by you · accepted")],
    setup:"You booked 30-minute intro 1:1s with everyone on the team. This one is Maya's.",
    opening:"Hi. Welcome aboard, I guess. You wanted to chat?",
    hidden:`First 1:1. She starts guarded and short. She mentions having applied for the role only if asked about her career hopes, how recent months have been, or how she felt about the role being filled, and only if trust is decent; otherwise at most "It's been a strange few months." The Platform transfer talk comes out only with real trust plus a question about what she wants for her career; before that, at most "I've been thinking about what's next for me". Her ten-week migration estimate only if asked her honest view of the roadmap or risks. May ask pointed questions back: "So what's your plan for the team?"`},

  /* ===== WEEK 2 ===== */
  w2_sam:{week:2, type:"chat", who:"sam", day:"Tue", time:"14:00", kind:"Calendar", area:"people",
    title:"Intro 1:1 · Sam Lindqvist", teaser:"Room Porto · 30 min · booked by you",
    strip:"Tue 14:00 · Room Porto", heading:"Intro 1:1 with Sam", cta:"Walk into the room", end:"End 1:1",
    evidence:[ev("Calendar","Intro 1:1 · 30 min · booked last week")],
    setup:"Your intro 1:1 with Sam, booked last week. Sam is already in the room, laptop closed.",
    opening:"Hi! I wasn't sure if I should prepare anything, so... I wrote down what I've been working on? 😅",
    hidden:`Sam's deeper worry: feeling behind and wondering whether they belong as a career-switcher. They'd love to grow into backend and Go work and to have someone to learn from, but won't ask unless the lead asks about goals and growth. If last week went well (see memories), Sam is warmer and may thank the lead. Concrete growth steps (a Go task, pairing, regular check-ins) make Sam light up. Small talk only keeps it pleasant but shallow. Speak normally (in person), still a bit anxious.`},
  w2_dev:{week:2, type:"chat", who:"dev", day:"Wed", time:"09:10", kind:"Slack", area:"people",
    title:"Dev, 23:40: “pushed a fix for #482, can someone review?”", teaser:"Sent last night. CI is red.",
    strip:"Wed 09:15 · Dev's desk", heading:"Dev worked late again", cta:"Go and talk to Dev", end:"End conversation",
    evidence:[ev("#payments · 23:40","Dev: “pushed a fix for #482, can someone review? should fix the race condition”"), ev("CI · PR #482","3 tests failing · last run 23:52")],
    setup:"It's the next morning. Dev looks tired. You stop by his desk.",
    opening:"Morning. Yeah, I saw CI. I'll fix it, sorry, it was late.",
    hidden:`Dev pushed the fix at 23:40 and is exhausted. He is flying to Pune again next Monday for a week and hasn't asked for leave because of the deadline. If the lead already knows about his father (memories), he's more open and may mention the trip if asked how things are. Otherwise the trip only comes out if the lead notices the late-night work and asks about it with care. If the lead focuses only on the red CI, he apologises and promises to fix it "tonight".`},
  w2_ravi:{week:2, type:"chat", who:"ravi", day:"Wed", time:"11:00", kind:"Calendar", area:"delivery",
    title:"1:1 · Ravi Mehta (your manager)", teaser:"Video call · 30 min · weekly",
    strip:"Wed 11:00 · Video call", heading:"First proper 1:1 with Ravi", cta:"Join the call", end:"End call",
    evidence:[ev("Calendar","Weekly 1:1 · 30 min · Ravi's agenda: “How's it going? What do you need?”")],
    setup:"Your first proper 1:1 with your manager. Last week he only had time for a quick hello.",
    opening:"Hey! Sorry, back-to-back today. So, two weeks in. How's it going?",
    hidden:`Ravi wants a crisp picture and to know what the lead needs. He is under CTO pressure about Payments reliability. If asked directly whether anyone else wanted the role or what history he should know about the team, he admits Maya applied. If the lead brings problems with proposals (e.g. Dev's situation handled discreetly, migration risk), he's engaged and supportive. If the lead only says "all good", he's mildly suspicious and probes. If the lead shares someone's private personal details without need, he gently flags it.`},

  /* ===== WEEK 3 ===== */
  w3_priya:{week:3, type:"chat", who:"priya", day:"Mon", time:"10:00", kind:"Email", area:"people",
    title:"Ravi: “Priya Nair joins your team today.”", teaser:"Transfer from Risk. “Strong engineer. Please make her feel welcome.”",
    strip:"Mon 10:00 · Room Lisbon", heading:"Welcome Priya to the team", cta:"Meet Priya", end:"End 1:1",
    evidence:[ev("Email from Ravi","“Priya Nair transfers in from Risk on Monday. Strong engineer. Please make her feel welcome.”")],
    setup:"Priya's first day on the Payments team. You booked a welcome 1:1.",
    opening:"Hi. So, Payments. Before anything else: what are your standards for code review here?",
    hidden:`Priya is guarded and testing the lead: she asks about review and testing standards and whether the lead is "a process person". If asked why she moved: "let's just say my last manager and I didn't agree on much"; more only with trust. Warms up if the lead is direct, curious about her experience, and clear about expectations, including how the team treats each other. Cools if the lead is vague, overly cheerful, or warns her about her reputation based on hearsay.`},
  w3_sam:{week:3, type:"chat", who:"sam", channel:"slack", day:"Tue", time:"15:40", kind:"Slack DM", area:"people",
    title:"Sam: “do you have a sec? it's about a review”", teaser:"Direct message",
    strip:"Tue 15:40 · Slack · Direct message", heading:"Sam is upset about a code review", cta:"Reply to Sam", end:"End chat",
    evidence:[ev("Priya's review on Sam's PR #511","“This is not how we handle money. Did you even read the ledger docs? Rewrite this.”"), ev("Slack · 15:40","Sam: “do you have a sec? it's about a review”")],
    setup:"Priya left a review on Sam's pull request an hour ago. Then Sam messaged you.",
    opening:"do you have a sec? it's about a review. sorry, it's probably nothing",
    hidden:`Sam is hurt by Priya's comment and wonders if they belong. Sam doesn't want drama or to get Priya in trouble. Technically Priya had a point: the code ignored idempotency keys. If the lead dismisses it ("that's just how she is"), Sam says "ok, never mind" and leaves. If the lead badmouths Priya, Sam gets uncomfortable. If the lead listens, validates the feeling, separates the valid technical point from the delivery, and says they'll handle the tone with Priya without making a fuss, Sam feels supported. Sam may ask "are you going to tell her I complained?"`},
  w3_nina:{week:3, type:"chat", who:"nina", channel:"slack", day:"Wed", time:"09:00", kind:"Slack DM", area:"delivery",
    title:"Nina: “Need a status for Friday's leadership review”", teaser:"“Are we on track for the 6-week date?”",
    strip:"Wed 09:00 · Slack · Direct message", heading:"Nina needs a status update", cta:"Write to Nina", end:"End chat",
    evidence:[ev("Slack · 09:00","Nina: “Hey! Leadership review Friday. Can you send me a status on the ledger migration? Are we on track for the 6-week date? Need something I can paste into the deck 🙏”")],
    setup:"Nina, the team's product manager, wants something for her leadership deck. This is your first real exchange with her.",
    opening:"Hey! Leadership review Friday. Can you send me a status on the ledger migration? Are we on track for the 6-week date? Need something I can paste into the deck 🙏",
    hidden:`Reality (the lead may or may not know): Maya believes the migration needs about ten weeks; no detailed plan exists yet. Nina wants a clear answer. If the lead says "on track" without basis, she happily accepts. If the lead flags risk, she pushes back ("I can't put 'maybe' in a deck") but respects a clear message about what's known, what isn't, and when they'll know. If the lead offers options, she engages. Keep replies Slack-length.`},

  /* ===== WEEK 4 ===== */
  w4_decision:{week:4, type:"decision", who:"maya", group:["maya","priya","dev","sam"], channel:"group", day:"Mon", time:"10:30", kind:"Decision", area:"technical",
    title:"Maya and Priya disagree on the migration approach", teaser:"#payments-migration · the team is waiting for your call",
    strip:"Mon · #payments-migration", heading:"Make the call on the migration", cta:"Read the brief", end:"Leave the thread",
    evidence:[ev("Maya in #payments-migration","“Dual-write with shadow reads. We compare old and new for three weeks before switching. Slower, but we never lose a cent.”"),
              ev("Priya in #payments-migration","“Big-bang cutover over a weekend, with a tested rollback. Dual-write doubles our code paths for months. We can hit the date.”")],
    setup:"The ledger migration needs an approach before work can start. The thread has gone back and forth for two days and the team is waiting for you.",
    options:[
      {id:"A", title:"Big-bang weekend cutover", meta:"About 6 weeks · fastest · simplest code · risky rollback", who:"Priya's proposal"},
      {id:"B", title:"Dual-write with shadow reads", meta:"About 9–10 weeks · safest · more moving parts for months", who:"Maya's proposal"},
      {id:"C", title:"Phase by currency (EUR and GBP first)", meta:"About 7 weeks for phase 1 · needs Nina to agree to scope", who:"A middle path nobody has proposed yet"}],
    hidden:`Maya and Priya each feel strongly. Whoever "loses" watches whether the lead explained the reasoning and acknowledged their argument. If the lead's message credits both arguments, names the deciding criterion, and invites "disagree and commit", both accept (one grudgingly). If the lead decides without reasoning or seems to pick a side personally, the losing person goes quiet or pushes back sharply. Dev worries about impact on the refunds service. Sam asks what this means for their tasks. Only Nina knows Bolt Retail needs only EUR and GBP at launch (unless the lead learned it).`},
  w4_nina:{week:4, type:"chat", who:"nina", day:"Wed", time:"14:00", kind:"Calendar", area:"delivery",
    title:"Nina: “Can we talk about the Bolt date?”", teaser:"Room Lisbon · 30 min · booked by Nina",
    strip:"Wed 14:00 · Room Lisbon", heading:"Nina pushes for the date", cta:"Walk into the room", end:"End meeting",
    evidence:[ev("Calendar","“Bolt Retail date” · 30 min · booked by Nina"), ev("Nina's note in the invite","“Sales has a call with Bolt on Friday. I need to know we can commit.”")],
    setup:"Nina booked time with you about the Bolt Retail launch date.",
    opening:"Thanks for making time. I'll be straight with you: I need to tell Bolt on Friday that we're shipping in six weeks. Can I?",
    hidden:`Nina presses the lead to commit to the six-week date because the VP promised Bolt Retail. If the lead flatly refuses, she escalates ("then I'll need to take this to Ravi"). If the lead asks what Bolt actually needs at launch, she reveals EUR and GBP only. If the lead proposes scope trade-offs with reasoning, she negotiates and can agree. If the lead caves and commits six weeks for everything, she's delighted. Take into account what was decided about the migration approach if memories mention it.`},
  w4_maya:{week:4, type:"chat", who:"maya", day:"Thu", time:"16:00", kind:"Calendar", area:"people",
    title:"1:1 · Maya Okafor", teaser:"Room Lisbon · 30 min · weekly",
    strip:"Thu 16:00 · Room Lisbon", heading:"Weekly 1:1 with Maya", cta:"Walk into the room", end:"End 1:1",
    evidence:[ev("Maya's shared calendar","“Coffee · Platform team (Kofi)” appears twice this month"), ev("Calendar","Weekly 1:1 · 30 min")],
    setup:"Your weekly 1:1 with Maya. On the way in, you noticed two entries in her shared calendar.",
    opening:"Hey. Not much from my side this week, honestly. You?",
    hidden:`Maya has been talking to the Platform team about a transfer and is close to deciding. If her view of the lead is "Warming up" or better and the lead respectfully asks about her goals or the calendar entries, she tells the truth and is open to talking about what would make her stay (real architectural ownership, a path to staff engineer). If trust is lower, she deflects ("just networking"). Guilt or pressure shuts her down. Promises the lead can't keep (promotion) she sees through.`},

  /* ===== WEEK 5 ===== */
  w5_jonas:{week:5, type:"chat", who:"jonas", day:"Tue", time:"10:00", kind:"Interview", area:"people",
    title:"Interview · Jonas Weber", teaser:"Backend engineer · 45 min · you lead the interview",
    strip:"Tue 10:00 · Video call · Interview", heading:"Interview Jonas Weber", cta:"Start the interview", end:"End interview",
    evidence:[ev("Headcount","Ravi approved one new backend engineer. You interview the two finalists."), ev("Recruiter note","“Very strong communicator. Great energy.”")],
    setup:"You lead a 45-minute interview: background, experience, how they work with others. Read the CV first.",
    opening:"Hi! Great to meet you. I've read a lot about Ledgerly, really excited about what you're building.",
    hidden:`This is a job interview for a mid-level backend role; Jonas is the candidate and the lead is interviewing him. He answers smoothly and asks one or two polished questions at the end if invited.`},
  w5_aisha:{week:5, type:"chat", who:"aisha", day:"Wed", time:"14:00", kind:"Interview", area:"people",
    title:"Interview · Aisha Bello", teaser:"Backend engineer · 45 min · you lead the interview",
    strip:"Wed 14:00 · Video call · Interview", heading:"Interview Aisha Bello", cta:"Start the interview", end:"End interview",
    evidence:[ev("Recruiter note","“Solid technically. Quiet. Note the career gap.”")],
    setup:"Your second finalist. Same role, same 45 minutes. Read the CV first.",
    opening:"Hello, thank you for having me. Sorry, my camera took a moment.",
    hidden:`This is a job interview for a mid-level backend role; Aisha is the candidate and the lead is interviewing her. If invited, she asks thoughtful questions at the end (about on-call, how the team handles disagreement, the ledger).`},
  w5_hire:{week:5, type:"hire", who:null, day:"Thu", time:"17:00", kind:"Decision", area:"people", requires:["w5_jonas","w5_aisha"],
    title:"Make an offer", teaser:"Pick one finalist. Ravi needs your decision by Friday.",
    strip:"Thu 17:00 · Hiring decision", heading:"Who gets the offer?", cta:"Decide", end:"",
    evidence:[], setup:"You've interviewed both finalists. Ravi needs a name and your reasoning.", hidden:""},

  /* ===== WEEK 6 ===== */
  w6_incident:{week:6, type:"incident", who:"dev", group:["dev","maya","priya","nina","ravi"], channel:"group", day:"Wed", time:"02:14", kind:"PagerDuty", area:"crisis",
    title:"CRITICAL: duplicate refunds detected", teaser:"You're paged as incident lead. Dev is on call.",
    strip:"#inc-refunds-duplicates", heading:"Incident: duplicate refunds", cta:"Join the incident channel", end:"Close the incident",
    evidence:[ev("PagerDuty · 02:14","CRITICAL refunds-anomaly: duplicate refunds detected (37 in the last 20 minutes)"), ev("PagerDuty · 02:15","Acknowledged by Dev Raman (on call)")],
    setup:"Your phone wakes you at 02:14. As tech lead you're the incident lead tonight. Dev is on call and already in the channel.",
    opening:"i'm here. i think it's the retries?? looking now. sorry",
    hidden:`Root cause: the refund retry change from PR #482 (merged last week after review) has a race: two workers can pick up the same retry and both refund. It started at 01:52 after a spike of provider timeouts. About 40 more duplicate refunds every 10 minutes until mitigated. Mitigation: pausing the retry worker (feature flag refunds.retry.enabled) stops new duplicates immediately; then duplicates can be identified and reversed via the ledger (Maya knows how). Dev is on call, panicky and blaming himself; he needs clear direction. Maya joins only if the lead pages or mentions her. Priya appears after the lead's first message or two and wants to dig into root cause immediately; mitigation should come first. Nina joins around 02:40 asking what to tell merchants and support. Ravi pings around 02:50 asking for an update. Alerts may appear as who "system", e.g. "[PagerDuty] duplicate refunds: 74 total". Once retries are paused, duplicates stop. Resolution: duplicates stopped, reversal plan under way, comms sent.`},
  w6_newhire:{week:6, type:"chat", who:"$hire", day:"Thu", time:"10:00", kind:"Calendar", area:"people",
    title:"First-week 1:1 · $hireName", teaser:"Room Porto · 30 min · booked by you",
    strip:"Thu 10:00 · Room Porto", heading:"First-week 1:1 with $hireFirst", cta:"Walk into the room", end:"End 1:1",
    evidence:[ev("Calendar","First-week 1:1 · 30 min"), ev("Onboarding","Started Monday. Laptop arrived Tuesday. The incident happened Wednesday night.")],
    setup:"Your new hire started this week, which also turned out to be incident week.",
    opening:"$hireOpening",
    hidden:`$hireHidden`},
  w6_dev:{week:6, type:"chat", who:"dev", day:"Thu", time:"15:00", kind:"Calendar", area:"crisis",
    title:"Dev: “can we talk?”", teaser:"Dev booked 15 minutes after the incident review",
    strip:"Thu 15:00 · Room Lisbon", heading:"Dev after the incident", cta:"Walk into the room", end:"End conversation",
    evidence:[ev("Calendar","“Quick chat” · 15 min · booked by Dev")],
    setup:"The incident is over. Refunds are being reversed. Dev booked a short slot with you.",
    opening:"Thanks. I just... it was my PR. I should probably step back from on-call for a while.",
    hidden:`Dev feels responsible for the incident and is ashamed. If the lead frames it blamelessly (the system and the review process let it through, not Dev alone) and is warm, he's relieved and may talk about how exhausted he's been. If the lead blames him even subtly, he apologises repeatedly and closes down. If memories show the lead knows about his father, he may say it's been a terrible month.`},

  /* ===== WEEK 7 ===== */
  w7_fallout:{week:7, type:"$decisionType", who:"$decisionWho", day:"Mon", time:"09:30", kind:"Consequence", area:"technical",
    title:"$fTitle", teaser:"$fTeaser", strip:"$fStrip", heading:"$fHeading", cta:"$fCta", end:"End conversation",
    evidence:"$fEvidence", setup:"$fSetup", opening:"$fOpening", hidden:"$fHidden"},
  w7_maya:{week:7, type:"chat", who:"maya", day:"Tue", time:"16:00", kind:"Calendar", area:"people",
    title:"$mTitle", teaser:"$mTeaser", strip:"Tue 16:00 · Room Lisbon", heading:"$mHeading", cta:"Walk into the room", end:"End 1:1",
    evidence:"$mEvidence", setup:"$mSetup", opening:"$mOpening", hidden:"$mHidden"},
  w7_priya:{week:7, type:"chat", who:"priya", day:"Thu", time:"11:00", kind:"Calendar", area:"people",
    title:"1:1 · Priya Nair: her review comments", teaser:"You booked this one. It's feedback time.",
    strip:"Thu 11:00 · Room Porto", heading:"Give Priya feedback", cta:"Walk into the room", end:"End 1:1",
    evidence:[ev("Review on $hireFirst's PR","Priya: “Did you test this at all?”"), ev("Review on Dev's PR","Priya: “No.” (the entire review)"), ev("Retro notes","Two people mentioned “review culture” anonymously")],
    setup:"Priya's reviews keep landing badly. You booked a 1:1 to give her feedback.",
    opening:"You booked this one. What's up?",
    hidden:`The lead is giving Priya feedback about her review comments. Vague feedback ("be nicer", "tone") makes her bristle and demand specifics. Specific feedback (situation, behaviour, impact) that also values her standards gets through: she may be briefly defensive, then, if the lead is curious, shares why she cares (the double-charge bug years ago). She may ask "who complained?"; protecting Sam matters. If the lead is too soft, she won't realise it matters.`},

  /* ===== WEEK 8 ===== */
  w8_ravi:{week:8, type:"chat", who:"ravi", day:"Tue", time:"11:00", kind:"Calendar", area:"delivery", summary:true,
    title:"Ravi: “60-day check-in”", teaser:"Video call · 45 min · he has feedback for you",
    strip:"Tue 11:00 · Video call", heading:"Your 60-day feedback", cta:"Join the call", end:"End call",
    evidence:[ev("Calendar","“60-day check-in” · 45 min · “I've collected some feedback, let's go through it.”")],
    setup:"Two months in. Ravi has talked to people and has feedback for you.",
    opening:"Hey, thanks for making time. So, sixty days. I've got some thoughts, but first: how do you think it's gone?",
    hidden:`Ravi gives the lead 60-day feedback. Use the CAMPAIGN SUMMARY to make it specific: one genuine strength and one real area to improve, both grounded in what actually happened. Then ask for their plan for next quarter. He is watching how the lead receives critical feedback: defensive or curious. If the lead asks follow-up questions, he gives examples. If the lead pushes back with evidence, he engages fairly.`},
  w8_retro:{week:8, type:"group", who:"dev", group:"$team", channel:"group", day:"Wed", time:"16:00", kind:"Retro", area:"people",
    title:"Team retrospective", teaser:"#payments-retro · you facilitate",
    strip:"Wed 16:00 · #payments-retro", heading:"Facilitate the team retro", cta:"Open the retro", end:"Close the retro",
    evidence:[ev("Retro board","Went well · Didn't go well · Ideas. 14 sticky notes so far.")],
    setup:"The team's first retro with you as facilitator, run as a live thread. Everyone is in.",
    opening:"",
    hidden:`The lead facilitates the team's retrospective as a live chat thread. Team members bring up: the incident and on-call load (Dev); review culture (Sam carefully, the new hire too); migration pace (Priya); and Maya (if she's staying, about ownership; if she's leaving, polite but disengaged). Tension surfaces between Priya and others about reviews. Good facilitation sets a safe frame, makes sure everyone is heard, and lands on two or three actions with owners. If the lead dominates or lets one voice dominate, others go quiet. Start with a couple of people responding to the lead's opening.`}
};

/* coffee items are generated per week */
for (let w = 1; w <= 8; w++){
  ITEMS[`w${w}_coffee`] = {week:w, type:"coffee", who:"ines", day:"Fri", time:"08:30", kind:"Coffee", area:"people", coffee:true,
    title: w === 8 ? "Last coffee of the season with Ines" : "Friday coffee with Ines", teaser:"Café Kaap · your mentor", strip:"Fri 08:30 · Café Kaap",
    heading: w === 8 ? "Season finale coffee" : "Friday coffee with Ines", cta:"Meet Ines", end:"Finish coffee",
    evidence:[], setup:"", opening:null, hidden:""};
}
const WEEKS = [1,2,3,4,5,6,7,8].map(n => ({n, items: Object.keys(ITEMS).filter(k => ITEMS[k].week === n && !ITEMS[k].coffee).concat(`w${n}_coffee`)}));

/* ---------- dynamic variants ---------- */
const HIRE_TXT = {
  jonas:{opening:"Hey! Great first week, honestly. Wild Wednesday, huh? I already have some ideas for the retry logic.",
    hidden:`Jonas joined this week. He's overconfident: wants to "rewrite the refund retry logic properly" right away, mildly dismissive of process and code review, and name-drops patterns. He needs clear expectations about how the team works and what to focus on first. If the lead is vague, he takes it as a green light. If the lead is clear and respectful, he accepts it, a little deflated.`},
  aisha:{opening:"Hi. Thanks for this. It's been... quite a first week.",
    hidden:`Aisha joined this week. She's quiet and worried about keeping up after her career break; the incident made her nervous. She won't ask for help unless invited. If the lead asks about her experience, she mentions she built reconciliation tooling at Hanze Bank and could help with the duplicate-refund reversal. If the lead sets clear expectations and offers a buddy, she relaxes.`}
};
const FALLOUT = {
  A:{type:"group", who:"priya", group:["maya","priya","nina"], title:"Cutover rehearsal failed", teaser:"#payments-migration · 0.3% balance mismatches",
    strip:"Mon · #payments-migration", heading:"The rehearsal didn't go well", cta:"Open the thread",
    evidence:[ev("Rehearsal report","Saturday's cutover rehearsal: 0.3% of balances mismatched. Rollback took 4 hours.")],
    setup:"Last week's weekend rehearsal of the big-bang cutover went badly. The thread is lively.",
    opening:"",
    hidden:`Priya insists it's a fixable bug and the cutover can stay on schedule. Maya says "this is why I wanted dual-write". Nina asks whether the Bolt date still holds. The lead should avoid blame and "I told you so", reassess with data, decide the next step, and communicate honestly to Nina. If the lead gets defensive about the original decision, trust drops. Start with Priya, Maya and Nina posting.`},
  B:{type:"chat", who:"ravi", title:"Ravi: “Nina escalated the migration timeline”", teaser:"Video call · 20 min · today",
    strip:"Mon 09:30 · Video call", heading:"Ravi asks about the delay", cta:"Join the call",
    evidence:[ev("Email from Nina to Ravi (cc you)","“Dual-write puts us three weeks past what Bolt was told. Can we talk about options?”")],
    setup:"Dual-write is working well, but the project is three weeks past Nina's original date. Nina escalated to Ravi.",
    opening:"Hey. So, Nina's email. I'm not here to blame anyone, I just need to understand. Walk me through it?",
    hidden:`Ravi is under CTO pressure. He responds well to a clear explanation of the trade-off and options (for example, shipping EUR and GBP early using the shadow-verified path). He responds poorly to defensiveness or blaming Nina.`},
  C:{type:"chat", who:"priya", title:"Priya: “GBP is blocked. Again.”", teaser:"FX rounding issues in the phased design",
    strip:"Mon 09:30 · Priya's desk", heading:"Priya is frustrated with the compromise", cta:"Go and talk to Priya",
    evidence:[ev("#payments-migration","EUR shipped last week 🎉 · GBP blocked by FX rounding mismatches between old and new ledgers")],
    setup:"EUR went live on the new ledger. GBP is stuck, and Priya is not happy.",
    opening:"This is what happens when we design by committee. We now have two half-migrated systems and a rounding layer held together with tape.",
    hidden:`Priya wants to be heard and wants authority to fix the rounding layer properly. She responds to the lead acknowledging the cost honestly and giving her ownership with clear boundaries; she cools if the lead gets defensive or dismissive.`}
};
const MAYA7 = {
  stay:{title:"Maya: “Got a minute? It's about Platform.”", teaser:"Room Lisbon · she asked to move up your 1:1", heading:"Maya has an offer",
    evidence:[ev("Slack","Maya: “Can we move our 1:1 up? There's something I want to talk about.”")],
    setup:"Maya asked to talk. She seems tense but not unfriendly.",
    opening:"I'll just say it. Platform offered me a role. Staff track. I haven't decided, and I wanted to hear your honest view first.",
    hidden:`Platform offered Maya a staff-track role. She's undecided and wants the lead's honest view. She'd stay for real architectural ownership and a concrete path to staff engineer. She respects honesty, even "I'd hate to lose you, but here's what I can and can't offer". Pressure, guilt or empty promises push her toward leaving.`},
  leave:{title:"Maya: “Got a minute?”", teaser:"Room Lisbon · she asked to move up your 1:1", heading:"Maya has news",
    evidence:[ev("Slack","Maya: “Can we move our 1:1 up? I need to tell you something.”")],
    setup:"Maya asked to talk. She's calm and composed.",
    opening:"I wanted you to hear it from me first. I've accepted a transfer to the Platform team. My last day on Payments is in four weeks.",
    hidden:`Maya has accepted a transfer and is polite and final. There is a small window: if the lead responds with genuine curiosity and owns their part without being defensive, she shares the real reasons (feeling sidelined since the lead arrived, and having applied for the lead role). The skill here is a graceful exit: a knowledge-transfer plan, keeping the relationship, learning from it. Begging or guilt-tripping makes her cold.`}
};

