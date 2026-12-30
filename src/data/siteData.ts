export type ServiceId =
  | 'network-infrastructure'
  | 'hardware-software'
  | 'application-development'
  | 'managed-technology';

export interface ServicePillar {
  id: ServiceId;
  index: string;
  orbitLabel: string;
  shortTitle: string;
  title: string;
  summary: string;
  description: string;
  capabilities: string[];
  outcome: string;
  deliverables: string[];
}

export interface ProblemSolutionRow {
  id: string;
  problem: string;
  solution: string;
  serviceId: ServiceId;
}

export interface WhyHighlight {
  index: string;
  title: string;
  description: string;
  metric: string;
  metricLabel: string;
}

export interface IndustryItem {
  id: string;
  title: string;
  summary: string;
  focusAreas: string[];
  typicalEngagement: string;
}

export interface MethodologyStage {
  stage: string;
  title: string;
  summary: string;
  output: string;
}

export interface InsightItem {
  id: string;
  slug: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  author: string;
  authorRole: string;
  keyTakeaways: string[];
  body: string[];
}

export interface LeaderProfile {
  id: string;
  name: string;
  /** Clearly marked role — update here if a specific executive title is later confirmed. */
  role: string;
  bio: string;
  photoSrc: string;
  photoAlt: string;
  photoWidth: number;
  photoHeight: number;
  /** Subtle framing offset so both portraits share a balanced eye-line without cropping heads. */
  photoClassName: string;
}

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    id: 'network-infrastructure',
    index: '01',
    orbitLabel: 'Networks',
    shortTitle: 'Networks',
    title: 'Networks',
    summary:
      'We design and install office, campus and multi-branch networks, including cabling, servers and security.',
    description:
      'We design and install reliable office, campus and multi-branch networks so your team stays connected without single points of failure. From structured cabling and server rooms to firewall rules and backup connections, every layer is built to stay steady and easy to support.',
    capabilities: [
      'Office switches, routers and multi-branch links',
      'Structured fibre and Cat6A cabling',
      'Server rack setup, storage and backup power planning',
      'Firewall protection, separated networks and failover testing',
    ],
    outcome: 'Steady internal connections built for reliable daily operations.',
    deliverables: ['Network diagrams', 'Equipment list', 'Setup check report', 'Support guide'],
  },
  {
    id: 'hardware-software',
    index: '02',
    orbitLabel: 'Hardware and software',
    shortTitle: 'Hardware and software',
    title: 'Hardware and software',
    summary:
      'We supply and set up computers, servers and licensed software, and connect your systems.',
    description:
      'Technology works best when hardware and software are planned together. We supply computers, servers and licensed software matched to your daily work, and connect the tools your staff already rely on.',
    capabilities: [
      'Computer, server and equipment sizing, supply and setup',
      'Operating system and database planning',
      'Standardised staff computers and replacement planning',
      'Software licensing review and system connections',
    ],
    outcome: 'Equipment and software that work smoothly together and last longer.',
    deliverables: ['Setup plan', 'Capacity plan', 'Rollout checklist', 'Equipment register'],
  },
  {
    id: 'application-development',
    index: '03',
    orbitLabel: 'Web and applications',
    shortTitle: 'Web and applications',
    title: 'Web and applications',
    summary:
      'We build and launch websites, staff portals and business apps.',
    description:
      'We build and launch clear, reliable software for daily work, including company websites, staff portals, reporting dashboards and connections to your existing business tools.',
    capabilities: [
      'Company websites, staff portals and custom business apps',
      'Connecting separate tools and secure data links',
      'Cloud hosting setup and smooth releases',
      'Testing, speed checks and plain written guides',
    ],
    outcome: 'Practical websites and business tools that are easy to run and update.',
    deliverables: ['Build outline', 'Live source code', 'Release setup', 'User guide'],
  },
  {
    id: 'managed-technology',
    index: '04',
    orbitLabel: 'Managed IT',
    shortTitle: 'Managed IT',
    title: 'Managed IT',
    summary:
      'We monitor, maintain and support your technology, and advise on what to improve.',
    description:
      'After launch, our team stays beside you to keep things running smoothly and help you plan ahead. We combine ongoing monitoring, regular maintenance, backup checks and practical advice under clear support terms.',
    capabilities: [
      'Ongoing monitoring and fast help when issues happen',
      'Backup checks and recovery testing',
      'Regular reviews and advice on what to improve next',
      'Agreed support response times and supplier coordination',
    ],
    outcome: 'Steady day-to-day technology with fewer unexpected outages.',
    deliverables: ['Support agreement', 'Monthly health summary', 'Backup reports', 'Improvement plan'],
  },
];

