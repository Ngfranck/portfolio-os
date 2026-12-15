import type { CaseStudyProject, CaseStudyVisualSystem, CaseStudySectionConfig } from "./case-study.types";

const demoNotice =
  "DEMONSTRATION ONLY · Editorial copy, project details and sample figures are illustrative, not client work or measured results.";

const decisionVisuals = [
  "/images/projects/concepts/saas-design.svg",
  "/images/projects/concepts/dashboard-design.svg",
  "/images/projects/concepts/mobile-design.svg",
  "/images/projects/concepts/graphic-charter.svg",
  "/images/projects/concepts/rebranding.svg",
];

const galleryImages = [
  {
    url: "/images/projects/01.jpg",
    alt: "Illustrative social interface layout",
    title: "A social interface study",
  },
  {
    url: "/images/projects/Dashboard.jpg",
    alt: "Illustrative operations dashboard screen",
    title: "An operations dashboard study",
  },
  {
    url: "/images/projects/mobile.jpg",
    alt: "Illustrative mobile product screens",
    title: "A mobile flow study",
  },
  {
    url: "/images/projects/stream.jpg",
    alt: "Illustrative media platform screen",
    title: "A media platform study",
  },
];

const decisions = [
  {
    label: "Information hierarchy",
    heading: "Make the next step easy to find.",
    subheading: "A clear starting point for a complex workspace.",
    body: "This demonstration pairs a calm overview with a small number of high-priority actions. The sample layout shows how hierarchy can reduce scanning without claiming a tested usability outcome.",
    proof: "Illustrative interface asset · not a delivered client screen.",
    images: [{ url: decisionVisuals[0], alt: "Illustrative SaaS workspace concept" }],
  },
  {
    label: "Data presentation",
    heading: "Give metrics room to breathe.",
    subheading: "A dashboard can be detailed without feeling dense.",
    body: "The concept separates summary information from supporting detail, using alignment and whitespace to make the example easier to scan.",
    proof: "Illustrative interface asset · no live or client data shown.",
    images: [{ url: decisionVisuals[1], alt: "Illustrative dashboard concept" }],
  },
  {
    label: "Responsive behavior",
    heading: "Keep the same intent on a smaller screen.",
    subheading: "Prioritize the task before shrinking the layout.",
    body: "The mobile example rearranges the content around one primary action at a time. It is a design-study composition, not a validated product flow.",
    proof: "Illustrative mobile interface asset.",
    images: [{ url: decisionVisuals[2], alt: "Illustrative mobile product concept" }],
  },
  {
    label: "Visual language",
    heading: "Build consistency from a few repeatable rules.",
    subheading: "Typography, color and shape work as one system.",
    body: "A small set of type and color roles gives this sample system room to grow across pages and touchpoints.",
    proof: "Illustrative brand-system asset.",
    images: [{ url: decisionVisuals[3], alt: "Illustrative visual identity concept" }],
  },
  {
    label: "System flexibility",
    heading: "Leave space for the identity to evolve.",
    subheading: "The system should support new content, not constrain it.",
    body: "This final example explores how a consistent foundation can accommodate different content shapes while keeping the same underlying visual logic.",
    proof: "Illustrative rebrand asset · no commercial launch is represented.",
    images: [{ url: decisionVisuals[4], alt: "Illustrative rebrand concept" }],
  },
];

const fontSpecimens: CaseStudyVisualSystem["fonts"] = [
  { name: "SF Pro Display", use: "Display", sample: "An idea, made clear.", style: "display" },
  { name: "SF Pro Display", use: "Section heading", sample: "Thoughtful by design.", style: "heading" },
  { name: "SF Pro Display", use: "Body copy", sample: "A considered line of explanatory text.", style: "body" },
  { name: "SF Pro Display", use: "Caption", sample: "DETAIL · SUPPORTING INFORMATION", style: "caption" },
];

const defaultSectionConfig: CaseStudySectionConfig[] = [
  { key: "HERO", visible: true, sortOrder: 0 },
  { key: "MAIN_VISUAL", visible: true, sortOrder: 1 },
  { key: "GALLERY", visible: true, sortOrder: 2 },
  { key: "STORY", visible: true, sortOrder: 3 },
  { key: "APPROACH", visible: true, sortOrder: 4 },
  { key: "DECISIONS", visible: true, sortOrder: 5 },
  { key: "VISUAL_SYSTEM", visible: true, sortOrder: 6 },
  { key: "STRUCTURE", visible: true, sortOrder: 7 },
  { key: "BUILD", visible: true, sortOrder: 8 },
  { key: "FIGURES", visible: true, sortOrder: 9 },
  { key: "RESULTS", visible: true, sortOrder: 10 },
  { key: "NEXT_PROJECT", visible: false, sortOrder: 11 },
  { key: "CTA", visible: true, sortOrder: 12 },
];

