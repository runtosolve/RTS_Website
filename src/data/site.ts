import type { LucideIcon } from "lucide-react";
import {
  Code2,
  Cpu,
  Database,
  DraftingCompass,
  FlaskConical,
  Mail,
  Linkedin,
} from "lucide-react";
import turtleLogo from "@/assets/engineerwithdata-turtle.png";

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

export type OfferingTheme = "software" | "simulation" | "design" | "research" | "data";

export type OfferingSection = {
  link?: { label: string; href: string; logo: string };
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
        label: "Design automation",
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
      {
        label: "Data",
        description: "Open structural test databases",
        href: "#what-we-offer",
        icon: Database,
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
    tagline: "Engineering",
    description:
      "Web applications, console apps, custom proprietary solutions, and validated packages built to serve large-scale concurrent users.",
    introItems: [
      "Web apps, console apps, and APIs",
      "Custom proprietary solutions",
      "3D frame analysis: InstantFrame.jl",
      "Purlin line design: PurlinLine.jl",
      "Storage rack sections: RackSections.jl",
      "Built for large-scale concurrent users",
      "Technical support",
    ],
    sections: [],
  },
  {
    icon: Cpu,
    title: "Simulation",
    theme: "simulation",
    tagline: "High fidelity",
    description:
      "Open-source nonlinear solvers for steel, concrete, and timber that capture buckling, crushing, and fracture through collapse.",
    introItems: [
      "Our own solvers, public on GitHub",
      "Concrete fracture, impact, anchors: LDPM.jl",
      "Timber and CLT: ConstitutiveModels.jl",
      "Structural systems: RunMyFEA.jl",
      "Contact and friction: SurfaceContact.jl",
      "Screws and welds: DingConnector.jl",
      "Interactive 3D results: ShowMeFEA.jl",
    ],
    sections: [],
  },
  {
    icon: DraftingCompass,
    title: "Automation",
    theme: "design",
    tagline: "Analysis and design",
    description:
      "Automated, code-compliant tools that take structural members, components, and full systems from concept to verified design.",
    introItems: [
      "Cold-formed steel design: AISIS100.jl",
      "Steel deck: SteelDeck.jl",
      "Composite slabs: SDIComposite.jl",
      "Stud and track strengths: SFIASections.jl",
      "Storage racks: RMI.jl",
      "Model generation: AbaqusBuilder.jl",
      "Automated PDF design reports",
    ],
    sections: [],
  },
  {
    icon: FlaskConical,
    title: "Research",
    theme: "research",
    tagline: "Structural systems",
    description:
      "New analysis methods for steel, concrete, timber, and hybrid structures, shared via papers, open-source tools, and industry collaboration.",
    introItems: [
      "Concrete at the aggregate scale: LDPM.jl",
      "Wood crushing: ConstitutiveModels.jl",
      "Thin-walled beam theory: PlautBeamElement.jl",
      "Shell elements: QuadShellFiniteElement.jl",
      "Connection hysteresis: Pinching4Model.jl",
      "Manufacturer and industry partnerships",
      "Peer-reviewed papers and conference talks",
    ],
    sections: [],
  },
  {
    icon: Database,
    title: "Data",
    theme: "data",
    tagline: "Curated",
    description:
      "Structural test data from proprietary databases and open access organizations like EngineerWithData.org for data-driven design.",
    intro:
      "RunToSolve builds and curates structural databases, both proprietary and open access. Client data stays confidential unless the client chooses to share it.",
    sections: [
      {
        title: "Proprietary databases",
        items: [
          "Confidential test and product data",
          "Private to your organization",
          "Connected to custom design software",
        ],
      },
      {
        title: "Open access databases (CC BY 4.0)",
        link: { label: "EngineerWithData.org", href: "https://engineerwithdata.org", logo: turtleLogo },
        items: [
          "600+ cold-formed steel column tests",
          "Coupon, fastener, and connector tests",
          "Purlin tests and member imperfections",
        ],
      },
      {
        title: "Tools for both",
        items: [
          "Test data from papers: DataExtractor.jl",
          "Quality checks: DataValidator.jl",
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

export const socials: SocialLink[] = [
  { label: "Email", href: `mailto:${site.email}`, icon: Mail },
  { label: "LinkedIn", href: site.linkedin, icon: Linkedin },
];