export const WHY_HIGHLIGHTS: WhyHighlight[] = [
  {
    index: '01',
    title: 'One accountable team',
    description:
      'One team handles network setup, equipment supply, software delivery and ongoing support, so there is no passing the blame between separate suppliers.',
    metric: '4 Pillars',
    metricLabel: 'All under one roof',
  },
  {
    index: '02',
    title: 'Simple and dependable',
    description:
      'We design systems with clear fault boundaries, written records and tested backups instead of overcomplicated setups that are hard to fix.',
    metric: '99.98%',
    metricLabel: 'Planned uptime target',
  },
  {
    index: '03',
    title: 'Clear written handovers',
    description:
      'From the first site review to final handover, every step comes with written requirements, sign-off checks and complete records your team can use.',
    metric: '100%',
    metricLabel: 'Handovers with full records',
  },
  {
    index: '04',
    title: 'Ready to grow with you',
    description:
      'Whether you are growing from one office to several branches or updating older tools, our setups expand in stages without forcing a full rebuild.',
    metric: '3 to 5 Yr',
    metricLabel: 'Planning horizon',
  },
];

export const PROBLEM_SOLUTION_ROWS: ProblemSolutionRow[] = [
  {
    id: 'network-dropping',
    problem: 'Network keeps dropping',
    solution: 'We design and install reliable business networks.',
    serviceId: 'network-infrastructure',
  },
  {
    id: 'equipment-old',
    problem: 'Equipment is old',
    solution: 'We supply, install and maintain it.',
    serviceId: 'hardware-software',
  },
  {
    id: 'systems-disconnected',
    problem: "Systems don't talk to each other",
    solution: 'We connect them.',
    serviceId: 'hardware-software',
  },
  {
    id: 'software-outdated',
    problem: 'Website or software is outdated',
    solution: 'We build and launch better ones.',
    serviceId: 'application-development',
  },
  {
    id: 'no-support',
    problem: 'No one to call when things break',
    solution: 'We monitor and support your technology.',
    serviceId: 'managed-technology',
  },
];

export const INDUSTRIES: IndustryItem[] = [
  {
    id: 'manufacturing-logistics',
    title: 'Manufacturing',
    summary:
      'Reliable networks across your plant and warehouse, dependable equipment, and dashboards that connect floor data to management.',
    focusAreas: [],
    typicalEngagement: 'Plant floor structured cabling & inventory reporting platform',
  },
  {
    id: 'financial-services',
    title: 'Financial institutions',
    summary:
      'Secure, separated networks, backup connections between branches, protected data, and internal systems that are easy to audit.',
    focusAreas: [],
    typicalEngagement: 'Multi-branch network refresh & disaster recovery hardening',
  },
  {
    id: 'healthcare-education',
    title: 'Education',
    summary:
      'Campus-wide Wi-Fi and fibre, computer setup and support, and portals for student records and daily administration.',
    focusAreas: [],
    typicalEngagement: 'Unified campus network deployment & managed support contract',
  },
  {
    id: 'enterprise-corporate',
    title: 'Corporates and growing businesses',
    summary:
      'Office IT setup, cloud and business software, custom websites and applications, and ongoing technical support.',
    focusAreas: [],
    typicalEngagement: 'Headquarters IT fit-out & ongoing managed technology partnership',
  },
];

export const METHODOLOGY_STAGES: MethodologyStage[] = [
  {
    stage: '01',
    title: 'Review',
    summary:
      'We check your current equipment, networks, workflows, risks and goals so we understand where you stand before suggesting changes.',
    output: 'Assessment report',
  },
  {
    stage: '02',
    title: 'Plan',
    summary:
      'We prepare clear plans, equipment lists, software outlines, timelines and purchasing schedules matched to your budget.',
    output: 'Approved project plan',
  },
  {
    stage: '03',
    title: 'Build and launch',
    summary:
      'We install equipment, build your software, move systems across in stages and test everything thoroughly so daily work stays smooth.',
    output: 'Tested live system',
  },
  {
    stage: '04',
    title: 'Support and improve',
    summary:
      'Ongoing monitoring, regular maintenance, updated records and periodic reviews keep everything running well as your needs change.',
    output: 'Support agreement and roadmap',
  },
];