const commonContent = {
  demoNotice,
  year: "2026",
  description:
    "A locally stored demonstration case study showing how a digital product story can connect research questions, interface decisions and a visual system.",
  shortDescription:
    "An illustrative product-design study. The editorial details and visuals on this page are demonstration content, not a client case study.",
  roles: ["UX/UI Design", "Product Design", "Visual Direction"],
  services: ["UX/UI Design", "Product Design", "Web Design"],
  facts: [
    { label: "Project type", value: "Independent concept · Demo" },
    { label: "Discipline", value: "Product design" },
    { label: "Content source", value: "Local TypeScript fixture" },
  ],
  storyMetadata: [
    { label: "Year", value: "2026 · demo" },
    { label: "Role", value: "UX/UI and product design · illustrative" },
  ],
  overview: {
    context:
      "Demonstration scenario: a fictional digital product team wants a clearer shared workspace for everyday planning. No real client, organization or research participant is represented.",
    story:
      "This sample follows an idea from a broad workspace problem to a set of page and interface studies. It is included to demonstrate the Case Study structure and does not describe commissioned project work.",
    challenge:
      "The illustrative challenge is to make recurring information easy to scan while keeping deeper detail available without crowding the first view.",
    objective:
      "Show a coherent concept through a clear overview, repeatable visual rules and responsive page examples. No measured product or business outcome is claimed.",
  },
  approach: [
    {
      number: "01",
      title: "Frame the scenario",
      description:
        "State the fictional product context and the information people might need to see first.",
    },
    {
      number: "02",
      title: "Organize the experience",
      description:
        "Group example content into a page structure and establish a useful reading order.",
    },
    {
      number: "03",
      title: "Test the visual rhythm",
      description:
        "Use interface and identity studies to demonstrate hierarchy across screen sizes.",
    },
  ],
  decisions,
  visualSystem: {
    heading: "A warm, restrained visual foundation.",
    body:
      "This sample presents Gonar.ui's existing portfolio tokens so the page remains visibly part of the Gonar.ui system. These values describe the demonstration shell, not a client brand guide.",
    colors: [
      { name: "Paper", hex: "#f3efe5" },
      { name: "Ink", hex: "#17140f" },
      { name: "Stone", hex: "#5d574b" },
      { name: "Line", hex: "#d8d0bf" },
      { name: "Gonar red", hex: "#e30613" },
    ],
    fonts: fontSpecimens,
  },
  structure: {
    heading: "A sample path through the product.",
    body:
      "The following sitemap is an illustrative content model for this demo, not a shipped product architecture.",
    steps: [
      { title: "Overview", text: "A summary of current activity and primary actions." },
      { title: "Projects", text: "A browsable list of workspaces and ongoing items." },
      { title: "Project detail", text: "The context, progress and next actions for one item." },
      { title: "People", text: "A focused view of roles and team participation." },
      { title: "Reports", text: "A place for supporting information and trends." },
      { title: "Settings", text: "Account preferences and workspace configuration." },
    ],
  },
  build: {
    heading: "A front-end demonstration, built in sections.",
    body:
      "These notes describe the sample implementation shown here. They are not a claim about a separately delivered or deployed client product.",
    notes: [
      { title: "Local content contract", text: "The page reads a typed local fixture, keeping presentation separate from future persistence." },
      { title: "Reusable sections", text: "Each editorial section receives its content through props and renders from the same presentation types." },
      { title: "Design tokens", text: "Colors, type and spacing follow the existing Gonar.ui token system." },
      { title: "Responsive layout", text: "Compositions stack on narrow screens and return to editorial columns at larger breakpoints." },
      { title: "Motion preferences", text: "Scroll reveals respect the reduced-motion preference and avoid blocking content." },
      { title: "Semantic structure", text: "Headings, ordered lists, figures and links preserve a readable document outline." },
    ],
  },
  figures: {
    heading: "A sample, measured by its contents.",
    items: [
      { value: "04", unit: "views", label: "Illustrative gallery images in this local fixture." },
      { value: "05", unit: "decisions", label: "Demonstration design-decision chapters." },
      { value: "06", unit: "pages", label: "Example entries in the sample page structure." },
      { value: "06", unit: "notes", label: "Illustrative technical notes in the Build section." },
    ],
  },
  results: [],
  cta: {
    eyebrow: "Have a project in mind?",
    title: "Got a project like this?",
    titleAccent: "Let's make it next.",
    description:
      "Have an identity or digital experience to shape? Start a conversation with Gonar.ui and share what you are working on.",
    primaryLabel: "Start a project",
    primaryHref: "/#contact",
    secondaryLabel: "Explore more projects",
    secondaryHref: "/#projects",
  },
  sectionConfig: defaultSectionConfig,
};

const projectSamples = [
  {
    slug: "analytics-dashboard-concept-study",
    title: "Analytics Dashboard",
    category: "Product Design",
    cover: "/images/projects/concepts/dashboard-design.svg",
  },
  {
    slug: "brand-repositioning-concept-study",
    title: "Brand Repositioning",
    category: "Brand Design",
    cover: "/images/projects/concepts/rebranding.svg",
  },
  {
    slug: "graphic-identity-system-concept-study",
    title: "Graphic Identity System",
    category: "Brand Design",
    cover: "/images/projects/concepts/graphic-charter.svg",
  },
  {
    slug: "mobile-finance-app-concept-study",
    title: "Mobile Finance App",
    category: "UX/UI Design",
    cover: "/images/projects/concepts/mobile-design.svg",
  },
  {
    slug: "saas-operations-platform-concept-study",
    title: "SaaS Operations Platform",
    category: "Product Design",
    cover: "/images/projects/concepts/saas-design.svg",
  },
  {
    slug: "sendo-walet",
    title: "Sendo Wallet",
    category: "UX/UI Design",
    cover: "/images/projects/concepts/mobile-design.svg",
  },
] as const;

export const caseStudyDemoProjects: CaseStudyProject[] = projectSamples.map((sample) => ({
  ...commonContent,
  ...sample,
  cover: { url: sample.cover, alt: `${sample.title} · illustrative concept visual` },
  gallery: galleryImages,
}));

export const caseStudyDemoFooterSettings = {
  contactEmail: "hello@franck.ui",
  linkedinUrl: process.env.NEXT_PUBLIC_LINKEDIN_URL?.trim() || null,
  behanceUrl: process.env.NEXT_PUBLIC_BEHANCE_URL?.trim() || null,
  githubUrl: process.env.NEXT_PUBLIC_GITHUB_URL?.trim() || null,
};
