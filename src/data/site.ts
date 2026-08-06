import type { LucideIcon } from "lucide-react";
import {
  Code2,
  Cpu,
  DraftingCompass,
  FlaskConical,
  Mail,
  Linkedin,
  Github,
  Award,
  Mic,
  Calendar,
  Boxes,
} from "lucide-react";

type NavChild = {
  label: string;
  description?: string;
  href: string;
  icon?: LucideIcon;
};

export type NavItem = {
  label: string;
  href: string;
  external?: boolean;
  children?: NavChild[];
};

export type OfferingTheme = "software" | "simulation" | "design" | "research";

export type OfferingSection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
  chips?: string[];
};

export type Offering = {
  icon: LucideIcon;
  title: string;
  theme: OfferingTheme;
  tagline: string;
  description: string;
  intro?: string;
  introItems?: string[];
  lead?: string[];
  sections: OfferingSection[];
};

type NewsItem = {
  tag: string;
  category: string;
  title: string;
  description: string;
  meta: string[];
};

export type LinkedInPost = {
  category: string;
  icon: LucideIcon;
  title: string;
  excerpt: string;
  date: string;
  reactions: number;
  href: string;
};

type SocialLink = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const site = {
  name: "RunToSolve",
  legalName: "RunToSolve",
  tagline: "Get the answer.",
  email: "contact@runtosolve.com",
  founded: 2019,
  linkedin: "https://www.linkedin.com/company/runtosolve/posts/?feedView=all",
  github: "https://github.com/runtosolve",
  apps: "https://apps.runtosolve.com/login",
  youtube: "https://www.youtube.com/watch?v=mV3uEi1iIXo",
  youtubeId: "mV3uEi1iIXo",
};

export const navItems: NavItem[] = [
  {
    label: "Services",
    href: "#what-we-offer",
    children: [
      {
        label: "Software",
        description: "Engineering solutions & validated packages",
        href: "#what-we-offer",
        icon: Code2,
      },
      {
        label: "Simulation",
        description: "Nonlinear FE & thin-walled modeling",
        href: "#what-we-offer",
        icon: Cpu,
      },
      {
        label: "Design",
        description: "Code-compliant CFS & steel design",
        href: "#what-we-offer",
        icon: DraftingCompass,
      },
      {
        label: "Research",
        description: "Materials, methods & open tools",
        href: "#what-we-offer",
        icon: FlaskConical,
      },
    ],
  },
  { label: "About", href: "#about" },
  { label: "Resources", href: "#resources" },
  { label: "Apps", href: site.apps, external: true },
  { label: "GitHub", href: site.github, external: true },
  { label: "Contact", href: "#contact" },
];

export const hero = {
  tags: [
    "Metal Buildings",
    "Light Steel Framing",
    "Storage Rack Systems",
    "Composite Decks",
    "Cold-formed Steel",
  ],
  title: "We equip you with the engineering insight to perform and grow.",
  subtitle:
    "RunToSolve is an engineering technology company advancing industries with software, simulation, design and research.",
  primaryCta: { label: "Get Started", href: "#contact" },
};

