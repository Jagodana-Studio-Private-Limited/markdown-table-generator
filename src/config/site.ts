export const siteConfig = {
  name: "Markdown Table Generator",
  title: "Markdown Table Generator - Free Online Visual Table Builder",
  description:
    "Create beautiful markdown tables visually. Interactive grid editor with column alignment, live preview, and one-click copy. No signup required.",
  url: "https://markdown-table-generator.tools.jagodana.com",
  ogImage: "/opengraph-image",

  headerIcon: "Table",
  brandAccentColor: "#6366f1",

  keywords: [
    "markdown table generator",
    "markdown table builder",
    "table to markdown",
    "markdown table editor",
    "visual markdown table",
    "readme table generator",
  ],
  applicationCategory: "DeveloperApplication",

  themeColor: "#3b82f6",

  creator: "Jagodana",
  creatorUrl: "https://jagodana.com",
  twitterHandle: "@jagodana",

  socialProfiles: [
    "https://twitter.com/jagodana",
  ],

  links: {
    github:
      "https://github.com/Jagodana-Studio-Private-Limited/markdown-table-generator",
    website: "https://jagodana.com",
  },

  footer: {
    about:
      "Markdown Table Generator is a free tool by Jagodana that lets you visually create markdown tables with ease. No signup, no server — everything runs in your browser.",
    featuresTitle: "Features",
    features: [
      "Visual Grid Editor",
      "Column Alignment Controls",
      "Live Markdown Preview",
      "Import & Export",
    ],
  },

  hero: {
    badge: "Free & Open Source",
    titleLine1: "Create Markdown Tables",
    titleGradient: "Visually",
    subtitle:
      "Build beautiful markdown tables with an interactive grid editor. Add rows, columns, set alignment — copy the output in one click.",
  },

  featureCards: [
    {
      icon: "📝",
      title: "Visual Editor",
      description:
        "Edit cells inline with a spreadsheet-like grid. Add or remove rows and columns on the fly.",
    },
    {
      icon: "⚡",
      title: "Live Preview",
      description:
        "See the generated markdown update in real time as you type. No extra steps needed.",
    },
    {
      icon: "📋",
      title: "One-Click Copy",
      description:
        "Copy the markdown output to your clipboard instantly and paste it into any README or doc.",
    },
  ],

  relatedTools: [
    {
      name: "JSON Path Finder",
      url: "https://json-path-finder.tools.jagodana.com",
      icon: "🔍",
      description: "Navigate and extract paths from complex JSON objects.",
    },
    {
      name: "Diff Forge",
      url: "https://diff-forge.tools.jagodana.com",
      icon: "📄",
      description: "Compare text side-by-side with highlighted differences.",
    },
    {
      name: "Text Case Converter",
      url: "https://text-case-converter.tools.jagodana.com",
      icon: "🔤",
      description: "Convert text between camelCase, snake_case, kebab-case and more.",
    },
    {
      name: "Base64 Image Tool",
      url: "https://base64-image-tool.tools.jagodana.com",
      icon: "🖼️",
      description: "Encode and decode images as Base64 strings.",
    },
    {
      name: "Regex Playground",
      url: "https://regex-playground.tools.jagodana.com",
      icon: "🧪",
      description: "Build, test & debug regular expressions in real-time.",
    },
    {
      name: "Hash Generator",
      url: "https://hash-generator.tools.jagodana.com",
      icon: "🔐",
      description: "Generate MD5, SHA-1, SHA-256 and other hashes instantly.",
    },
  ],

  howToSteps: [
    {
      name: "Edit the grid",
      text: "Click any cell to type your content. Use the toolbar to add or remove rows and columns.",
      url: "",
    },
    {
      name: "Set alignment",
      text: "Click the alignment button on each column header to cycle between left, center, and right alignment.",
      url: "",
    },
    {
      name: "Copy the markdown",
      text: "Click the Copy button to copy the generated markdown table to your clipboard, then paste it into your README or documentation.",
      url: "",
    },
  ],
  howToTotalTime: "PT1M",

  faq: [
    {
      question: "What is a markdown table?",
      answer:
        "A markdown table is a way to display structured data in plain text using pipes (|) and dashes (-). It renders as a formatted table in GitHub READMEs, documentation sites, and any markdown-compatible viewer.",
    },
    {
      question: "Can I import an existing markdown table?",
      answer:
        "Yes! Click the Import button, paste your existing markdown table, and the editor will populate the grid so you can continue editing visually.",
    },
    {
      question: "Does this tool store my data?",
      answer:
        "No. Everything runs 100% in your browser. No data is sent to any server. Your table content never leaves your machine.",
    },
    {
      question: "Can I export my table as CSV?",
      answer:
        "Yes. Use the Export CSV button to download your table data as a comma-separated values file that you can open in Excel, Google Sheets, or any spreadsheet app.",
    },
  ],

  pages: {
    "/": {
      title: "Markdown Table Generator - Free Online Visual Table Builder",
      description:
        "Create beautiful markdown tables visually. Interactive grid editor with column alignment, live preview, and one-click copy. No signup required.",
      changeFrequency: "weekly" as const,
      priority: 1,
    },
  },
} as const;

export type SiteConfig = typeof siteConfig;
