import { TEAM_PRICE_SUMMARY } from "@/lib/business";

export interface AreaPage {
  slug: string;
  area: string;
  postcode: string;
  nearbyPostcodes: string[];
  intro: string;
  highlights: string[];
  routes: string;
  faqs: { q: string; a: string }[];
  /** One-line plain summary used in the areas list and /llms.txt. */
  summary?: string;
  /** Page-specific search description; falls back to a generic one. */
  metaDescription?: string;
  /** Practical, area-specific notes for learners. Example roads only: routes are chosen by the instructor. */
  advice?: { title: string; text: string }[];
  /** Area-specific line added to the prefilled WhatsApp enquiry. */
  enquiryPrompt?: string;
  /** Hidden from public listings until the owner confirms coverage. */
  pendingConfirmation?: boolean;
  /** ISO date of the last substantive content change (used for sitemap lastmod). */
  lastModified?: string;
}

export const areas: AreaPage[] = [
  {
    slug: "kensington",
    area: "High Street Kensington",
    postcode: "W8",
    nearbyPostcodes: ["W11", "W14"],
    lastModified: "2026-12-25",
    intro:
      "Driving lessons in High Street Kensington (W8) with GSM Driving School, established 2005. Patient one-to-one tuition — automatic with George or manual with the GSM team — from an agreed High Street Kensington meeting point.",
    highlights: [
      "Meet at an agreed point in High Street Kensington — arranged when you book",
      "Calm, clear teaching for beginners and nervous learners, plus test preparation",
      "20+ years teaching across West London",
    ],
    routes:
      "Lessons are planned around your level: early sessions focus on car control and confidence, then we build up to busier junctions, roundabouts and independent driving, and finally test preparation.",
    faqs: [
      {
        q: "Where will we meet for lessons in High Street Kensington?",
        a: "We agree a meeting point in High Street Kensington when you book. GSM has no office in W8 — we simply meet you at a convenient, agreed spot.",
      },
      {
        q: "Do you teach automatic and manual?",
        a: "Yes. Automatic lessons are with George, and manual lessons are with the GSM team.",
      },
      {
        q: "How do I book?",
        a: "Call or WhatsApp 07961 585231, or send an enquiry, with your postcode and the times that suit you. We'll confirm availability and a meeting point.",
      },
      {
        q: "What are the lesson terms?",
        a: `George's automatic lessons are £70 per hour on weekdays (or £780 for 12 hours prepaid) and £80 per hour at weekends (or £900 for 12 hours prepaid). ${TEAM_PRICE_SUMMARY} Lessons are paid before they take place, lesson length is agreed when you book, and we ask for at least 48 hours' notice to cancel or reschedule.`,
      },
      {
        q: "Can I take automatic driving lessons in W8?",
        a: "Yes. Automatic lessons in W8 are with George. Send us your postcode and the days that suit you and we'll confirm his current availability and agree a meeting point.",
      },
      {
        q: "I'm a nervous beginner. Will I have to drive on Kensington High Street straight away?",
        a: "No. Early lessons start somewhere quiet and suitable, and we only move on to busier roads such as the High Street when you and your instructor agree you are ready.",
      },
      {
        q: "Do you offer refresher lessons in Kensington?",
        a: "Yes. Refresher lessons are for full licence holders who have not driven for a while or who want more confidence in London traffic. The content is agreed with you after a short assessment drive.",
      },
      {
        q: "I have an overseas licence. Can you help me adapt to driving in West London?",
        a: "Yes. Lessons focus on what tends to be different here: driving on the left, UK roundabout rules, road markings and signs, bus lanes, narrow streets with parked cars and 20 mph limits. Whether you can drive on, or exchange, your existing licence depends on where it was issued, so please check GOV.UK for your own case.",
      },
    ],
    summary:
      "Automatic lessons with George and manual lessons with the GSM team around High Street Kensington, for beginners, nervous learners, refreshers and drivers new to London.",
    enquiryPrompt: "I'm interested in: automatic / manual. I am: a beginner / returning to driving / an overseas licence holder.",
    advice: [
      {
        title: "Automatic lessons in W8",
        text: "Automatic lessons around High Street Kensington are taught by George. With no clutch or gear changes to think about, more of your attention is free for observation, road position and timing, which helps on a high street with buses, cyclists and frequent pedestrian crossings. A test passed in an automatic gives an automatic-only licence, so tell us if you may want to drive a manual car later.",
      },
      {
        title: "A calm start for nervous beginners",
        text: "Your first lesson does not begin in the middle of Kensington High Street. After meeting at the agreed point, the early work on controls, moving off and stopping is done somewhere quiet and suitable, and busier roads are added one step at a time once you are comfortable.",
      },
      {
        title: "Refreshers and drivers new to London",
        text: "If you already hold a licence, a refresher is built around what you actually want to fix: parking in tight resident bays, bus lanes and their operating times, box junctions, or simply feeling settled in dense traffic. We start with a short assessment drive and agree a plan from there.",
      },
    ],
  },
  {
    slug: "notting-hill",
    area: "Notting Hill",
    postcode: "W11",
    nearbyPostcodes: ["W2", "W8", "W10", "W14"],
    lastModified: "2026-12-25",
    intro:
      "Driving lessons in Notting Hill (W11) from GSM Driving School, based in W11 and teaching West London since 2005. Automatic lessons with George, manual lessons with the GSM team.",
    highlights: [
      "Notting Hill Gate is one of our usual meeting options — the exact point is agreed when you book",
      "Patient one-to-one lessons for beginners, nervous learners and test preparation",
      "George's automatic lessons from £70 per hour on weekdays. Lesson length agreed when you book",
    ],
    routes:
      "Each lesson follows your stage: control and confidence first, then junctions, roundabouts, busier traffic and independent driving, building towards test standard at a pace agreed with your instructor.",
    faqs: [
      {
        q: "Where do lessons start in Notting Hill?",
        a: "Notting Hill Gate is a common meeting option. Tell us your postcode and we'll agree a convenient meeting point and time that suits the instructor's availability.",
      },
      {
        q: "Which test centre will I use?",
        a: "Discuss a suitable test centre with your instructor. Lesson practice is chosen for your needs and road conditions, not a promised test route or direction.",
      },
      {
        q: "What are the lesson terms?",
        a: `George's automatic lessons are £70 per hour on weekdays (or £780 for 12 hours prepaid) and £80 per hour at weekends (or £900 for 12 hours prepaid). ${TEAM_PRICE_SUMMARY} Lessons are paid before they take place, lesson length is agreed when you book, and we ask for at least 48 hours' notice to cancel or reschedule.`,
      },
      {
        q: "Do you offer manual driving lessons in W11?",
        a: "Yes. Manual lessons in W11 are with an instructor from the GSM team, while George teaches automatic. Tell us which you want when you enquire and we'll confirm the instructor's current prices and availability.",
      },
      {
        q: "Is Notting Hill a suitable place for a nervous beginner?",
        a: "Yes, with the right starting point. Lessons begin somewhere quiet and suitable, explanations are given while safely stopped, and narrower or busier streets are introduced gradually as your confidence grows.",
      },
      {
        q: "Will I drive on Holland Park Avenue?",
        a: "When you are ready. Holland Park Avenue is a wide, busy main road with buses and a large roundabout at its Shepherd's Bush end, so it is usually introduced after you are comfortable on quieter roads.",
      },
      {
        q: "Can I have a refresher lesson in Notting Hill if I already have a licence?",
        a: "Yes. Refreshers suit drivers returning after a break and drivers with an overseas licence who are getting used to West London roads. We agree what to work on after a short assessment drive.",
      },
    ],
    summary:
      "Manual lessons with the GSM team and automatic lessons with George in Notting Hill, with patient teaching on W11's narrow residential streets and busier main roads.",
    enquiryPrompt: "I'm interested in: manual / automatic. I am: a beginner / part-trained / returning to driving.",
    advice: [
      {
        title: "Manual lessons in W11",
        text: "Manual lessons in Notting Hill are taught by instructors from the GSM team. Lessons build clutch control and smooth low-speed gear changes on suitable roads. Hill-start practice is introduced when your control is ready and your instructor finds a suitable slope. Team instructors' prices and availability are confirmed when you enquire.",
      },
      {
        title: "Narrow streets and meeting traffic",
        text: "Many Notting Hill streets have parked cars on both sides and room for one moving vehicle at a time. Learning when to hold back, where to wait and how to judge a gap is a real skill here, and it is taught step by step rather than left to chance.",
      },
      {
        title: "Busy days around Portobello Road",
        text: "Market days bring more pedestrians, deliveries and stop-start traffic around Portobello Road, and the August bank holiday Carnival closes many local roads. Lesson times and areas are chosen with that in mind, especially for newer learners.",
      },
    ],
  },
  {
    slug: "holland-park",
    area: "Holland Park",
    postcode: "W14",
    nearbyPostcodes: ["W11", "W8", "W12"],
    lastModified: "2026-12-25",
    intro:
      "Driving lessons in Holland Park (W14) with GSM Driving School, right next to our W11 base. Manual and automatic lessons, one-to-one, from an agreed Holland Park meeting point.",
    highlights: [
      "Holland Park is one of our usual meeting options — agreed when you book",
      "Automatic with George, manual with the GSM team",
      "Teaching West London since 2005",
    ],
    routes:
      "We start where you are: quieter practice for first-time drivers, then progressively busier West London traffic, manoeuvres and independent driving as you approach test standard.",
    faqs: [
      {
        q: "Can we meet near Holland Park?",
        a: "Yes, Holland Park is one of our known meeting options. The exact point and time are agreed with you when you book.",
      },
      {
        q: "Is it suitable for nervous beginners?",
        a: "Yes. Lessons are patient and one-to-one, and we only move on to busier roads when you're ready.",
      },
      {
        q: "How long is each lesson?",
        a: "Lessons are paid before they take place and the length is agreed when you book. Please give at least 48 hours' notice to cancel or reschedule.",
      },
      {
        q: "Do you offer refresher lessons around Holland Park?",
        a: "Yes. Refresher lessons are available for full licence holders, including drivers with an overseas licence who are adapting to West London traffic. Content is agreed with you after a short assessment drive.",
      },
      {
        q: "Are automatic lessons available in Holland Park?",
        a: "Yes. Automatic lessons are with George and manual lessons are with the GSM team, both subject to availability.",
      },
    ],
    summary:
      "One-to-one lessons around Holland Park's residential streets, between Holland Park Avenue and Kensington High Street, for beginners, refreshers and drivers adapting to London.",
    advice: [
      {
        title: "Quieter streets between two main roads",
        text: "Holland Park's residential streets sit between Holland Park Avenue to the north and Kensington High Street to the south. That mix lets lessons move from calmer roads to main-road traffic in stages, without a long drive between the two.",
      },
      {
        title: "Refreshers and overseas drivers",
        text: "Drivers returning after a break, or used to driving in another country, often want practice with parking between resident bays, giving way on narrow roads and joining a busy main road confidently. Lessons are shaped around those specific needs.",
      },
    ],
  },
  {
    slug: "north-kensington",
    area: "North Kensington",
    postcode: "W10",
    nearbyPostcodes: ["W11", "W12", "W2"],
    lastModified: "2026-10-06",
    intro:
      "Driving lessons in North Kensington (W10) with GSM Driving School — teaching West London since 2005. Send us an enquiry and we'll agree a convenient meeting point.",
    highlights: [
      "Next door to our W11 base — enquire to agree a meeting point",
      "Automatic with George, manual with the GSM team",
      "Patient one-to-one lessons, beginners to test preparation",
    ],
    routes:
      "Lessons are tailored to your stage, from first-time control through to busier roads, independent driving and test preparation.",
    faqs: [
      {
        q: "Do you teach in North Kensington?",
        a: "Yes. Send a WhatsApp or enquiry with your postcode and we'll agree a meeting point and a time that works.",
      },
      {
        q: "Do you offer automatic lessons in W10?",
        a: "Yes — automatic lessons with George and manual lessons with the GSM team, subject to availability.",
      },
      {
        q: "What do lessons cost?",
        a: `George's automatic lessons are £70 per hour on weekdays (or £780 for 12 hours prepaid) and £80 per hour at weekends (or £900 for 12 hours prepaid). ${TEAM_PRICE_SUMMARY} Lessons are paid before they take place, lesson length is agreed when you book, and we ask for at least 48 hours' notice to cancel or reschedule.`,
      },
    ],
  },
  {
    slug: "bayswater",
    area: "Bayswater",
    postcode: "W2",
    nearbyPostcodes: ["W11", "W10"],
    lastModified: "2026-10-06",
    intro:
      "Driving lessons in Bayswater (W2) with GSM Driving School, established 2005. Manual and automatic lessons from an agreed Bayswater or Paddington meeting point.",
    highlights: [
      "Bayswater and Paddington are usual meeting options — agreed when you book",
      "Calm, structured lessons — ideal for first-time and nervous learners",
      "Payment before lessons. Lesson length agreed at booking",
    ],
    routes:
      "Lessons move from the basics to confident everyday driving in central West London traffic, with test preparation once you're ready.",
    faqs: [
      {
        q: "Can we meet near Paddington?",
        a: "Yes — Bayswater and Paddington are both known meeting options. We agree the exact point when you book.",
      },
      {
        q: "How quickly can I start?",
        a: "It depends on instructor availability. Message us with your postcode and preferred times and we'll let you know the next available lessons.",
      },
      {
        q: "Which test centre will I use?",
        a: "Discuss a suitable test centre with your instructor. Lesson practice is chosen for your needs and road conditions, not a promised test route or direction.",
      },
    ],
  },
  {
    slug: "shepherds-bush",
    area: "Shepherd's Bush",
    postcode: "W12",
    nearbyPostcodes: ["W14", "W11", "W10"],
    lastModified: "2026-10-06",
    intro:
      "Driving lessons in Shepherd's Bush (W12) with GSM Driving School. Patient one-to-one tuition, manual and automatic, from an agreed Shepherd's Bush or Westfield meeting point.",
    highlights: [
      "Shepherd's Bush and Westfield are usual meeting options — agreed when you book",
      "Automatic with George, manual with the GSM team",
      "Teaching West London since 2005",
    ],
    routes:
      "Each lesson builds on the last — from control and observation to multi-lane traffic, roundabouts, manoeuvres and independent driving, then test preparation.",
    faqs: [
      {
        q: "Which test centre will I use?",
        a: "Discuss a suitable test centre with your instructor. Lesson practice is chosen for your needs and road conditions, not a promised test route or direction.",
      },
      {
        q: "Are lessons one-to-one?",
        a: "Yes, always one-to-one. Automatic lessons are with George. Manual lessons are with an instructor from the GSM team.",
      },
      {
        q: "What are the lesson terms?",
        a: `George's automatic lessons are £70 per hour on weekdays (or £780 for 12 hours prepaid) and £80 per hour at weekends (or £900 for 12 hours prepaid). ${TEAM_PRICE_SUMMARY} Lessons are paid before they take place, lesson length is agreed when you book, and we ask for at least 48 hours' notice to cancel or reschedule.`,
      },
    ],
  },
  {
    slug: "brook-green",
    area: "Brook Green",
    postcode: "W14",
    nearbyPostcodes: ["W6", "W12", "W11"],
    lastModified: "2026-11-25",
    intro:
      "Driving lessons in Brook Green (W14) with GSM Driving School. Patient, structured lessons for beginners and nervous learners — automatic with George, manual with the GSM team.",
    highlights: [
      "A patient driving instructor for Brook Green learners, close to Holland Park and Shepherd's Bush",
      "Lessons start somewhere quiet and suitable, then build at your pace",
      "Meeting point agreed when you book",
    ],
    routes:
      "Lessons begin with the foundations — seating, mirrors, controls, moving off and stopping — then progress through junctions, roundabouts and busier West London roads as your confidence grows.",
    faqs: [
      {
        q: "Do you teach nervous beginners in Brook Green?",
        a: "Yes. We start with a conversation about your experience and any worries, agree a manageable goal and begin somewhere quiet. Explanations are given while safely stopped, with short, timely guidance while driving.",
      },
      {
        q: "Are lessons automatic or manual?",
        a: "Automatic lessons are with George. Manual lessons are with an instructor from the GSM team, and their prices and availability are confirmed on enquiry.",
      },
      {
        q: "What are the lesson terms?",
        a: "George's automatic lessons are £70 per hour on weekdays (or £780 for 12 hours prepaid) and £80 per hour at weekends (or £900 for 12 hours prepaid). Lessons are paid before they take place, lesson length is agreed when you book, and we ask for at least 48 hours' notice to cancel or reschedule.",
      },
    ],
  },
  {
    slug: "south-kensington",
    area: "South Kensington",
    postcode: "SW7",
    nearbyPostcodes: ["W8", "W14"],
    lastModified: "2026-12-25",
    summary:
      "Lessons for South Kensington learners, with practical help for lane signs around the station, Cromwell Road and museum foot traffic.",
    metaDescription:
      "Driving lessons in South Kensington (SW7). Patient tuition for lane signs, station traffic and museum pedestrians. Meeting point by arrangement.",
    intro:
      "Driving lessons for learners in South Kensington (SW7) with GSM Driving School, teaching West London since 2005. Automatic lessons with George, manual lessons with the GSM team, and a meeting point agreed with you when you book.",
    highlights: [
      "Meeting point agreed by arrangement — GSM has no office or fixed pickup point in SW7",
      "Step-by-step practice for lane signs, road markings and busy pedestrian areas",
      "Automatic with George, manual with the GSM team, subject to availability",
    ],
    routes:
      "Lessons follow your stage rather than a fixed route. Beginners build control somewhere quiet and suitable. As you progress, your instructor selects roads for reading lane signs, managing main-road traffic and independent driving before test preparation.",
    enquiryPrompt: "Nearest landmark or street to me: …",
    advice: [
      {
        title: "Reading lane signs around the station",
        text: "Around South Kensington station, read the actual lane signs and road markings for the road you are on. Planning ahead gives you time to choose a suitable lane without a late change, while staying alert to people walking between the station and the museums.",
      },
      {
        title: "Pedestrians near the museums",
        text: "Exhibition Road and the streets around the museums carry a lot of foot traffic, including visitors who may step out while looking the other way. This is useful practice for low-speed control, scanning ahead and being ready to stop.",
      },
      {
        title: "The Cromwell Road",
        text: "The Cromwell Road is a wide, fast-moving main road with several lanes. It is introduced only when you are ready, and it is good preparation for lane discipline, mirror checks and planning well ahead.",
      },
    ],
    faqs: [
      {
        q: "Do you teach learners who live in South Kensington?",
        a: "Yes. Send us your postcode and the times that suit you. We'll confirm instructor availability and agree a convenient meeting point. There is no fixed pickup location.",
      },
      {
        q: "Is South Kensington too busy for a first lesson?",
        a: "First lessons start somewhere quiet and suitable, not on the busiest roads. Reading lane signs and driving on main roads such as Cromwell Road are introduced gradually as your control and confidence improve.",
      },
      {
        q: "I've moved to South Kensington from abroad. Can I have lessons to get used to London?",
        a: "Yes. Lessons for experienced overseas drivers concentrate on driving on the left, UK roundabouts, signs, road markings and bus lanes. Whether your licence can be used or exchanged depends on where it was issued, so please check GOV.UK.",
      },
      {
        q: "How much are lessons?",
        a: `George's automatic lessons are £70 per hour on weekdays (or £780 for 12 hours prepaid) and £80 per hour at weekends (or £900 for 12 hours prepaid). ${TEAM_PRICE_SUMMARY}`,
      },
    ],
  },
  {
    slug: "paddington",
    area: "Paddington",
    postcode: "W2",
    nearbyPostcodes: ["W9", "W11"],
    lastModified: "2026-12-25",
    summary:
      "Lessons for Paddington learners: station traffic, taxis and buses, bus lanes and joining larger roads, built up gradually from quieter streets.",
    metaDescription:
      "Driving lessons for Paddington (W2) learners. Calm one-to-one tuition for station traffic, buses and bus lanes. Meeting point agreed by arrangement.",
    intro:
      "Driving lessons for learners in Paddington (W2) with GSM Driving School, established 2005. One-to-one tuition, automatic with George or manual with the GSM team, starting from a meeting point we agree with you.",
    highlights: [
      "Meeting point agreed by arrangement when you book — no fixed pickup point",
      "Practice with buses, taxis and frequent stopping traffic near a major station",
      "Clear guidance on bus lanes, signs and planning ahead at larger junctions",
    ],
    routes:
      "Your instructor chooses roads to match your level. Early lessons build control away from the busiest streets. Later lessons can cover station-area traffic, bus lanes, larger junctions and independent driving before test preparation.",
    enquiryPrompt: "Nearest landmark or street to me: …",
    advice: [
      {
        title: "Traffic around the station",
        text: "The roads around Paddington station are busy with taxis, buses, coaches and people with luggage crossing between them. Lessons here are about patience, keeping a safe gap and expecting vehicles to pull out or stop with little warning.",
      },
      {
        title: "Reading bus lane signs",
        text: "Bus lanes are common on main roads in this part of W2. Each has a blue sign showing when it operates, and learning to read that sign early, rather than guessing, is a habit we build from the start.",
      },
      {
        title: "Emergency vehicles",
        text: "With a major hospital in the area, you are more likely to meet an ambulance on a call. Lessons cover how to respond safely and legally: stay calm, look for a safe place to let it pass, and never break a traffic rule to do so.",
      },
    ],
    faqs: [
      {
        q: "Can I start lessons near Paddington station?",
        a: "We agree a meeting point with you when you book, based on your postcode and the instructor's availability. It will be somewhere practical to start a lesson rather than a set pickup spot.",
      },
      {
        q: "I've never driven before. Is Paddington a sensible place to learn?",
        a: "Yes. A beginner's early lessons are kept away from the busiest roads and start somewhere quiet and suitable. Station traffic and larger junctions are introduced once the basics feel secure.",
      },
      {
        q: "Do you offer automatic lessons for Paddington learners?",
        a: "Yes. Automatic lessons are with George and manual lessons are with an instructor from the GSM team. Availability is confirmed when you enquire.",
      },
      {
        q: "What notice do you need to change a lesson?",
        a: "Please give at least 48 hours' notice to cancel or reschedule. Lessons are paid for before they take place and the length is agreed when you book.",
      },
    ],
  },
  {
    slug: "queensway",
    area: "Queensway",
    postcode: "W2",
    nearbyPostcodes: ["W11", "W8"],
    lastModified: "2026-12-25",
    summary:
      "Lessons for learners around Queensway: a busy shopping street with crossings and deliveries, plus the wider Bayswater Road beside Kensington Gardens.",
    metaDescription:
      "Driving lessons near Queensway (W2). Patient tuition for busy shopping streets, crossings and the Bayswater Road. Meeting point by arrangement.",
    intro:
      "Driving lessons for learners around Queensway (W2) with GSM Driving School, teaching West London since 2005. Patient one-to-one lessons, automatic with George or manual with the GSM team, from a meeting point agreed when you book.",
    highlights: [
      "Meeting point agreed by arrangement — there is no fixed pickup point on Queensway",
      "Practice on a shopping street with crossings, deliveries and parked vehicles",
      "Lessons planned around your level, from first drive to test preparation",
    ],
    routes:
      "Your instructor chooses suitable roads for your stage, not a set route. Quiet practice comes first. As confidence grows, lessons can cover reading signs and spotting pedestrians near Queensway and Bayswater Road beside Kensington Gardens.",
    enquiryPrompt: "Nearest landmark or street to me: …",
    advice: [
      {
        title: "A high street at low speed",
        text: "Queensway is a shopping and restaurant street with two Underground stations close together, so people cross often and delivery vehicles stop at the kerb. It teaches slow, controlled driving, safe clearance past parked vehicles and constant awareness of pedestrians.",
      },
      {
        title: "Pedestrian crossings",
        text: "With several crossings in a short distance, you learn to spot them early, check mirrors, ease off in good time and move away only when the crossing is clear. These are everyday skills examiners look at closely.",
      },
      {
        title: "Signs and pedestrians by Kensington Gardens",
        text: "Queensway has north-flowing traffic. Near Queensway and Bayswater Road beside Kensington Gardens, pay attention to direction signs, road markings and pedestrians moving between the park, shops and stations. Follow the signs for the road you are on rather than assuming a turn is permitted.",
      },
    ],
    faqs: [
      {
        q: "Do you give driving lessons near Queensway?",
        a: "Yes. Message us with your postcode and preferred days and we'll confirm availability and agree where to meet. Meeting points are arranged individually.",
      },
      {
        q: "Is Queensway different from your Bayswater lessons?",
        a: "They are neighbouring parts of W2 and the same instructors teach both. This page covers what learners around Queensway itself tend to ask about: the busy shopping street, its crossings and pedestrian activity near Bayswater Road and Kensington Gardens.",
      },
      {
        q: "I get anxious with lots of pedestrians around. How do you handle that?",
        a: "We don't start there. Lessons begin somewhere quiet and suitable, and busier streets are introduced in short, planned stages with clear guidance, so each step feels manageable.",
      },
      {
        q: "Which driving test centre would I use?",
        a: "Discuss a suitable test centre with your instructor. Lesson practice is chosen for your needs and road conditions, not a promised test route or direction.",
      },
    ],
  },
  {
    slug: "ladbroke-grove",
    area: "Ladbroke Grove",
    postcode: "W10",
    nearbyPostcodes: ["W11", "W9"],
    lastModified: "2026-12-25",
    summary:
      "Lessons for Ladbroke Grove learners: buses, curved residential crescents and meeting traffic on narrower roads, with hill-start practice on a suitable slope.",
    metaDescription:
      "Driving lessons in Ladbroke Grove (W10). Patient tuition for buses and narrow streets, with hill starts on a suitable slope. Meeting point by arrangement.",
    intro:
      "Driving lessons for learners around Ladbroke Grove (W10) with GSM Driving School, based nearby in W11 and teaching West London since 2005. Automatic lessons with George, manual lessons with the GSM team, meeting point agreed when you book.",
    highlights: [
      "Close to our W11 base — the meeting point is still agreed individually when you book",
      "Bus traffic and parked-car streets, with hill starts when a suitable slope is available",
      "Patient one-to-one teaching for beginners and returning drivers",
    ],
    routes:
      "Lessons are planned around what you need next, not a set route. Control and moving off come first somewhere quiet and suitable. Later practice can include junctions, meeting traffic and buses. Hill starts depend on your readiness and a suitable slope.",
    enquiryPrompt: "I'm nearer the: Notting Hill end / Westway / Kensal end of Ladbroke Grove.",
    advice: [
      {
        title: "A long road that changes character",
        text: "Ladbroke Grove runs north from Notting Hill beneath the Westway towards the canal. Shops, buses and side-road junctions call for looking ahead and leaving room for stopping traffic. Your instructor chooses suitable roads according to your progress and conditions.",
      },
      {
        title: "Hill starts",
        text: "When your basic control is steady and a suitable slope is available, your instructor can introduce moving off uphill without rolling back. The practice location is chosen for safety and conditions, not promised at a particular point on Ladbroke Grove.",
      },
      {
        title: "Curved crescents and limited views",
        text: "Several nearby residential streets are crescents lined with parked cars, where you cannot see far ahead. Lessons cover keeping speed down, positioning and being ready to give way to oncoming vehicles.",
      },
    ],
    faqs: [
      {
        q: "Do you teach around Ladbroke Grove?",
        a: "Yes. Ladbroke Grove is close to our W11 base. Send your postcode and the times you can do and we'll confirm availability and agree a meeting point.",
      },
      {
        q: "I'm learning in a manual. Will I practise hill starts?",
        a: "Yes, when your clutch control is ready and a suitable slope is available. Manual lessons are taught by the GSM team and hill starts are introduced as a planned step rather than a surprise.",
      },
      {
        q: "Do lessons run during Carnival or on market days?",
        a: "Many local roads are closed over the August bank holiday Carnival, and Portobello Road is busier on market days. Lessons are arranged around those conditions. Ask us about specific dates when you enquire.",
      },
      {
        q: "How do I book a lesson?",
        a: "Call or WhatsApp 07961 585231, or send an enquiry, with your postcode and whether you want manual or automatic. This is an enquiry until we confirm a time with you.",
      },
    ],
  },
  {
    slug: "harrow-road",
    area: "Harrow Road",
    postcode: "W9",
    nearbyPostcodes: ["W10", "W2"],
    lastModified: "2026-12-25",
    summary:
      "Lessons for learners along the Harrow Road: a long main road with bus lanes, shops and frequent side roads, with quieter residential streets nearby for early practice.",
    metaDescription:
      "Driving lessons near the Harrow Road (W9). One-to-one tuition for bus lanes, side-road junctions and high-street traffic. Meeting point by arrangement.",
    intro:
      "Driving lessons for learners living along the Harrow Road (W9) with GSM Driving School, established 2005. Patient one-to-one lessons, automatic with George or manual with the GSM team, from a meeting point we agree with you.",
    highlights: [
      "Meeting point agreed by arrangement, based on your postcode",
      "Bus lanes, parked vehicles and frequent side roads on a long main road",
      "Lessons build from quiet-road basics to confident main-road driving",
    ],
    routes:
      "Your instructor picks suitable roads for your stage rather than a set route. Beginners work on control somewhere quiet and suitable. Later lessons can cover main-road junctions, bus lanes, pedestrian crossings and independent driving.",
    enquiryPrompt: "Nearest side road or landmark to me: …",
    advice: [
      {
        title: "Emerging onto a busy main road",
        text: "The Harrow Road has many side roads joining it. Pulling out safely means judging the speed of approaching traffic, watching for buses and cyclists, and not being pressured by vehicles behind. We practise it repeatedly until the decision feels clear.",
      },
      {
        title: "Shops, buses and parked vehicles",
        text: "Along the shopping stretches, buses pull in and out, vans load at the kerb and car doors open. Lessons focus on looking well ahead, holding a safe position and adjusting speed early instead of braking late.",
      },
      {
        title: "Bus lanes",
        text: "Sections of the Harrow Road have bus lanes. You learn to check the sign for operating times, position correctly beside the lane and handle the points where it starts and ends.",
      },
    ],
    faqs: [
      {
        q: "Do you cover the Harrow Road area?",
        a: "Yes. Tell us your postcode and when you are free. We'll confirm which instructor is available and agree a meeting point. The Harrow Road is long, so the meeting point depends on where you are along it.",
      },
      {
        q: "I failed a test for hesitating at junctions. Can you help?",
        a: "Yes. Support after an unsuccessful test is a regular part of what we do. We look at the examiner's feedback with you and practise the specific situations, such as emerging onto a main road, until your judgement is consistent.",
      },
      {
        q: "Can I learn in an automatic?",
        a: "Yes. Automatic lessons are with George, subject to his availability. Manual lessons are with an instructor from the GSM team.",
      },
      {
        q: "What are the payment and cancellation terms?",
        a: "Lessons are paid for before they take place, the length is agreed when you book, and we ask for at least 48 hours' notice to cancel or reschedule.",
      },
    ],
  },
  {
    slug: "east-acton",
    area: "East Acton",
    postcode: "W3",
    nearbyPostcodes: ["W12", "W10"],
    lastModified: "2026-12-25",
    summary:
      "Lessons for East Acton learners: quieter residential roads for early practice and the A40 Western Avenue for dual-carriageway experience when you are ready.",
    metaDescription:
      "Driving lessons for East Acton (W3) learners, from quiet residential roads to the A40 dual carriageway. Meeting point agreed by arrangement.",
    intro:
      "Driving lessons for learners in East Acton (W3) with GSM Driving School, teaching West London since 2005. One-to-one lessons, automatic with George or manual with the GSM team, from a meeting point agreed when you book.",
    highlights: [
      "Meeting point agreed by arrangement — no fixed pickup point in W3",
      "Residential roads for building control, with a dual carriageway close by for later",
      "Lane signs and safe following distances introduced at your pace",
    ],
    routes:
      "Lessons are matched to your stage, not a set route. Early sessions use somewhere quiet and suitable for control and junctions. Later sessions can cover larger signal-controlled junctions and dual-carriageway skills where suitable, then test preparation with your instructor.",
    enquiryPrompt: "Nearest landmark or street to me: …",
    advice: [
      {
        title: "Dual-carriageway driving on the A40",
        text: "The A40 Western Avenue runs through East Acton. Where suitable for your level and road conditions, your instructor can use dual-carriageway practice to build safe following distances, mirror checks and lane planning. No particular joining point or exit is promised.",
      },
      {
        title: "Large signal-controlled junctions",
        text: "Where local roads cross the A40 the junctions are wide, with several lanes and filter signals. Lessons work on choosing your lane from the signs and markings well before the lights, not at the stop line.",
      },
      {
        title: "Residential roads for the basics",
        text: "Away from the A40, East Acton has residential streets that tend to be calmer than those nearer central London. They suit early practice with junctions, parked cars and manoeuvres such as parallel parking and pulling up on the right.",
      },
    ],
    faqs: [
      {
        q: "Do you teach in East Acton?",
        a: "Yes. Send us your postcode and preferred times and we'll confirm instructor availability and agree a meeting point.",
      },
      {
        q: "Will I drive on the A40 in my lessons?",
        a: "Your instructor may include suitable dual-carriageway practice once you are confident with junctions and lane discipline on slower roads. The choice depends on your level and road conditions, not a set route on the A40.",
      },
      {
        q: "Which test centre is used for East Acton learners?",
        a: "Discuss a suitable test centre with your instructor. Lesson practice is chosen for your needs and road conditions, not a promised test route or direction.",
      },
      {
        q: "I passed years ago but avoid faster roads. Can I book a refresher?",
        a: "Yes. A refresher can concentrate on dual carriageways, lane changes and larger junctions. We start with a short assessment drive and build up at a pace you are comfortable with.",
      },
    ],
  },
  {
    slug: "chiswick",
    pendingConfirmation: true,
    area: "Chiswick",
    postcode: "W4",
    nearbyPostcodes: ["W3", "W6", "W12"],
    intro:
      "Driving lessons in Chiswick (W4) with GSM Driving School. Door-to-door pickup, manual and automatic, structured lesson plans.",
    highlights: [
      "Pickup across W4 — Chiswick High Road, Turnham Green, Grove Park",
      "Lessons routed through Hounslow & Isleworth test areas",
      "20+ years teaching across West London",
    ],
    routes:
      "We use Chiswick High Road for traffic flow, the Grove Park residential grid for manoeuvres, and short hops to the Hogarth Roundabout and Hammersmith one-way system.",
    faqs: [
      {
        q: "Do you teach at Hounslow test centre?",
        a: "Yes — most Chiswick learners book their test at Hounslow or Isleworth, and we drill the local routes before test day.",
      },
      {
        q: "Do you offer intensive courses?",
        a: "Yes — speak to us on WhatsApp and we'll design a plan around your timeline.",
      },
    ],
  },
  {
    slug: "fulham",
    pendingConfirmation: true,
    area: "Fulham",
    postcode: "SW6",
    nearbyPostcodes: ["SW10", "W14", "W6"],
    intro:
      "Driving lessons in Fulham (SW6) with a calm, DVSA-approved instructor. Manual and automatic, beginners welcome.",
    highlights: [
      "Pickup across SW6 — Fulham Broadway, Parsons Green, Putney Bridge",
      "Local routes practised every lesson",
    ],
    routes:
      "We practise around Parsons Green, the New King's Road, Fulham Palace Road and the Wandsworth Bridge approach — ideal for building real-world confidence.",
    faqs: [
      {
        q: "Can you pick me up from Fulham Broadway?",
        a: "Yes — Fulham Broadway, Parsons Green and Putney Bridge are all in our SW6 pickup area.",
      },
      {
        q: "Do you teach motorway lessons?",
        a: "Yes — refresher and motorway lessons are available after your test.",
      },
    ],
  },
];

export const publicAreas = areas.filter((a) => !a.pendingConfirmation);

/** Prefilled WhatsApp enquiry for an area page; the learner completes the blanks before sending. */
export function areaEnquiryMessage(a: Pick<AreaPage, "area" | "postcode" | "enquiryPrompt">) {
  return [
    `Hi GSM, I'd like to ask about driving lessons in ${a.area} (${a.postcode}).`,
    "My postcode: …",
    a.enquiryPrompt ?? "I'm interested in: automatic / manual.",
    "Days and times that suit me: …",
  ].join("\n");
}

export function getArea(slug: string) {
  return areas.find((a) => a.slug === slug);
}