export const offerings: Offering[] = [
  {
    icon: Code2,
    title: "Software",
    theme: "software",
    tagline: "Easy-to-use engineering solutions",
    description:
      "Web applications, console apps, customized proprietary solutions, and validated packages built for large-scale concurrent users.",
    introItems: [
      "Easy-to-use engineering solutions",
      "Web applications and console apps",
      "Customized proprietary solutions",
      "Validated packages",
      "Backend built for large-scale concurrent users",
      "One-time purchase or subscription",
      "Technical support",
    ],
    sections: [
      {
        title: "Product & Technical",
        items: [
          "Cross-platform compatibility",
          "API access for integrations",
          "Import/export multiple file formats",
          "Automated report generation",
          "Real-time collaboration for teams",
          "Version history / project tracking",
          "Offline mode available",
          "Open, auditable calculation engines — public on GitHub",
        ],
        chips: ["Windows", "Mac", "Linux", "DXF", "CSV", "Excel", "PDF"],
      },
      {
        title: "Trust & Compliance",
        items: [
          "Compliant with industry standards",
          "Data encryption & secure storage",
          "Regular updates & feature releases",
          "Peer-reviewed / third-party validated methodology",
        ],
        chips: ["AISC", "AISI", "Eurocode"],
      },
      {
        title: "Performance",
        items: [
          "Fast solve times / optimized computation",
          "Handles large, complex models without slowdown",
          "Scalable from single projects to enterprise workloads",
        ],
      },
    ],
  },
  {
    icon: Cpu,
    title: "Simulation",
    theme: "simulation",
    tagline: "Deep nonlinear FE expertise",
    description:
      "Models that capture the actual failure mechanism — with the software engineering to automate it and the code knowledge to make results usable.",
    lead: [
      "Deep nonlinear FE expertise, plus the software engineering to automate it, plus the code knowledge to make the results usable — usually three separate vendors.",
      "Model captures the actual failure mechanism rather than approximating it.",
      "The distinguishing thing isn't access to Abaqus and LS-DYNA — plenty of firms have that. It's the combination of knowing what makes a thin-walled steel model right, having published the validation criteria, and being able to automate it into thousands of runs that feed AISI S100 design checks directly.",
    ],
    sections: [
      {
        title: "Nonlinear FE on commercial solvers",
        paragraphs: [
          "Shell-element models in Abaqus and LS-DYNA with nonlinear geometry, material, and connection behavior — validated against physical test data, applied to CFS shear walls, web crippling, storage racks, and base plates.",
        ],
      },
      {
        title: "Automation and scale",
        paragraphs: [
          "AbaqusBuilder.jl generates .inp files programmatically, and RescaleScripts.jl runs those jobs on cloud HPC. That combination means hundreds of parametric models instead of one hand-built model — which is what actually turns simulation into design rules and span tables.",
        ],
      },
      {
        title: "Its own solvers",
        paragraphs: [
          "Elastic buckling, constrained finite strip, 3D frame, and shell FEA written from scratch in Julia. Owning the solver means it can be embedded anywhere and run fast.",
        ],
        chips: [
          "CUFSM.jl",
          "cFSM.jl",
          "OpenSectionBuckling.jl",
          "InstantFrame.jl",
          "BasePlateFEA.jl",
          "Ferrite.jl",
        ],
      },
      {
        title: "Simulation wired to the codes",
        paragraphs: [
          "Simulation output feeds directly into AISI S100 / SDI / SFIA checks rather than sitting in a results file.",
        ],
        chips: ["AISIS100.jl / .cs", "SDIComposite.jl", "SFIASections.jl", "SteelDeck.jl"],
      },
      {
        title: "Delivered as software",
        paragraphs: [
          "So the simulation capability ships to clients as a tool instead of only a report — including buckling analysis exposed to AI assistants.",
        ],
        chips: ["APIs", "Lambda functions", "Web apps", "MCP server"],
      },
      {
        title: "We model the mechanisms that matter",
        paragraphs: [
          "Shell elements throughout, with nonlinear geometry (large displacement and rotation), nonlinear material, and nonlinear connection behavior — plus contact. That combination is what's required to capture local/distortional buckling, web crippling, and post-peak softening, and it's the type of model Moen has published on for CFS shear walls and web crippling.",
        ],
      },
      {
        title: "Geometric imperfections and residual stress effects",
        paragraphs: [
          "Treated as first-class inputs. Thin-walled member capacity is imperfection-sensitive, so a high-fidelity model has to seed realistic imperfection fields rather than start from a perfect geometry. Moen's academic work on CFS imperfections and elastic buckling underpins this, and the CUFSM.jl / cFSM.jl / OpenSectionBuckling.jl tooling produces the buckling mode shapes used to do it properly.",
        ],
      },
      {
        title: "Validation against physical tests",
        paragraphs: [
          "Moen co-authored the SSRC/journal work on FE modeling recommendations for web crippling — explicitly about which model features are required and how to validate them. Publishing the modeling-best-practices side is different from just running solvers.",
        ],
      },
      {
        title: "Solver choice matched to the physics",
        paragraphs: [
          "Abaqus for implicit static and quasi-static collapse; LS-DYNA for cyclic, dynamic, and impact response where explicit integration and severe post-buckling need it.",
        ],
      },
      {
        title: "Parametric fidelity at scale",
        paragraphs: [
          "AbaqusBuilder.jl writes .inp decks programmatically and RescaleScripts.jl runs them on cloud HPC. High-fidelity models are expensive, so hundreds of runs across geometry, thickness, and material is where the mesh-converged model actually earns its cost — it becomes a design equation or span table instead of one data point.",
        ],
      },
      {
        title: "Its own shell FE formulation",
        paragraphs: [
          "A triangular shell element implemented in Ferrite.jl with both elastic and geometric stiffness matrices — used in TriShellFiniteElement.jl.",
        ],
      },
    ],
  },
  {
    icon: DraftingCompass,
    title: "Design",
    theme: "design",
    tagline: "Design engines, not just analysis",
    description:
      "Automated, code-compliant structural design tools for cold-formed steel (CFS), steel deck, and rack systems.",
    intro:
      "RunToSolve's design capability centers on automated, code-compliant structural design tools for cold-formed steel (CFS), steel deck, and rack systems.",
    sections: [
      {
        title: "Design engines, not just analysis",
        paragraphs: [
          "Julia libraries implemented with code-compliant design checks, so structural designs are generated and verified against code in the same pipeline rather than analyzed separately.",
        ],
      },
      {
        title: "Optimization & automation",
        paragraphs: [
          "Structural member design tables are generated computationally (optimization-driven) instead of by hand, letting manufacturers get design tables and catalogues tailored to specific product lines quickly.",
        ],
        chips: ["Joists", "Deck panels", "Beams", "Studs"],
      },
      {
        title: "Component-level to structural-level design modeling",
        paragraphs: [
          "From baseplate for rack systems to roof panels, design decisions for specific problems, calibrated against physical test data rather than pure theory.",
        ],
      },
      {
        title: "From design to deliverable",
        paragraphs: [
          "The web app layer (with Docker containers) wraps these design engines into tools that close the loop from calculation to a client-ready document.",
        ],
        chips: ["Bills of materials", "Analysis", "PDF design reports"],
      },
      {
        title: "Data-Driven Engineering Design tools",
        paragraphs: [
          "Models trained on physical test databases to predict design capacities, live at apps.runtosolve.com. LLM-driven interfaces over Julia-based engineering solvers, letting engineers query/generate designs conversationally.",
        ],
      },
    ],
  },
  {
    icon: FlaskConical,
    title: "Research",
    theme: "research",
    tagline: "Open research for structural systems",
    description:
      "Innovative materials, cross-sectional configurations, and advanced computational methods — shared through publications, open-source tools, and industry collaboration.",
    sections: [
      {
        title: "What do we research?",
        paragraphs: [
          "We conduct research on innovative materials, cross-sectional configurations, and advanced computational analysis and design methodologies for structural systems. Our work spans numerical simulation, finite element analysis, optimization, and experimental validation to better understand structural behavior and improve engineering solutions. By combining rigorous research with practical engineering applications, we develop methods that enhance structural safety, efficiency, and constructability while addressing emerging challenges in the built environment.",
        ],
      },
      {
        title: "Who are our collaborators?",
        paragraphs: [
          "We collaborate with manufacturers and industry partners to advance engineering standards and best practices that improve structural design, manufacturing, and performance. Through joint research initiatives, product development, and technical evaluation, we help bridge the gap between academic research and industry implementation. Our work provides the technical foundation needed to support new products, refine design methodologies, and improve the reliability and efficiency of structural systems.",
        ],
      },
      {
        title: "How do we share our work?",
        paragraphs: [
          "We disseminate our research through peer-reviewed publications, open-source software, and presentations at national and international conferences. By making our computational tools and research findings openly available, we enable engineers, researchers, and students to reproduce, validate, and build upon our work. We are committed to advancing the structural engineering community by promoting transparency, collaboration, and the practical application of research through accessible technical resources.",
        ],
      },
    ],
  },
];

