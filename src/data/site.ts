import type { LucideIcon } from "lucide-react";
import {
  Code2,
  Cpu,
  DraftingCompass,
  FlaskConical,
  Mail,
  Linkedin,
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
  tagline?: string;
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
  video?: { id: string; url: string; cta: string; host: string };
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
        description: "Nonlinear FE through failure, dynamics & impact",
        href: "#what-we-offer",
        icon: Cpu,
      },
      {
        label: "Design",
        description: "Code-compliant structural design automation",
        href: "#what-we-offer",
        icon: DraftingCompass,
      },
      {
        label: "Research",
        description: "Sponsored research, methods & open tools",
        href: "#what-we-offer",
        icon: FlaskConical,
      },
    ],
  },
  { label: "About", href: "#about" },
];

export const hero = {
  title: "Engineering insight to perform and grow",
  subtitle:
    "RunToSolve leads engineering advances for government and industries with open-source software, simulation, design and research.",
};

export const offerings: Offering[] = [
  {
    icon: Code2,
    title: "Software",
    theme: "software",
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
        paragraphs: [
          "Cross-platform compatibility (Windows, Mac, Linux). API access for integrations. Import/export multiple file formats (DXF, CSV, Excel, etc.). Automated report generation (PDF/Excel outputs). Real-time collaboration for teams. Version history / project tracking. Offline mode available. Open, auditable calculation engines — public on GitHub.",
        ],
        chips: ["Windows", "Mac", "Linux", "DXF", "CSV", "Excel", "PDF"],
        items: [
          "Cross-platform compatibility (Windows, Mac, Linux)",
          "API access for integrations",
          "Import/export multiple file formats (DXF, CSV, Excel, etc.)",
          "Automated report generation (PDF/Excel outputs)",
          "Real-time collaboration for teams",
          "Version history / project tracking",
          "Offline mode available",
          "Open, auditable calculation engines — public on GitHub",
        ],
      },
      {
        title: "Trust & Compliance",
        paragraphs: [
          "Compliant with industry standards (AISC, AISI, ACI, ASCE 7, Eurocode, etc.). Data encryption & secure storage. Regular updates & feature releases. Peer-reviewed / third-party validated methodology.",
        ],
        chips: ["AISC", "AISI", "ACI", "ASCE 7", "Eurocode"],
        items: [
          "Compliant with industry standards (AISC, AISI, ACI, ASCE 7, Eurocode, etc.)",
          "Data encryption & secure storage",
          "Regular updates & feature releases",
          "Peer-reviewed / third-party validated methodology",
        ],
      },
      {
        title: "Performance",
        paragraphs: [
          "Fast solve times / optimized computation. Handles large, complex models without slowdown. Scalable from single projects to enterprise workloads.",
        ],
        chips: [
          "Fast solve times / optimized computation",
          "Large, complex models",
          "Enterprise workloads",
        ],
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
    description:
      "Steel and concrete models that capture the actual failure mechanism, run at scale on cloud HPC and automated end to end.",
    lead: [
      "Deep nonlinear FE expertise, plus the software engineering to automate it, plus the code knowledge to make the results usable — usually three separate vendors.",
      "Model captures the actual failure mechanism rather than approximating it.",
      "The distinguishing thing isn't access to Abaqus and LS-DYNA — plenty of firms have that. It's the combination of knowing what makes a nonlinear steel or concrete model right, having published the validation criteria, and being able to automate it into thousands of runs that feed design checks and design rules directly.",
    ],
    sections: [
      {
        title: "Nonlinear FE on commercial solvers",
        paragraphs: [
          "Shell and solid finite element models in Abaqus and LS-DYNA with nonlinear geometry, material, connection, and contact behavior — including steel–concrete contact on solid concrete foundations — validated against physical tests and independent analyses, with mesh convergence studies.",
        ],
        chips: ["Abaqus", "LS-DYNA", "Shell & solid elements", "Steel–concrete contact"],
        items: [
          "Cold-formed steel shear walls",
          "Web crippling",
          "Storage racks",
          "Base plates on concrete foundations",
          "Steel and concrete components",
        ],
      },
      {
        title: "Simulation campaigns on cloud HPC",
        paragraphs: [
          "We run large, high-fidelity nonlinear simulation campaigns on cloud high-performance computing — AWS EC2, Rescale, and dedicated cloud servers — using our own tools to generate input files, submit and monitor batch jobs, extract results, and produce reports. AbaqusBuilder.jl generates .inp files programmatically, which means hundreds of parametric models instead of one hand-built model — what actually turns simulation into design rules and span tables.",
        ],
        chips: ["AWS EC2", "Rescale", "Dedicated cloud servers", "AbaqusBuilder.jl", "RescaleScripts.jl"],
        items: [
          "Hundreds of parametric models instead of one hand-built model",
          "Which is what actually turns simulation into design rules and span tables",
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
        items: [
          "Elastic buckling",
          "Constrained finite strip",
          "3D frame",
          "Shell FEA written from scratch in Julia",
          "Owning the solver means it can be embedded anywhere and run fast",
        ],
      },
      {
        title: "Simulation wired to the codes",
        paragraphs: [
          "Simulation output feeds directly into AISI S100 / SDI / SFIA checks rather than sitting in a results file.",
        ],
        chips: ["AISIS100.jl / .cs", "SDIComposite.jl", "SFIASections.jl", "SteelDeck.jl"],
        items: [
          "AISI S100 / SDI / SFIA checks",
          "Simulation output feeds directly into AISI S100 / SDI / SFIA checks rather than sitting in a results file",
        ],
      },
      {
        title: "Delivered as software",
        paragraphs: [
          "So the simulation capability ships to clients as a tool instead of only a report — including buckling analysis exposed to AI assistants.",
        ],
        chips: ["APIs", "Lambda functions", "Web apps", "MCP server"],
        items: [
          "So the simulation capability ships to clients as a tool instead of only a report",
          "Including buckling analysis exposed to AI assistants",
        ],
      },
      {
        title: "We model the mechanisms that matter",
        paragraphs: [
          "Shell elements throughout, with nonlinear geometry (large displacement and rotation), nonlinear material, and nonlinear connection behavior — plus contact. That combination is what's required to capture local/distortional buckling, web crippling, and post-peak softening, and it's the type of model Moen has published on for CFS shear walls and web crippling.",
        ],
        chips: [
          "Nonlinear geometry (large displacement and rotation)",
          "Nonlinear material",
          "Nonlinear connection behavior",
          "Contact",
        ],
        items: [
          "Local/distortional buckling",
          "Web crippling",
          "Post-peak softening",
          "CFS shear walls and web crippling",
        ],
      },
      {
        title: "Geometric imperfections and residual stress effects",
        paragraphs: [
          "Treated as first-class inputs. Thin-walled member capacity is imperfection-sensitive, so a high-fidelity model has to seed realistic imperfection fields rather than start from a perfect geometry. Moen's academic work on CFS imperfections and elastic buckling underpins this, and the CUFSM.jl / cFSM.jl / OpenSectionBuckling.jl tooling produces the buckling mode shapes used to do it properly.",
        ],
        chips: ["CUFSM.jl", "cFSM.jl", "OpenSectionBuckling.jl"],
        items: [
          "Treated as first-class inputs",
          "A high-fidelity model has to seed realistic imperfection fields rather than start from a perfect geometry",
          "The CUFSM.jl / cFSM.jl / OpenSectionBuckling.jl tooling produces the buckling mode shapes used to do it properly",
        ],
      },
      {
        title: "Validation against physical tests",
        paragraphs: [
          "Every model is checked with mesh convergence studies and validated against independent analyses and physical tests — for example, base plate rotational stiffness within 5% of an independent analysis. Moen co-authored the SSRC/journal work on FE modeling recommendations for web crippling — explicitly about which model features are required and how to validate them. Publishing the modeling-best-practices side is different from just running solvers.",
        ],
        chips: ["SSRC", "Web crippling"],
        items: [
          "FE modeling recommendations for web crippling",
          "Explicitly about which model features are required and how to validate them",
          "Publishing the modeling-best-practices side is different from just running solvers",
        ],
      },
      {
        title: "Concrete through cracking, crushing, and softening",
        paragraphs: [
          "Nonlinear modeling of concrete through cracking, crushing, and post-peak softening, including mesoscale Lattice Discrete Particle Model (LDPM) analysis developed with Professor Gianluca Cusatis of Northwestern University under a National Science Foundation program on ultra-high-performance fiber-reinforced concrete structures through collapse.",
        ],
        chips: ["Concrete damage & fracture", "LDPM", "UHPC", "Solid concrete foundations"],
        items: [
          "Cracking, crushing, and post-peak softening",
          "Mesoscale LDPM analysis with Gianluca Cusatis",
          "Validated against tests through collapse",
        ],
      },
      {
        title: "Dynamics, impact, and extreme loading",
        paragraphs: [
          "Explicit dynamic analysis for impact and extreme loads — rate-dependent material behavior, contact, damage, and failure — for steel and concrete structures and infrastructure components such as bridge piers and foundations.",
        ],
        chips: ["LS-DYNA explicit", "Rate-dependent materials", "Contact", "Damage & failure"],
        items: [
          "Impact and extreme loading",
          "Rate-dependent material behavior",
          "Bridge piers and foundations",
        ],
      },
      {
        title: "Solver choice matched to the physics",
        paragraphs: [
          "Abaqus for implicit static and quasi-static collapse; LS-DYNA for cyclic, dynamic, and impact response where explicit integration and severe post-buckling need it.",
        ],
        chips: ["Abaqus", "LS-DYNA"],
        items: [
          "Abaqus for implicit static and quasi-static collapse",
          "LS-DYNA for cyclic, dynamic, and impact response where explicit integration and severe post-buckling need it",
        ],
      },
      {
        title: "Parametric fidelity at scale",
        paragraphs: [
          "AbaqusBuilder.jl writes .inp decks programmatically and RescaleScripts.jl runs them on cloud HPC. High-fidelity models are expensive, so hundreds of runs across geometry, thickness, and material is where the mesh-converged model actually earns its cost — it becomes a design equation or span table instead of one data point.",
        ],
        chips: ["AbaqusBuilder.jl", "RescaleScripts.jl"],
        items: [
          "Hundreds of runs across geometry, thickness, and material",
          "It becomes a design equation or span table instead of one data point",
        ],
      },
      {
        title: "Its own shell FE formulation",
        paragraphs: [
          "A triangular shell element implemented in Ferrite.jl with both elastic and geometric stiffness matrices — used in TriShellFiniteElement.jl.",
        ],
        chips: ["Ferrite.jl", "TriShellFiniteElement.jl"],
        items: [
          "A triangular shell element implemented in Ferrite.jl with both elastic and geometric stiffness matrices",
          "Used in TriShellFiniteElement.jl",
        ],
      },
    ],
  },
  {
    icon: DraftingCompass,
    title: "Design",
    theme: "design",
    description:
      "Automated, code-compliant structural design tools for steel and concrete members, systems, and loads.",
    intro:
      "RunToSolve's design capability centers on automated, code-compliant structural design tools — cold-formed steel (CFS), steel deck and composite slabs, storage racks, wind loads, and fire resistance of concrete.",
    sections: [
      {
        title: "Design engines, not just analysis",
        paragraphs: [
          "Julia libraries implemented with code-compliant design checks, so structural designs are generated and verified against code in the same pipeline rather than analyzed separately.",
        ],
        chips: ["Julia libraries", "Code-compliant design checks"],
      },
      {
        title: "Optimization & automation",
        paragraphs: [
          "Structural member design tables including joists, deck panels, beams, and studs are generated computationally (optimization-driven) instead of by hand, letting manufacturers get design tables and catalogues tailored to specific product lines quickly.",
        ],
        chips: ["Joists", "Deck panels", "Beams", "Studs"],
      },
      {
        title: "Component-level to structural-level design modeling",
        paragraphs: [
          "From baseplate for rack systems to roof panels, design decisions for specific problems, calibrated against physical test data rather than pure theory.",
        ],
        chips: ["Baseplate for rack systems", "Roof panels"],
      },
      {
        title: "From design to deliverable",
        paragraphs: [
          "The web app layer (with Dockers/Containers) wraps these design engines into tools that output bills of materials, analysis, and automated PDF design reports, closing the loop from calculation to a client-ready document.",
        ],
        chips: ["Docker containers", "Bills of materials", "Analysis", "PDF design reports"],
      },
      {
        title: "Data-Driven Engineering Design tools",
        paragraphs: [
          "Models trained on physical test databases to predict design capacities, live at apps.runtosolve.com. LLM-driven interfaces over Julia-based engineering solvers, letting engineers query/generate designs conversationally.",
        ],
        chips: ["Physical test databases", "LLM-driven interfaces", "Julia-based engineering solvers"],
      },
    ],
  },
  {
    icon: FlaskConical,
    title: "Research",
    theme: "research",
    description:
      "Innovative materials, structural systems, and computational methods, sponsored by government and industry and shared openly.",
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
          "We collaborate with government agencies, universities, engineering firms, manufacturers, and industry partners to advance engineering standards and best practices that improve structural design, manufacturing, and performance. Our team has managed more than $5 million in sponsored research, including National Science Foundation programs. Through joint research initiatives, product development, and technical evaluation, we help bridge the gap between academic research and industry implementation. Our work provides the technical foundation needed to support new products, refine design methodologies, and improve the reliability and efficiency of structural systems.",
        ],
      },
      {
        title: "How do we share our work?",
        paragraphs: [
          "We disseminate our research through peer-reviewed publications, open-source software (more than 100 public repositories at github.com/runtosolve), and presentations at national and international conferences. By making our computational tools and research findings openly available, we enable engineers, researchers, and students to reproduce, validate, and build upon our work. We are committed to advancing the structural engineering community by promoting transparency, collaboration, and the practical application of research through accessible technical resources.",
        ],
      },
    ],
  },
];

export const about = {
  title: "What we work on",
  points: [
    "High-fidelity nonlinear simulation for public agencies, engineering firms, and manufacturers.",
    "Research & optimization tools for manufacturers, fabricators, engineers, and developers.",
    "Code-compliant engineering solutions and automated design workflows.",
    "Custom web & software applications backed by open-source R&D.",
  ],
  capabilities: [
    "Nonlinear Finite Element Analysis (FEA)",
    "Cloud high-performance computing",
    "Sponsored research",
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
    "Structural engineer and software builder with 30 years of experience spanning concrete bridge design, sponsored research, and computational structural mechanics — from thin-walled steel to nonlinear concrete.",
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
    video: {
      id: "gODBiMSqI-I",
      url: "https://youtu.be/gODBiMSqI-I",
      cta: "Play the podcast",
      host: "Hosted by Scottsdale Construction Systems",
    },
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

export const socials: SocialLink[] = [
  { label: "Email", href: `mailto:${site.email}`, icon: Mail },
  { label: "LinkedIn", href: site.linkedin, icon: Linkedin },
];
