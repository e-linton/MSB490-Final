(function () {
  "use strict";

  const LAUNCH_UNITS = 20000;
  const MAX_ROUNDS = 3;

  const suppliers = [
    {
      country: "Guatemala",
      baseCost: 4.8,
      leadWeeks: 4,
      quality: 9,
      risk: 6,
      logic: "Premium Arabica origin with strong quality, but higher cost and moderate risk from weather, infrastructure, and political/logistics disruptions."
    },
    {
      country: "Vietnam",
      baseCost: 2.9,
      leadWeeks: 7,
      quality: 6,
      risk: 4,
      logic: "Lowest-cost option with reliable large-scale supply, but longer ocean freight lead time and lower average quality for specialty coffee."
    },
    {
      country: "Mexico",
      baseCost: 4.1,
      leadWeeks: 2,
      quality: 7,
      risk: 5,
      logic: "Balanced nearshore supplier: faster delivery to U.S. markets, moderate quality, moderate cost, and manageable risk."
    }
  ];

  const shippingOptions = [
    {
      method: "Ocean Freight",
      display: "Ocean Freight",
      cost: 0.6,
      leadWeeks: 6,
      risk: 5,
      role: "Cheapest option, but slow and vulnerable to port delays. Best for planned bulk orders."
    },
    {
      method: "Air Freight",
      display: "Air Freight",
      cost: 2.4,
      leadWeeks: 1,
      risk: 3,
      role: "Fastest and most reliable, but very expensive. Best for emergency shipments or premium contracts."
    },
    {
      method: "Truck/Nearshore Route",
      display: "Truck/Nearshore",
      cost: 1.1,
      leadWeeks: 2,
      risk: 4,
      role: "Balanced middle option. Faster than ocean, cheaper than air, and strongest when paired with Mexico."
    }
  ];

  const strategies = [
    {
      key: "Lowest Cost",
      sourceName: "Lost Cost",
      costMultiplier: -0.15,
      leadDays: 7,
      satisfaction: -1,
      risk: 2,
      role: "Maximizes short-term profit but makes the supply chain more fragile."
    },
    {
      key: "Balanced",
      sourceName: "Balanced",
      costMultiplier: 0,
      leadDays: 0,
      satisfaction: 0,
      risk: 0,
      role: "Default strategy with no bonuses or penalties. Best for steady, predictable play."
    },
    {
      key: "Resilience First",
      sourceName: "Resilience First",
      costMultiplier: 0.2,
      leadDays: -7,
      satisfaction: 2,
      risk: -3,
      role: "More expensive, but protects service levels and reduces disruption impact."
    }
  ];

  const shippingAvailability = {
    Guatemala: ["Ocean Freight", "Air Freight"],
    Vietnam: ["Ocean Freight", "Air Freight"],
    Mexico: ["Ocean Freight", "Air Freight", "Truck/Nearshore Route"]
  };

  const disruptionCards = [
    {
      title: "Heavy rain damages harvest roads",
      region: "Guatemala",
      description: "Intense rainfall makes rural mountain roads difficult to access, slowing the movement of coffee from farms to processing stations.",
      costImpact: "+$0.30 per unit",
      leadImpact: "+2 weeks",
      satisfactionImpact: "-1",
      riskImpact: "+2"
    },
    {
      title: "Port congestion in Ho Chi Minh City",
      region: "Vietnam",
      description: "Container backlog causes export delays for bulk coffee shipments leaving Vietnam.",
      costImpact: "+$0.20 per unit",
      leadImpact: "+3 weeks",
      satisfactionImpact: "-2",
      riskImpact: "+2"
    },
    {
      title: "Customs inspection delay",
      region: "US Import Gateway",
      description: "A shipment is selected for additional customs inspection, delaying release to the warehouse.",
      costImpact: "+$0.15 per unit",
      leadImpact: "+1 week",
      satisfactionImpact: "-1",
      riskImpact: "+1"
    },
    {
      title: "Mexican border trucking backup",
      region: "Mexico/US border",
      description: "Labor action at a major port slows unloading and container processing.",
      costImpact: "+$0.25 per unit",
      leadImpact: "+1 week",
      satisfactionImpact: "-1",
      riskImpact: "+1"
    },
    {
      title: "Fuel price strike",
      region: "Global",
      description: "Diesel and marine fuel prices rise sharply, increasing transportation costs.",
      costImpact: "+15% shipping cost",
      leadImpact: "No change",
      satisfactionImpact: "0",
      riskImpact: "+1"
    },
    {
      title: "Air freight capacity shortage",
      region: "Global",
      description: "Limited cargo space on aircraft makes emergency air shipments more expensive and harder to book.",
      costImpact: "+$0.80 per unit",
      leadImpact: "+1 week",
      satisfactionImpact: "-1",
      riskImpact: "+2"
    },
    {
      title: "Dockworker strike",
      region: "West Coast Port (US)",
      description: "Labor action at a major port slows unloading and container processing.",
      costImpact: "+$0.35 per unit",
      leadImpact: "+2 weeks",
      satisfactionImpact: "-2",
      riskImpact: "+3"
    },
    {
      title: "Coffee leaf rust outbreak",
      region: "Guatemala",
      description: "A crop disease reduces available high-quality Arabica supply from several farms.",
      costImpact: "+$0.50 per unit",
      leadImpact: "+1 week",
      satisfactionImpact: "-2",
      riskImpact: "+3"
    },
    {
      title: "Robusta quality variability",
      region: "Vietnam",
      description: "A supplier delivers beans with inconsistent moisture content, requiring extra sorting and quality checks.",
      costImpact: "+$0.20 per unit",
      leadImpact: "+1 week",
      satisfactionImpact: "-2",
      riskImpact: "+2"
    },
    {
      title: "Peso depreciation advantage",
      region: "Mexico",
      description: "The Mexican peso weakens against the U.S. dollar, lowering purchasing costs for Mexican coffee.",
      costImpact: "-$0.25 per unit",
      leadImpact: "No change",
      satisfactionImpact: "0",
      riskImpact: "-1"
    },
    {
      title: "Dollar strength raises import pressure",
      region: "Global",
      description: "Currency movements make some supplier contracts more expensive or harder to renegotiate.",
      costImpact: "+$0.30 per unit",
      leadImpact: "No change",
      satisfactionImpact: "0",
      riskImpact: "+1"
    },
    {
      title: "Landslide blocks mountain route",
      region: "Guatemala",
      description: "A landslide blocks a key road between growing regions and export facilities.",
      costImpact: "+$0.25 per unit",
      leadImpact: "+2 weeks",
      satisfactionImpact: "0",
      riskImpact: "+1"
    },
    {
      title: "Typhoon disrupts shipping lane",
      region: "Southeast Asia",
      description: "Severe weather forces vessels to delay departure or reroute around affected waters.",
      costImpact: "+$0.30 per unit",
      leadImpact: "+2 weeks",
      satisfactionImpact: "-2",
      riskImpact: "+2"
    },
    {
      title: "Warehouse labor shortage",
      region: "US Distribution Center",
      description: "Staffing shortages slow receiving, roasting preparation, and outbound fulfillment.",
      costImpact: "+$0.10 per unit",
      leadImpact: "+1 week",
      satisfactionImpact: "-1",
      riskImpact: "+1"
    },
    {
      title: "Supplier misses quality certification",
      region: "Mexico",
      description: "A supplier fails to provide required specialty or sustainability documentation on time.",
      costImpact: "+$0.20 per unit",
      leadImpact: "+1 week",
      satisfactionImpact: "-1",
      riskImpact: "+2"
    },
    {
      title: "Container shortage",
      region: "Global",
      description: "Limited container availability delays booking for ocean freight shipments.",
      costImpact: "+$0.40 per unit",
      leadImpact: "+2 weeks",
      satisfactionImpact: "-2",
      riskImpact: "+2"
    },
    {
      title: "Drought reduces coffee yield",
      region: "Mexico",
      description: "Dry conditions reduce harvest volume, making available specialty lots more expensive.",
      costImpact: "+$0.45 per unit",
      leadImpact: "+1 week",
      satisfactionImpact: "-1",
      riskImpact: "+2"
    },
    {
      title: "Premium lot quality surprise",
      region: "Guatemala",
      description: "A supplier delivers an unusually high-quality harvest lot that improves product appeal.",
      costImpact: "+$0.20 per unit",
      leadImpact: "No change",
      satisfactionImpact: "+2",
      riskImpact: "-1"
    },
    {
      title: "Port documentation error",
      region: "Vietnam",
      description: "Incorrect export paperwork causes a shipment to be held until documents are corrected.",
      costImpact: "+$0.15 per unit",
      leadImpact: "+1 week",
      satisfactionImpact: "-1",
      riskImpact: "+1"
    },
    {
      title: "Backup supplier activated",
      region: "Multi-region",
      description: "The company shifts part of an order to a pre-approved backup supplier after early warning signs of disruption.",
      costImpact: "+$0.35 per unit",
      leadImpact: "-1 week",
      satisfactionImpact: "+1",
      riskImpact: "-2"
    }
  ];

  const mitigationActions = [
    {
      action: "Expedite Freight",
      costEffect: "+$8,000",
      leadEffect: "-4 days",
      satisfactionEffect: "+3",
      riskEffect: "-2"
    },
    {
      action: "Switch Supplier",
      costEffect: "+$12,000",
      leadEffect: "-2 days",
      satisfactionEffect: "+2",
      riskEffect: "-8"
    },
    {
      action: "Add Safety Stock",
      costEffect: "+$6,000",
      leadEffect: "-3 days",
      satisfactionEffect: "+4",
      riskEffect: "-5"
    },
    {
      action: "Communicate Delay",
      costEffect: "+$1,000",
      leadEffect: "0 days",
      satisfactionEffect: "+6",
      riskEffect: "-1"
    },
    {
      action: "Do Nothing",
      costEffect: "$0",
      leadEffect: "0 days",
      satisfactionEffect: "-3",
      riskEffect: "+2"
    }
  ];

  const playbook = [
    {
      title: "Purpose of This Playbook",
      paragraphs: [
        "This playbook translates the results of Chain Reaction: The Global Supply Chain Survival Game into real-world supply chain lessons for Summit Roasters Co.",
        "In the simulation, the player chooses one primary supplier, one shipping method, and one risk strategy at the beginning of the game. Those choices remain mostly fixed throughout the simulation, which allows the player to see how early sourcing and logistics decisions affect total cost, lead time, customer satisfaction, and risk when disruptions occur.",
        "In the real world, companies have more flexibility than the game allows. This playbook explains what the game's simplified choices teach and how Summit Roasters could apply those lessons in a real supply chain strategy."
      ]
    },
    {
      title: "1. Primary Supplier Risk",
      sections: [
        {
          label: "Game Mechanic",
          paragraphs: [
            "At the beginning of the game, the player chooses one primary supplier: Guatemala, Vietnam, or Mexico. Each supplier has a different balance of cost, lead time, quality, and risk."
          ]
        },
        {
          label: "What the Simulation Teaches",
          paragraphs: [
            "Choosing one supplier makes the supply chain easier to manage, but it also creates dependence on that supplier's region. If a disruption affects that region, the company has fewer options and may experience higher costs, longer delays, or lower customer satisfaction.",
            "Each supplier represents a different strategic tradeoff:"
          ],
          items: [
            "Guatemala offers strong specialty coffee quality but may be more exposed to regional weather, road, or volcanic disruptions.",
            "Vietnam can support lower-cost volume supply but may involve longer lead times and greater exposure to international shipping delays.",
            "Mexico provides a nearshore option with shorter lead times, but it may come with higher sourcing costs or limited volume capacity."
          ]
        },
        {
          label: "Real-World Risk Mitigation",
          paragraphs: [
            "In a real supply chain, Summit Roasters should not depend entirely on one origin. The company could reduce risk by developing backup supplier relationships before disruptions happen.",
            "A stronger long-term strategy would be:"
          ],
          items: [
            "Use Guatemala for premium specialty coffee.",
            "Use Vietnam for lower-cost volume supply.",
            "Use Mexico as a nearshore backup for faster replenishment.",
            "Review supplier performance after major disruptions.",
            "Avoid relying on the lowest-cost supplier if it creates too much delivery risk."
          ]
        }
      ]
    },
    {
      title: "2. Nearshoring as a Strategic Tradeoff",
      sections: [
        {
          label: "Game Mechanic",
          paragraphs: [
            "The player can choose Mexico or a truck/nearshore route if they want a faster, more responsive supply chain. These options may cost more than overseas sourcing or ocean freight, but they can reduce lead time risk."
          ]
        },
        {
          label: "What the Simulation Teaches",
          paragraphs: [
            "Nearshoring is not automatically the cheapest option, but it can make the supply chain more responsive. When disruptions happen, shorter transportation distances can help protect delivery speed and customer satisfaction.",
            "The simulation shows that cost is not the only factor in a sourcing decision. A slightly more expensive supplier or route may perform better when the company values speed, flexibility, and resilience."
          ]
        },
        {
          label: "Real-World Risk Mitigation",
          paragraphs: [
            "Summit Roasters should consider Mexico as a strategic nearshore option, especially for urgent replenishment or high-priority customer demand.",
            "Recommended actions:"
          ],
          items: [
            "Use Mexico when speed is more important than lowest cost.",
            "Build relationships with Mexican suppliers before emergencies occur.",
            "Keep truck or regional shipping options available for time-sensitive orders.",
            "Use nearshoring as a backup plan when overseas routes are delayed."
          ]
        }
      ]
    },
    {
      title: "3. Transportation Mode Risk",
      sections: [
        {
          label: "Game Mechanic",
          paragraphs: [
            "The player chooses one shipping method: Ocean Freight, Air Freight, or Truck/Nearshore. Each method affects total cost, lead time, and risk score."
          ]
        },
        {
          label: "What the Simulation Teaches",
          paragraphs: [
            "Transportation decisions create major tradeoffs."
          ],
          items: [
            "Ocean Freight is usually cheaper, but it can create longer lead times and more exposure to port delays.",
            "Air Freight is faster, but it increases cost.",
            "Truck/Nearshore can offer a balanced option when sourcing closer to the U.S. market."
          ]
        },
        {
          label: "Real-World Risk Mitigation",
          paragraphs: [
            "The simulation shows that the best shipping method depends on the company's priorities. A low-cost shipment may look good at the beginning, but it can become expensive if delays damage customer satisfaction or require emergency recovery actions.",
            "Summit Roasters should avoid relying on only one transportation method for every situation.",
            "Recommended actions:"
          ],
          items: [
            "Use ocean freight for planned, lower-urgency shipments.",
            "Use air freight for emergency replenishment or high-value orders.",
            "Use truck/nearshore routes when lead time is the top priority.",
            "Pre-approve backup freight partners before disruptions occur.",
            "Compare shipping decisions using total cost, not just upfront transportation cost."
          ]
        }
      ]
    },
    {
      title: "4. Safety Stock as a Mitigation Action",
      sections: [
        {
          label: "Game Mechanic",
          paragraphs: [
            "During disruption rounds, the player may be able to choose Add Safety Stock as a mitigation response. This option increases cost but can reduce delay damage and protect customer satisfaction."
          ]
        },
        {
          label: "What the Simulation Teaches",
          paragraphs: [
            "Safety stock is a resilience tool. It is not free, but it gives the company a buffer when suppliers, ports, carriers, or customs processes are disrupted.",
            "The simulation shows that paying for extra inventory can feel expensive at first, but it may prevent larger losses later."
          ]
        },
        {
          label: "Real-World Risk Mitigation",
          paragraphs: [
            "Summit Roasters should hold extra inventory for products that are difficult to replace quickly.",
            "Recommended actions:"
          ],
          items: [
            "Keep approximately 2 weeks of safety stock for standard blends.",
            "Keep approximately 3 weeks of safety stock for premium or single-origin products.",
            "Increase safety stock before major launches or seasonal demand spikes.",
            "Review inventory policies after major disruptions.",
            "Balance holding costs against the risk of stockouts and lost customer trust."
          ]
        }
      ]
    },
    {
      title: "5. Customer Communication as a Mitigation Action",
      sections: [
        {
          label: "Game Mechanic",
          paragraphs: [
            "During the game, disruption events can reduce customer satisfaction. Choosing a communication-based response can help limit satisfaction losses, even when the company cannot fully avoid the delay."
          ]
        },
        {
          label: "What the Simulation Teaches",
          paragraphs: [
            "A supply chain problem becomes a customer problem when expectations are not managed. Clear communication does not eliminate the disruption, but it can protect trust.",
            "The simulation shows that customer satisfaction depends on more than speed. Customers are more likely to stay satisfied when they receive early, honest, and realistic updates."
          ]
        },
        {
          label: "Real-World Risk Mitigation",
          paragraphs: [
            "Summit Roasters should create a customer communication plan for supply chain disruptions.",
            "Recommended actions:"
          ],
          items: [
            "Notify customers as soon as a delay becomes likely.",
            "Provide realistic delivery updates instead of overly optimistic promises.",
            "Offer substitute products when a specific origin is unavailable.",
            "Prioritize communication with premium, wholesale, and high-volume customers.",
            "Train customer-facing teams to explain delays clearly and professionally."
          ]
        }
      ]
    },
    {
      title: "6. Emergency Response Tradeoffs",
      sections: [
        {
          label: "Game Mechanic",
          paragraphs: [
            "After a disruption, the player chooses a mitigation action such as Expedite Freight, Switch Supplier, Add Safety Stock, Communicate Delay, or Do Nothing."
          ]
        },
        {
          label: "What the Simulation Teaches",
          paragraphs: [
            "Every emergency response has a tradeoff."
          ],
          items: [
            "Expedite Freight can reduce delays but increases cost.",
            "Switch Supplier can reduce dependence on a disrupted source but may be expensive.",
            "Add Safety Stock protects future availability but increases inventory cost.",
            "Communicate Delay protects customer satisfaction but does not solve the operational delay.",
            "Do Nothing avoids immediate spending but may increase long-term damage."
          ]
        },
        {
          label: "Real-World Risk Mitigation",
          paragraphs: [
            "The simulation shows that inaction is also a decision. Choosing not to respond may save money in the short term, but it can increase risk, delay, and customer dissatisfaction.",
            "Summit Roasters should define emergency response rules before disruptions happen.",
            "Recommended actions:"
          ],
          items: [
            "Set a maximum acceptable lead time before using expedited freight.",
            "Identify which products justify emergency air freight.",
            "Pre-approve backup suppliers for critical coffee origins.",
            "Create a decision guide for when to absorb cost versus accept delay.",
            "Track the financial impact of each disruption response after it occurs."
          ]
        }
      ]
    },
    {
      title: "7. Disruption Monitoring",
      sections: [
        {
          label: "Game Mechanic",
          paragraphs: [
            "The game uses disruption cards to simulate unexpected events such as weather delays, port congestion, fuel price increases, customs inspections, crop disease, and supplier quality issues."
          ]
        },
        {
          label: "What the Simulation Teaches",
          paragraphs: [
            "Disruptions may feel random, but many supply chain risks have early warning signs. Companies that monitor risk indicators can respond faster and reduce damage.",
            "The simulation shows that disruption risk is not limited to one part of the supply chain. Problems can occur at the supplier, during transportation, at the border, or in the final customer experience."
          ]
        },
        {
          label: "Real-World Risk Mitigation",
          paragraphs: [
            "Summit Roasters should monitor key risk signals before they become major disruptions.",
            "Key risks to track:"
          ],
          items: [
            "Weather in coffee-growing regions",
            "Volcanic activity or regional road closures",
            "Port congestion",
            "Fuel price increases",
            "Currency exchange changes",
            "Labor strikes",
            "Crop disease reports",
            "Supplier quality issues",
            "Customs or import documentation changes"
          ]
        },
        {
          label: "Recommended actions:",
          items: [
            "Review disruption indicators before major shipments.",
            "Track risks by supplier region and transportation route.",
            "Create backup plans for the most common disruption types.",
            "Use past disruption data to improve future sourcing decisions."
          ]
        }
      ]
    },
    {
      title: "8. Post-Game Strategy Recommendation",
      sections: [
        {
          label: "What the Simulation Shows",
          paragraphs: [
            "The simulation demonstrates that there is no perfect supply chain choice. A strategy that minimizes cost may increase exposure to delays. A strategy that protects speed may increase total cost. A strategy that improves resilience may require investment before disruptions occur.",
            "The strongest strategy depends on Summit Roasters' business priority:"
          ],
          items: [
            "If the goal is lowest cost, Vietnam and ocean freight may be attractive, but the company should prepare for longer lead times.",
            "If the goal is premium quality, Guatemala may be attractive, but the company should protect against regional disruption.",
            "If the goal is speed and flexibility, Mexico and nearshore transportation may be the strongest option.",
            "If the goal is resilience, the company should invest in backup suppliers, safety stock, flexible freight options, and proactive communication."
          ]
        },
        {
          label: "Recommended Overall Strategy",
          paragraphs: [
            "Summit Roasters should use a Balanced Resilience Strategy.",
            "In the game, this means choosing options that balance cost, lead time, customer satisfaction, and risk rather than simply choosing the cheapest path.",
            "In the real world, this would mean:"
          ],
          items: [
            "Keeping Guatemala as a premium specialty coffee origin.",
            "Using Vietnam for cost-effective volume supply when lead time allows.",
            "Developing Mexico as a nearshore backup for urgent replenishment.",
            "Holding safety stock for key blends.",
            "Maintaining access to emergency freight options.",
            "Communicating early with customers during disruptions.",
            "Monitoring risk indicators before major shipments."
          ]
        }
      ],
      closing: [
        "This approach may cost more than a lowest-cost strategy, but it reduces the chance of severe disruption and helps protect customer satisfaction."
      ]
    },
    {
      title: "Final Takeaway",
      paragraphs: [
        "The main lesson from Global Supply Chain: Disruption Risk! is that supply chain decisions should not be judged by cost alone. A cheaper supplier or shipping method can become expensive when disruptions occur.",
        "Strong supply chains are built through a balance of cost control, speed, flexibility, communication, and resilience. Summit Roasters Co. can reduce disruption risk by planning before problems happen, not just reacting after damage has already occurred."
      ]
    }
  ];

  const state = {
    supplier: "Guatemala",
    shipping: "Ocean Freight",
    strategy: "Balanced",
    started: false,
    round: 0,
    metrics: null,
    baseline: null,
    activeCard: null,
    usedCardIds: new Set(),
    log: [],
    playbookPage: 0
  };

  const els = {
    setupTitle: document.getElementById("setup-title"),
    setupPanel: document.querySelector(".setup-panel"),
    metricsPanel: document.querySelector(".metrics-panel"),
    routePanel: document.querySelector(".route-panel"),
    logPanel: document.querySelector(".log-panel"),
    supplierOptions: document.getElementById("supplierOptions"),
    shippingOptions: document.getElementById("shippingOptions"),
    strategyOptions: document.getElementById("strategyOptions"),
    setupSummary: document.getElementById("setupSummary"),
    supplierHint: document.getElementById("supplierHint"),
    shippingHint: document.getElementById("shippingHint"),
    strategyHint: document.getElementById("strategyHint"),
    startSimulation: document.getElementById("startSimulation"),
    drawCard: document.getElementById("drawCard"),
    resetSimulation: document.getElementById("resetSimulation"),
    roundLabel: document.getElementById("roundLabel"),
    roundDots: document.getElementById("roundDots"),
    costMetric: document.getElementById("costMetric"),
    leadMetric: document.getElementById("leadMetric"),
    satisfactionMetric: document.getElementById("satisfactionMetric"),
    riskMetric: document.getElementById("riskMetric"),
    costBar: document.getElementById("costBar"),
    leadBar: document.getElementById("leadBar"),
    satisfactionBar: document.getElementById("satisfactionBar"),
    riskBar: document.getElementById("riskBar"),
    routeMap: document.getElementById("routeMap"),
    routePathRail: document.getElementById("routePathRail"),
    routePath: document.getElementById("routePath"),
    originDot: document.getElementById("originDot"),
    originLabel: document.getElementById("originLabel"),
    originSubLabel: document.getElementById("originSubLabel"),
    transportLabel: document.getElementById("transportLabel"),
    transportDetail: document.getElementById("transportDetail"),
    routeFacts: document.getElementById("routeFacts"),
    eventLog: document.getElementById("eventLog"),
    finalPanel: document.getElementById("finalPanel"),
    finalContent: document.getElementById("finalContent"),
    returnToGame: document.getElementById("returnToGame"),
    playbookPage: document.getElementById("playbookPage"),
    prevPlaybookPage: document.getElementById("prevPlaybookPage"),
    nextPlaybookPage: document.getElementById("nextPlaybookPage"),
    playbookPageCount: document.getElementById("playbookPageCount"),
    cardOverlay: document.getElementById("cardOverlay"),
    disruptionCard: document.getElementById("disruptionCard"),
    cardRound: document.getElementById("cardRound"),
    cardRegion: document.getElementById("cardRegion"),
    cardTitle: document.getElementById("cardTitle"),
    cardDescription: document.getElementById("cardDescription"),
    cardImpacts: document.getElementById("cardImpacts"),
    flipMitigation: document.getElementById("flipMitigation"),
    reviewDisruption: document.getElementById("reviewDisruption"),
    mitigationActions: document.getElementById("mitigationActions"),
    playbookButton: document.getElementById("playbookButton"),
    playbookOverlay: document.getElementById("playbookOverlay"),
    closePlaybook: document.getElementById("closePlaybook"),
    instructionsButton: document.getElementById("instructionsButton"),
    instructionsOverlay: document.getElementById("instructionsOverlay"),
    closeInstructions: document.getElementById("closeInstructions"),
    startFromInstructions: document.getElementById("startFromInstructions")
  };

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(Math.round(value));
  }

  function formatLead(days) {
    const safeDays = Math.max(0, Math.round(days));
    const weeks = Math.floor(safeDays / 7);
    const extraDays = safeDays % 7;
    if (weeks === 0) {
      return `${extraDays} days`;
    }
    if (extraDays === 0) {
      return `${weeks} ${weeks === 1 ? "week" : "weeks"}`;
    }
    return `${weeks}w ${extraDays}d`;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function getSupplier() {
    return suppliers.find((item) => item.country === state.supplier);
  }

  function getShipping() {
    return shippingOptions.find((item) => item.method === state.shipping);
  }

  function getStrategy() {
    return strategies.find((item) => item.key === state.strategy);
  }

  function getAvailableShippingMethods(country = state.supplier) {
    return shippingAvailability[country] || shippingAvailability.Guatemala;
  }

  function isShippingAllowed(method, country = state.supplier) {
    return getAvailableShippingMethods(country).includes(method);
  }

  function ensureValidShipping() {
    if (!isShippingAllowed(state.shipping)) {
      state.shipping = getAvailableShippingMethods()[0];
    }
  }

  function parseSignedNumber(value) {
    const match = String(value).match(/[+-]?\d+(\.\d+)?/);
    return match ? Number(match[0]) : 0;
  }

  function parseLeadEffect(text) {
    const lower = String(text).toLowerCase();
    if (lower.includes("no change")) return 0;
    const match = lower.match(/([+-])?\s*(\d+(\.\d+)?)\s*(week|day)/);
    if (!match) return 0;
    const sign = match[1] === "-" ? -1 : 1;
    const amount = Number(match[2]);
    return sign * amount * (match[4].startsWith("week") ? 7 : 1);
  }

  function parseCostEffect(text, perUnitContext) {
    const raw = String(text);
    const lower = raw.toLowerCase();
    if (lower.includes("no change")) return 0;

    if (lower.includes("%") && lower.includes("shipping")) {
      const percent = parseSignedNumber(raw) / 100;
      return perUnitContext.shippingCostPerUnit * LAUNCH_UNITS * percent;
    }

    const numeric = parseSignedNumber(raw.replace(/,/g, ""));
    if (lower.includes("per unit")) {
      return numeric * LAUNCH_UNITS;
    }
    return numeric;
  }

  function buildInitialMetrics() {
    const supplier = getSupplier();
    const shipping = getShipping();
    const strategy = getStrategy();
    const preStrategyCost = (supplier.baseCost + shipping.cost) * LAUNCH_UNITS;
    const totalCost = preStrategyCost * (1 + strategy.costMultiplier);

    return {
      totalCost,
      leadDays: (supplier.leadWeeks + shipping.leadWeeks) * 7 + strategy.leadDays,
      satisfaction: clamp(78 + supplier.quality + strategy.satisfaction, 0, 100),
      risk: Math.max(0, supplier.risk + shipping.risk + strategy.risk),
      shippingCostPerUnit: shipping.cost
    };
  }

  function applyDisruption(card) {
    const context = { shippingCostPerUnit: state.metrics.shippingCostPerUnit };
    const costDelta = parseCostEffect(card.costImpact, context);
    const leadDelta = parseLeadEffect(card.leadImpact);
    const satisfactionDelta = parseSignedNumber(card.satisfactionImpact);
    const riskDelta = parseSignedNumber(card.riskImpact);

    state.metrics.totalCost += costDelta;
    state.metrics.leadDays = Math.max(0, state.metrics.leadDays + leadDelta);
    state.metrics.satisfaction = clamp(state.metrics.satisfaction + satisfactionDelta, 0, 100);
    state.metrics.risk = Math.max(0, state.metrics.risk + riskDelta);

    addLog(
      `Round ${state.round + 1}: ${card.title}`,
      `Disruption applied: ${card.costImpact}, ${card.leadImpact}, satisfaction ${card.satisfactionImpact}, risk ${card.riskImpact}.`
    );
  }

  function applyMitigation(action) {
    const costDelta = parseCostEffect(action.costEffect, {
      shippingCostPerUnit: state.metrics.shippingCostPerUnit
    });
    const leadDelta = parseLeadEffect(action.leadEffect);
    const satisfactionDelta = parseSignedNumber(action.satisfactionEffect);
    const riskDelta = parseSignedNumber(action.riskEffect);

    state.metrics.totalCost += costDelta;
    state.metrics.leadDays = Math.max(0, state.metrics.leadDays + leadDelta);
    state.metrics.satisfaction = clamp(state.metrics.satisfaction + satisfactionDelta, 0, 100);
    state.metrics.risk = Math.max(0, state.metrics.risk + riskDelta);

    addLog(
      `Mitigation: ${action.action}`,
      `Action effect: ${action.costEffect}, ${action.leadEffect}, satisfaction ${action.satisfactionEffect}, risk ${action.riskEffect}.`
    );
  }

  function renderOptionGroup(container, items, selectedValue, type) {
    container.innerHTML = "";
    items.forEach((item) => {
      const value = item.country || item.method || item.key;
      const title = item.display || item.country || item.key;
      const unavailable = type === "shipping" && !isShippingAllowed(value);
      const button = document.createElement("button");
      button.type = "button";
      button.className = `option-card${unavailable ? " unavailable" : ""}`;
      button.setAttribute("role", "radio");
      button.setAttribute("aria-checked", String(value === selectedValue));
      button.disabled = state.started || unavailable;
      button.dataset.type = type;
      button.dataset.value = value;
      if (unavailable) {
        button.setAttribute("aria-label", `${title} is unavailable for ${state.supplier}`);
        button.title = `Unavailable for ${state.supplier}`;
      }

      const stats = getOptionStats(item, type);
      button.innerHTML = `
        <span class="option-title">${title}</span>
        <span class="option-statline">${stats.map((stat) => `<span class="mini-chip">${stat}</span>`).join("")}${unavailable ? `<span class="mini-chip locked">Unavailable</span>` : ""}</span>
        <span class="option-copy">${item.logic || item.role}</span>
      `;

      button.addEventListener("click", () => selectOption(type, value));
      container.appendChild(button);
    });
  }

  function getOptionStats(item, type) {
    if (type === "supplier") {
      return [`$${item.baseCost.toFixed(2)}/unit`, `${item.leadWeeks}w`, `Risk ${item.risk}/10`];
    }
    if (type === "shipping") {
      return [`$${item.cost.toFixed(2)}/unit`, `${item.leadWeeks}w`, `Risk ${item.risk}/10`];
    }
    const costText = item.costMultiplier === 0 ? "No cost change" : `${item.costMultiplier > 0 ? "+" : ""}${Math.round(item.costMultiplier * 100)}% cost`;
    const leadText = item.leadDays === 0 ? "No lead change" : `${item.leadDays > 0 ? "+" : ""}${item.leadDays / 7}w`;
    const riskText = item.risk === 0 ? "No risk change" : `${item.risk > 0 ? "+" : ""}${item.risk} risk`;
    return [costText, leadText, riskText];
  }

  function selectOption(type, value) {
    if (state.started) return;
    if (type === "supplier") {
      state.supplier = value;
      ensureValidShipping();
    }
    if (type === "shipping") state.shipping = value;
    if (type === "strategy") state.strategy = value;
    renderAll();
  }

  function renderAll() {
    ensureValidShipping();
    renderOptionGroup(els.supplierOptions, suppliers, state.supplier, "supplier");
    renderOptionGroup(els.shippingOptions, shippingOptions, state.shipping, "shipping");
    renderOptionGroup(els.strategyOptions, strategies, state.strategy, "strategy");
    renderHints();
    renderSetupSummary();
    renderMetrics();
    renderRoundDots();
    renderRoute();
    renderLog();
    syncRoutePanelToLog();
  }

  function renderHints() {
    const supplier = getSupplier();
    const shipping = getShipping();
    const strategy = getStrategy();
    els.supplierHint.textContent = supplier.country === "Guatemala" ? "Premium Arabica origin" : supplier.country === "Vietnam" ? "Low-cost volume origin" : "Nearshore flexibility";
    els.shippingHint.textContent = shipping.display === "Ocean Freight" ? "Cheapest planned bulk option" : shipping.display === "Air Freight" ? "Fast emergency option" : "Nearshore replenishment route";
    els.strategyHint.textContent = strategy.key === "Lowest Cost" ? "Fragile but cheap" : strategy.key === "Balanced" ? "Default steady play" : "Resilience priority";
    document.body.className = `theme-${supplier.country.toLowerCase()}${state.started ? " game-started" : ""}`;
  }

  function renderSetupSummary() {
    if (!state.started) {
      els.setupTitle.textContent = "Choose Your Supply Chain";
      els.setupSummary.classList.add("hidden");
      els.setupSummary.innerHTML = "";
      return;
    }

    const supplier = getSupplier();
    const shipping = getShipping();
    const strategy = getStrategy();
    els.setupTitle.textContent = "Launch Plan Locked";
    els.setupSummary.classList.remove("hidden");
    els.setupSummary.innerHTML = `
      <div class="summary-chip"><span>Supplier</span><strong>${supplier.country}</strong></div>
      <div class="summary-chip"><span>Shipping</span><strong>${shipping.display}</strong></div>
      <div class="summary-chip"><span>Strategy</span><strong>${strategy.key}</strong></div>
    `;
  }

  function renderMetrics() {
    const metrics = state.metrics || buildInitialMetrics();
    const baseline = state.baseline || metrics;
    els.costMetric.textContent = formatCurrency(metrics.totalCost);
    els.leadMetric.textContent = formatLead(metrics.leadDays);
    els.satisfactionMetric.textContent = `${Math.round(metrics.satisfaction)} / 100`;
    els.riskMetric.textContent = `${Math.round(metrics.risk)}`;

    const costMax = Math.max(baseline.totalCost * 1.55, metrics.totalCost, 1);
    const leadMax = Math.max(baseline.leadDays + 42, metrics.leadDays, 1);
    els.costBar.style.width = `${clamp((metrics.totalCost / costMax) * 100, 5, 100)}%`;
    els.leadBar.style.width = `${clamp((metrics.leadDays / leadMax) * 100, 5, 100)}%`;
    els.satisfactionBar.style.width = `${clamp(metrics.satisfaction, 0, 100)}%`;
    els.riskBar.style.width = `${clamp((metrics.risk / 24) * 100, 0, 100)}%`;
  }

  function renderRoundDots() {
    const visibleRound = state.activeCard ? state.round + 1 : state.round;
    els.roundLabel.textContent = `Round ${visibleRound} of ${MAX_ROUNDS}`;
    els.roundDots.innerHTML = "";
    for (let index = 0; index < MAX_ROUNDS; index += 1) {
      const dot = document.createElement("span");
      if (index < state.round) dot.classList.add("done");
      els.roundDots.appendChild(dot);
    }
  }

  function renderRoute() {
    const supplier = getSupplier();
    const shipping = getShipping();
    const strategy = getStrategy();
    const origin = routeOrigins[supplier.country];
    const destination = { x: 446, y: 153 };
    const route = getRouteGeometry(origin, destination, shipping.display);

    els.routeMap.setAttribute("class", `route-map ${route.mode} origin-${supplier.country.toLowerCase()}`);
    els.routePathRail.setAttribute("d", route.path);
    els.routePath.setAttribute("d", route.path);
    els.originDot.setAttribute("cx", origin.x);
    els.originDot.setAttribute("cy", origin.y);
    els.originLabel.textContent = supplier.country;
    els.originSubLabel.textContent = origin.subLabel;
    els.transportLabel.textContent = route.label;
    els.transportLabel.setAttribute("y", route.labelY);
    els.transportDetail.textContent = route.detail;

    els.routeFacts.innerHTML = `
      <div class="fact-box"><span>Supplier</span><strong>${supplier.country}</strong></div>
      <div class="fact-box"><span>Shipping</span><strong>${shipping.display}</strong></div>
      <div class="fact-box"><span>Strategy</span><strong>${strategy.key}</strong></div>
    `;
  }

  const routeOrigins = {
    Guatemala: { x: 274, y: 153, subLabel: "Mountain farm supplier" },
    Vietnam: { x: 274, y: 153, subLabel: "Asia export supplier" },
    Mexico: { x: 274, y: 153, subLabel: "Nearshore Supplier" }
  };

  function getRouteGeometry(origin, destination, method) {
    if (method === "Air Freight") {
      return {
        mode: "mode-air",
        label: "Air Freight",
        labelY: 84,
        detail: "Expedited air lane to the U.S. distribution center.",
        path: `M ${origin.x} ${origin.y} C 320 96, 400 96, ${destination.x} ${destination.y}`
      };
    }
    if (method === "Truck/Nearshore") {
      return {
        mode: "mode-truck",
        label: "Truck/Nearshore",
        labelY: 126,
        detail: "Overland nearshore route to the U.S. retail launch.",
        path: `M ${origin.x} ${origin.y} L ${destination.x} ${destination.y}`
      };
    }
    return {
      mode: "mode-ocean",
      label: "Ocean Freight",
      labelY: 126,
      detail: "Planned vessel lane to the U.S. import gateway.",
      path: `M ${origin.x} ${origin.y} C 320 192, 400 192, ${destination.x} ${destination.y}`
    };
  }

  function renderLog() {
    if (state.log.length === 0) {
      els.eventLog.innerHTML = `<p class="empty-state">Choose a plan, then start the simulation.</p>`;
      syncRoutePanelToLog();
      return;
    }
    els.eventLog.innerHTML = state.log
      .slice(0, 8)
      .map((entry) => `
        <div class="log-entry">
          <strong>${entry.title}</strong>
          <p>${entry.body}</p>
        </div>
      `)
      .join("");
    syncRoutePanelToLog();
  }

  function addLog(title, body) {
    state.log.unshift({ title, body });
    renderLog();
  }

  function syncRoutePanelToLog() {
    if (!els.routePanel || !els.logPanel || !els.setupPanel || !els.metricsPanel) return;
    els.routePanel.style.marginTop = "";
    els.setupPanel.style.marginTop = "";
    if (!state.started || window.innerWidth <= 1120) return;

    window.requestAnimationFrame(() => {
      els.routePanel.style.marginTop = "0px";
      const routeRect = els.routePanel.getBoundingClientRect();
      const logRect = els.logPanel.getBoundingClientRect();
      const setupRect = els.setupPanel.getBoundingClientRect();
      const metricsRect = els.metricsPanel.getBoundingClientRect();
      const targetOffset = logRect.bottom - routeRect.bottom;
      const highestSafeOffset = setupRect.bottom + 18 - routeRect.top;
      const offset = Math.max(highestSafeOffset, Math.min(0, targetOffset));
      const routeTopAfterOffset = routeRect.top + offset;
      const dashboardGap = Math.max(0, logRect.top - metricsRect.bottom);
      const setupTargetBottom = routeTopAfterOffset - dashboardGap;
      const setupOffsetLimit = Math.max(0, metricsRect.bottom - setupRect.bottom);
      const setupOffset = Math.min(setupOffsetLimit, Math.max(0, setupTargetBottom - setupRect.bottom));

      if (offset < 0) {
        els.routePanel.style.marginTop = `${Math.round(offset)}px`;
      }
      if (setupOffset > 0) {
        els.setupPanel.style.marginTop = `${Math.round(setupOffset)}px`;
      }
    });
  }

  function startSimulation() {
    ensureValidShipping();
    state.started = true;
    state.round = 0;
    state.metrics = buildInitialMetrics();
    state.baseline = { ...state.metrics };
    state.usedCardIds = new Set();
    state.activeCard = null;
    state.log = [];
    els.finalPanel.classList.add("hidden");
    els.startSimulation.disabled = true;
    els.drawCard.disabled = false;

    addLog(
      "Launch plan locked",
      `${state.supplier} beans, ${getShipping().display}, ${state.strategy} strategy for a ${LAUNCH_UNITS.toLocaleString("en-US")}-unit retail launch.`
    );
    renderAll();
  }

  function resetSimulation() {
    state.started = false;
    state.round = 0;
    state.metrics = null;
    state.baseline = null;
    state.activeCard = null;
    state.usedCardIds = new Set();
    state.log = [];
    els.startSimulation.disabled = false;
    els.drawCard.disabled = true;
    els.finalPanel.classList.add("hidden");
    hideCardImmediately();
    renderAll();
  }

  function pickDisruptionCard() {
    const weighted = [];
    disruptionCards.forEach((card, index) => {
      if (state.usedCardIds.has(index)) return;
      if (!isCardAllowedForPlan(card)) return;
      const relevance = getCardRelevance(card);
      for (let count = 0; count < relevance; count += 1) {
        weighted.push({ card, index });
      }
    });

    const pool = weighted.length > 0
      ? weighted
      : disruptionCards
          .map((card, index) => ({ card, index }))
          .filter((item) => !state.usedCardIds.has(item.index) && isCardAllowedForPlan(item.card));
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    state.usedCardIds.add(chosen.index);
    return chosen.card;
  }

  function isCardAllowedForPlan(card) {
    return isCardRegionAllowed(card) && isCardShippingRelevant(card);
  }

  function isCardRegionAllowed(card) {
    const region = card.region.toLowerCase().trim();
    const supplier = state.supplier.toLowerCase();
    const isSupplierRegion = region.includes(supplier);
    const isUSRegion = region.includes("us") || region.includes("u.s.") || region.includes("west coast");
    const isGlobalRegion = region.includes("global");
    const isVietnamOceanRegion = state.supplier === "Vietnam" && state.shipping === "Ocean Freight" && region.includes("southeast asia");
    return isSupplierRegion || isUSRegion || isGlobalRegion || isVietnamOceanRegion;
  }

  function isCardShippingRelevant(card) {
    const haystack = `${card.title} ${card.region} ${card.description}`.toLowerCase();
    const isAirOnly = haystack.includes("air freight") || haystack.includes("aircraft");
    const isOceanOnly = /port congestion|port documentation|dockworker|container|shipping lane|vessels|ocean freight/.test(haystack);
    const isTruckOnly = /border trucking|trucking backup|truck/.test(haystack);

    if (state.shipping === "Ocean Freight") {
      return !isAirOnly && !isTruckOnly;
    }
    if (state.shipping === "Air Freight") {
      return !isOceanOnly && !isTruckOnly;
    }
    if (state.shipping === "Truck/Nearshore Route") {
      return !isAirOnly && !isOceanOnly;
    }
    return true;
  }

  function getCardRelevance(card) {
    const supplier = state.supplier.toLowerCase();
    const region = card.region.toLowerCase();
    const title = card.title.toLowerCase();
    const shipping = getShipping().display;
    let weight = 1;

    if (region.includes(supplier)) weight += 4;
    if (region.includes("global") || region.includes("multi") || region.includes("us")) weight += 2;
    if (supplier === "vietnam" && region.includes("southeast asia")) weight += 3;
    if (shipping === "Ocean Freight" && /port|container|dockworker|shipping lane/.test(`${title} ${region}`)) weight += 3;
    if (shipping === "Air Freight" && /air freight|capacity/.test(title)) weight += 4;
    if (shipping === "Truck/Nearshore" && /border|road|route|warehouse/.test(`${title} ${region}`)) weight += 3;

    return weight;
  }

  function drawDisruptionCard() {
    if (!state.started || state.activeCard || state.round >= MAX_ROUNDS) return;
    const card = pickDisruptionCard();
    state.activeCard = card;
    els.drawCard.disabled = true;
    applyDisruption(card);
    renderMetrics();
    renderRoundDots();
    showCard(card);
  }

  function showCard(card) {
    els.disruptionCard.classList.remove("is-flipped", "resolving");
    els.cardRound.textContent = `Round ${state.round + 1}`;
    els.cardRegion.textContent = card.region;
    els.cardTitle.textContent = card.title;
    els.cardDescription.textContent = card.description;
    els.cardImpacts.innerHTML = [
      ["Cost Impact", card.costImpact],
      ["Lead Time Impact", card.leadImpact],
      ["Satisfaction Impact", card.satisfactionImpact],
      ["Risk Impact", card.riskImpact]
    ]
      .map(([label, value]) => `
        <div class="impact-item">
          <span>${label}</span>
          <strong>${value}</strong>
        </div>
      `)
      .join("");

    renderMitigationActions();
    els.cardOverlay.classList.remove("hidden");
  }

  function renderMitigationActions() {
    els.mitigationActions.innerHTML = mitigationActions
      .map((action, index) => `
        <button class="action-choice" type="button" data-action-index="${index}">
          <strong>${action.action}</strong>
          <span>${action.costEffect} | ${action.leadEffect} | Satisfaction ${action.satisfactionEffect} | Risk ${action.riskEffect}</span>
        </button>
      `)
      .join("");

    els.mitigationActions.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        const action = mitigationActions[Number(button.dataset.actionIndex)];
        resolveRound(action);
      });
    });
  }

  function resolveRound(action) {
    if (!state.activeCard) return;
    applyMitigation(action);
    state.round += 1;
    state.activeCard = null;
    renderMetrics();
    renderRoundDots();

    els.disruptionCard.classList.add("resolving");
    window.setTimeout(() => {
      hideCardImmediately();
      if (state.round >= MAX_ROUNDS) {
        finishSimulation();
      } else {
        els.drawCard.disabled = false;
      }
    }, 340);
  }

  function hideCardImmediately() {
    els.cardOverlay.classList.add("hidden");
    els.disruptionCard.classList.remove("is-flipped", "resolving");
  }

  function finishSimulation() {
    const result = calculatePerformance();
    els.drawCard.disabled = true;
    els.finalPanel.classList.remove("hidden");
    els.finalContent.innerHTML = `
      <div class="rating-card">
        <div class="rating-badge">
          <span class="score-pill" style="--score-hue: ${result.scoreHue};">Score ${result.score}/100</span>
          <strong>${result.rating}</strong>
        </div>
        <div class="recommendation">
          <h3>Recommendation</h3>
          <p>${result.recommendation}</p>
          <p>${result.summary}</p>
        </div>
      </div>
    `;
    addLog("Simulation complete", `${result.rating}: ${result.recommendation}`);
  }

  function calculatePerformance() {
    const metrics = state.metrics;
    const baseline = state.baseline;
    const costPenalty = Math.max(0, ((metrics.totalCost - baseline.totalCost) / baseline.totalCost) * 24);
    const leadPenalty = Math.max(0, (metrics.leadDays - baseline.leadDays) / 1.7);
    const riskPenalty = metrics.risk * 1.25;
    const score = clamp(Math.round(60 + metrics.satisfaction * 0.45 - costPenalty - leadPenalty - riskPenalty), 0, 100);
    let rating = "Disrupted Launch";
    if (score >= 85) rating = "Launch Ready";
    else if (score >= 70) rating = "Controlled Risk";
    else if (score >= 55) rating = "Watchlist";
    const scoreHue = Math.round((score / 100) * 132);

    let recommendation = "Adopt the Balanced Resilience Strategy: keep backup origins approved, reserve safety stock for key blends, and use expedited freight only when service levels are at risk.";
    if (metrics.risk >= 16) {
      recommendation = "Risk remains high. Diversify suppliers before the next launch and pre-approve backup freight partners for the most exposed lanes.";
    } else if (metrics.leadDays - baseline.leadDays > 21) {
      recommendation = "Lead time drift is the main constraint. Use Mexico as a nearshore backup and reserve air freight for customer-critical orders.";
    } else if (metrics.satisfaction < 82) {
      recommendation = "Customer confidence needs protection. Communicate delays earlier and hold safety stock for premium and wholesale accounts.";
    } else if (metrics.totalCost > baseline.totalCost * 1.25) {
      recommendation = "Costs climbed quickly. Keep resilience controls, but rebalance toward planned ocean freight and selective safety stock.";
    }

    const summary = `Final metrics: ${formatCurrency(metrics.totalCost)}, ${formatLead(metrics.leadDays)}, satisfaction ${Math.round(metrics.satisfaction)}/100, risk ${Math.round(metrics.risk)}.`;
    return { score, scoreHue, rating, recommendation, summary };
  }

  function renderPlaybook() {
    const item = playbook[state.playbookPage];
    const sections = item.sections
      ? item.sections.map((section) => `
          <div class="book-section">
            <h4>${section.label}</h4>
            ${section.paragraphs ? section.paragraphs.map((entry) => `<p>${entry}</p>`).join("") : ""}
            ${section.items ? `<ul>${section.items.map((entry) => `<li>${entry}</li>`).join("")}</ul>` : ""}
          </div>
        `).join("")
      : "";
    const paragraphs = item.paragraphs ? item.paragraphs.map((entry) => `<p>${entry}</p>`).join("") : "";
    const list = item.list ? `<ul>${item.list.map((entry) => `<li>${entry}</li>`).join("")}</ul>` : "";
    const closing = item.closing ? item.closing.map((entry) => `<p>${entry}</p>`).join("") : "";
    els.playbookPage.classList.remove("is-turning");
    void els.playbookPage.offsetWidth;
    els.playbookPage.classList.add("is-turning");
    els.playbookPage.innerHTML = `
      <h3>${item.title}</h3>
      ${paragraphs}
      ${sections}
      ${list}
      ${closing}
    `;
    els.playbookPageCount.textContent = `Page ${state.playbookPage + 1} of ${playbook.length}`;
    els.prevPlaybookPage.disabled = state.playbookPage === 0;
    els.nextPlaybookPage.disabled = state.playbookPage === playbook.length - 1;
  }

  function openPlaybook() {
    renderPlaybook();
    els.playbookOverlay.classList.remove("hidden");
  }

  function closePlaybook() {
    els.playbookOverlay.classList.add("hidden");
  }

  function turnPlaybookPage(direction) {
    state.playbookPage = clamp(state.playbookPage + direction, 0, playbook.length - 1);
    renderPlaybook();
  }

  function openInstructions() {
    els.instructionsOverlay.classList.remove("hidden");
  }

  function closeInstructions() {
    els.instructionsOverlay.classList.add("hidden");
  }

  els.startSimulation.addEventListener("click", startSimulation);
  els.drawCard.addEventListener("click", drawDisruptionCard);
  els.resetSimulation.addEventListener("click", resetSimulation);
  els.returnToGame.addEventListener("click", resetSimulation);
  els.flipMitigation.addEventListener("click", () => {
    els.disruptionCard.classList.add("is-flipped");
  });
  els.reviewDisruption.addEventListener("click", () => {
    els.disruptionCard.classList.remove("is-flipped");
  });
  els.playbookButton.addEventListener("click", openPlaybook);
  els.closePlaybook.addEventListener("click", closePlaybook);
  els.prevPlaybookPage.addEventListener("click", () => turnPlaybookPage(-1));
  els.nextPlaybookPage.addEventListener("click", () => turnPlaybookPage(1));
  els.playbookOverlay.addEventListener("click", (event) => {
    if (event.target === els.playbookOverlay) closePlaybook();
  });
  els.instructionsButton.addEventListener("click", openInstructions);
  els.closeInstructions.addEventListener("click", closeInstructions);
  els.startFromInstructions.addEventListener("click", closeInstructions);
  els.instructionsOverlay.addEventListener("click", (event) => {
    if (event.target === els.instructionsOverlay) closeInstructions();
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closePlaybook();
      closeInstructions();
    }
  });
  window.addEventListener("resize", syncRoutePanelToLog);

  renderPlaybook();
  renderAll();
})();