export const about = {
  eyebrow: "About RunToSolve",
  title: "Engineering expertise, meet modern software.",
  intro:
    "RunToSolve advances the steel construction industry by pairing structural engineering depth with modern software development.",
  points: [
    "Research & optimization tools for steel manufacturers, fabricators, engineers, and developers.",
    "Code-compliant engineering solutions and automated design workflows.",
    "Custom web & software applications backed by open-source R&D.",
  ],
  capabilities: [
    "Finite Element Analysis (FEA)",
    "Structural optimization",
    "ICC-ES code compliance",
    "Automated engineering workflows",
    "AI-powered data solutions",
    "Web & software applications",
  ],
  servicesProvided: ["Application Development", "Web Development", "Technical Support"],
  availability: ["Available", "Remote"],
  closing:
    "From profile-level analysis to full-structure performance — get answers you can trust.",
};

export const leadership = {
  name: "Cris Moen",
  role: "President & CEO",
  org: "RunToSolve, LLC",
  location: "Baltimore, Maryland, United States",
  imageKey: "cris-moen",
  bio: [
    "Structural engineer and software builder specializing in cold-formed steel, thin-walled structures, and computational design.",
    "Leads RunToSolve's mission to turn engineering standards into fast, reliable, open software.",
  ],
  linkedin: "https://www.linkedin.com/in/cris-moen-3b42a34/",
};