export const INSIGHTS: InsightItem[] = [
  {
    id: 'resilient-network-segmentation',
    slug: 'network-segmentation',
    category: 'Infrastructure',
    date: 'November 2026',
    readTime: '5 min read',
    title: 'Designing Practical Network Segmentation for Growing Multi-Site Enterprises',
    excerpt:
      'Why clear VLAN boundaries, dual-carrier failover, and disciplined cabling documentation outperform overly complex security overlays.',
    author: 'Ologix Infrastructure Practice',
    authorRole: 'Enterprise Networking Team',
    keyTakeaways: [
      'Separate corporate traffic, guest devices, voice systems, and operational hardware at the switching layer before adding policy rules.',
      'Document every port, patch panel, and failover route so troubleshooting never depends on a single individual’s memory.',
      'Validate backup WAN links quarterly under realistic load rather than trusting idle link-up indicators.',
    ],
    body: [
      'Most growing organizations experience infrastructure friction not because they purchased weak hardware, but because their networks expanded organically without an overarching structural plan. Adding a new floor, branch, or software platform onto a flat local network quietly multiplies blast radius during faults.',
      'Practical enterprise segmentation begins with clarity: grouping devices by operational role rather than physical location. When point-of-sale terminals, administrative workstations, VoIP handsets, and guest laptops share the same broadcast domain, a single misconfigured device or broadcast storm can interrupt essential business operations.',
      'Equally important is physical and logical documentation. At Ologix, every network deployment concludes with labeled patch schedules, versioned topology diagrams, and tested failover playbooks. When your internal team or managed partner can isolate an issue in minutes instead of hours, resilience stops being an abstract promise and becomes everyday operational certainty.',
    ],
  },
  {
    id: 'aligning-hardware-software-lifecycles',
    slug: 'hardware-software-roadmaps',
    category: 'Architecture',
    date: 'October 2026',
    readTime: '4 min read',
    title: 'Closing the Gap Between Hardware Procurement and Software Roadmaps',
    excerpt:
      'A structured framework for sizing server capacity, endpoint fleets, and licensing agreements so capital expenditure delivers multi-year value.',
    author: 'Ologix Advisory Desk',
    authorRole: 'Systems Architecture Team',
    keyTakeaways: [
      'Audit software workload growth over a 36-to-60-month horizon before approving server or cloud commitments.',
      'Standardize workstation models into two or three tiers to reduce spare-parts overhead and simplify imaging.',
      'Consolidate overlapping SaaS and on-premise licenses during annual budget reviews.',
    ],
    body: [
      'Hardware and software budgets are frequently managed in separate approval cycles. Finance approves server refreshes based on depreciation schedules, while department heads adopt new software tools reactively, leading to underutilized racks in one office and bottlenecked applications in another.',
      'Aligning both layers starts with a workload inventory. Mapping peak concurrency, storage growth, latency tolerance, and backup retention rules lets engineering teams specify compute and storage that remain comfortably within headroom without overbuying idle capacity.',
      'For end-user fleets, standardization delivers the quietest return on investment. Limiting hardware variants reduces warranty confusion, accelerates onboarding, and enables predictable rolling replacement instead of disruptive emergency purchases.',
    ],
  },
  {
    id: 'deployment-readiness-checklist',
    slug: 'prototype-to-production',
    category: 'Application Engineering',
    date: 'September 2026',
    readTime: '6 min read',
    title: 'What Separates an Internal Prototype from a Production-Ready Enterprise Application',
    excerpt:
      'Operational discipline (role governance, automated deployments, observability, and operator handover) determines whether custom software lasts.',
    author: 'Ologix Software Engineering',
    authorRole: 'Application Delivery Team',
    keyTakeaways: [
      'Design authentication, audit trails, and role-based permissions into the data model from week one.',
      'Automate build, test, and rollback procedures so routine updates carry low operational risk.',
      'Treat written runbooks and team training as core deliverables alongside source code.',
    ],
    body: [
      'Custom web applications often demonstrate well in staging yet stumble in daily enterprise use. The gap rarely sits in visual polish; it emerges in missing backup procedures, unclear exception handling, undocumented integrations, and manual deployment habits.',
      'Production readiness requires thinking from day two backward. How does an administrator reset access safely? What happens when an upstream ERP API times out? Can a patch be rolled back cleanly in under five minutes if an unexpected edge case appears?',
      'By pairing clean application code with structured deployment pipelines, automated health checks, and clear operational documentation, Ologix ensures every software engagement remains maintainable long after launch day.',
    ],
  },
];

export const COMPANY_CONTACT = {
  legalName: 'Ologix Technologies Limited',
  email: 'enquiries@ologixtechnologies.com',
  phone: '+234 (0) 1 453 8920',
  addressLine1: '14B Adeola Odeku Street, Victoria Island',
  addressLine2: 'Lagos, Nigeria',
  hours: 'Monday to Friday · 8:00 AM to 6:00 PM WAT',
};

/**
 * Leadership / Founders displayed in the lower half of the About section.
 * Roles are kept as "Co-Founder" until specific executive titles are finalized.
 */
export const LEADERSHIP_TEAM: LeaderProfile[] = [
  {
    id: 'oladimeji-oduyebo',
    name: 'Mr. Oladimeji Oduyebo',
    role: 'Co-Founder',
    bio: 'Co-leading Ologix’s strategic vision, enterprise client partnerships, and operational delivery, focused on building dependable technology foundations that scale with business growth.',
    photoSrc: '/assets/images/leader-oladimeji.webp',
    photoAlt: 'Portrait of Mr. Oladimeji Oduyebo, Co-Founder of Ologix Technologies Limited',
    photoWidth: 400,
    photoHeight: 568,
    photoClassName: 'object-[50%_0%] scale-[1.06] origin-[50%_18%]',
  },
  {
    id: 'ogechukwu-chukwunedum',
    name: 'Chukwunedum Ogechukwu',
    role: 'Co-Founder',
    bio: 'Driving engineering excellence, operational execution, and structured technology delivery across infrastructure, software, and managed IT engagements.',
    photoSrc: '/assets/images/leader-ogechukwu.webp',
    photoAlt: 'Portrait of Chukwunedum Ogechukwu, Co-Founder of Ologix Technologies Limited',
    photoWidth: 440,
    photoHeight: 586,
    photoClassName: 'object-[50%_100%] scale-[1.14] origin-[50%_100%]',
  },
];