export const news: NewsItem[] = [
  {
    tag: "Podcast",
    category: "Feature",
    title: "Cris Moen Discusses Digital CFS Tools and Automation",
    description:
      "RunToSolve founder Dr. Cristopher D. Moen shares insights on cold-formed steel engineering, software automation, and the future of digital design tools in a podcast hosted by Scottsdale Construction Systems.",
    meta: ["Podcast Feature", "CFS Innovation", "Digital Tools"],
  },
  {
    tag: "Award",
    category: "Recognition",
    title: "AEC Tech Hackathon — Most Impactful Hack Award",
    description:
      "Our team was recognized in NYC for a contract-analysis tool powered by a locally runnable LLM that drafts B101 agreements, extracts scope-of-work details, and cross-validates against Revit models.",
    meta: ["New York City", "Most Impactful", "AI + BIM"],
  },
];

export const resources = {
  description:
    "Watch our latest video to learn how we bring simulation, software, and design research to the steel construction industry.",
  videoTitle: "Metal building purlin line strength by computation",
  cta: { label: "View Resources", href: site.github },
};

export const linkedInPosts: LinkedInPost[] = [
  {
    category: "Event",
    icon: Calendar,
    title: "Heading to JuliaCon 2026",
    excerpt:
      "Cris Moen will lead the “Engineering with Julia” minisymposium in Mainz, Germany. Julia is at the core of how we build our tools.",
    date: "2d",
    reactions: 34,
    href: "https://juliacon.org/2026/",
  },
  {
    category: "AI + Open Source",
    icon: Cpu,
    title: "Elastic Buckling, Powered by AI",
    excerpt:
      "At the CFSEI Expo, Chu Ding demoed an open-source package for elastic buckling analysis — plus AI agents using the Model Context Protocol (MCP) to run it reliably.",
    date: "1mo",
    reactions: 78,
    href: "https://github.com/runtosolve",
  },
  {
    category: "Conference",
    icon: Mic,
    title: "Designing with Data at NASCC",
    excerpt:
      "We led the “Designing with Data” session at the North American Steel Construction Conference in Atlanta — recent wins and open challenges in data-driven design.",
    date: "2mo",
    reactions: 21,
    href: site.linkedin,
  },
  {
    category: "Open Source",
    icon: Github,
    title: "TriShellFiniteElement.jl",
    excerpt:
      "An open-source Mindlin triangular shell finite element for Ferrite.jl — targeting thin-walled analysis, benchmarked against Abaqus S4R/S3R.",
    date: "2mo",
    reactions: 10,
    href: "https://github.com/runtosolve/TriShellFiniteElement.jl",
  },
  {
    category: "Open Source",
    icon: Code2,
    title: "Beyond Spreadsheets: AISIS100.cs",
    excerpt:
      "The AISI S100 spec as callable, open-source .NET methods — tension, compression, flexure, shear, connections, and distortional buckling across editions.",
    date: "3mo",
    reactions: 29,
    href: "https://github.com/runtosolve",
  },
  {
    category: "Open Source",
    icon: Boxes,
    title: "ACI216.jl Released",
    excerpt:
      "A Julia package for concrete fire-resistance checks per ACI/TMS 216.1M-14 — temperature interpolation, strength reduction, and prescriptive checks.",
    date: "3mo",
    reactions: 9,
    href: "https://github.com/runtosolve/ACI216.jl",
  },
  {
    category: "Award",
    icon: Award,
    title: "Most Impactful Hack — AEC Tech",
    excerpt:
      "Chu Ding and team won Most Impactful Hack at the AEC Tech Hackathon (CORE studio, Thornton Tomasetti) for an LLM-powered contract & scope tool.",
    date: "7mo",
    reactions: 23,
    href: site.linkedin,
  },
];

export const socials: SocialLink[] = [
  { label: "Email", href: `mailto:${site.email}`, icon: Mail },
  { label: "LinkedIn", href: site.linkedin, icon: Linkedin },
  { label: "GitHub", href: site.github, icon: Github },
];
