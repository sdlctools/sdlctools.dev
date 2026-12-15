/**
 * UI chrome — the site's brand, its bar and footer, page names, the pages'
 * own words and the accessible names of controls. `he.ts` is typed against
 * this object, so a key added here and forgotten there is a compile error.
 * The products' words are data, not chrome: `content/products/*.yaml`, in
 * English, shown as written.
 */
const en = {
  app: {
    brandText: "sdlctools",
    /** The brand's caption, the user's own words: a slogan, written alike in every language. */
    caption: "sdlctools: built by agents, for agents",
    /** The site's description — every page's `<meta name="description">` with none of its own (`views/main/DocumentHead.tsx`). */
    description:
      "sdlctools: Claude Code plugins, libraries, tools and skills for software work with coding agents. Built by agents, for agents.",
    /** The words of the site's share image (`src/assets/share/default.png`), for a link preview. */
    shareImageAlt: "The sdlctools mark, a mint tile with a prompt, beside the word sdlctools in monospace on a near-black field.",
  },
  nav: {
    ariaLabel: "Main navigation",
    home: "sdlctools, home",
    products: "Products",
    blog: "Blog",
    about: "About",
    github: "sdlctools on GitHub",
    toggleColorMode: "Toggle light and dark mode",
    switchLanguage: "Switch language",
    /**
     * The language switch's question while a screen holds unsaved work: the
     * language is in the address, so switching makes the router anew and the
     * screen remounts.
     */
    switchLanguageConfirm: {
      title: "Switch language?",
      message: "Switching language reloads the screen — unsaved changes will be lost.",
      confirm: "Switch",
      cancel: "Stay",
    },
    settingsAppearance: "Appearance",
  },
  shell: {
    skipToMain: "Skip to main content",
    openNav: "Open the menu",
    settings: "Settings",
  },
  /** Each language's name in this catalog's language — the language switch's list. */
  language: {
    en: "English",
    he: "Hebrew",
  },
  /** Every page's name — its route's `handle.title`: the page title, the `main` landmark's name and its `h1`. */
  pages: {
    home: "Home",
    products: "Products",
    product: "Product",
    about: "About",
    blog: "Blog",
    settings: "Settings",
    privacy: "Privacy Policy",
    cookies: "Cookies Notice",
    notFound: "Page not found",
    designSystem: "Design system",
    themeEditor: "Theme editor",
    mdxArticles: "Articles (MDX editor)",
    mdxEditor: "MDX editor",
  },
  notFound: {
    message: "There is no page at this address.",
    home: "Go to the home page",
  },
  /** The home page (`views/home/HomeMain.tsx`). */
  home: {
    eyebrow: "sdlctools",
    title: "Built by agents, for agents.",
    lede: "I build Claude Code plugins, libraries, tools and skills, and Claude Code sessions plan, build and review them with me.",
    primary: "See the products",
    secondary: "Read the story",
    session: {
      caption: "A real run, replayed by conversationjs: jira-sdlc's assigner plans issue CVJ-106.",
      more: "All three runs of CVJ-106",
    },
    products: {
      eyebrow: "Products",
      title: "One family of tools",
      intro: "Each one released, each with a page of its own that links to its site, docs and source.",
      all: "All products",
    },
    maker: {
      title: "One developer, many agents.",
      text: "I decide what to build and I merge. Claude Code sessions plan, implement and review the work, with the tools on this site.",
      link: "The story",
    },
    articles: {
      eyebrow: "Blog",
      title: "Latest articles",
      all: "All articles",
    },
  },
  /** The products page and the product cards (`views/products/`, `views/site/parts.tsx`). */
  products: {
    eyebrow: "Products",
    title: "Everything sdlctools makes",
    intro: "Claude Code plugins, libraries, tools and skills for software work with coding agents. Each has a page here, and links out to its own site, docs and repository.",
    description: "Every sdlctools product: Claude Code plugins, libraries, tools and skills for software work with coding agents, and the Lab.",
    familyEyebrow_one: "{{count}} product",
    familyEyebrow_two: "{{count}} products",
    familyEyebrow_other: "{{count}} products",
    families: {
      platform: "Platform",
      plugins: "Plugins",
      libraries: "Libraries",
      tools: "Tools",
      skills: "Skills",
    },
    familyText: {
      platform: "The control plane for every project the plugins run.",
      plugins: "Claude Code plugins that run the work.",
      libraries: "Packages to build on, and what they make of an agent's sessions.",
      tools: "Command-line tools for the files agents read.",
      skills: "The plugins' catalogue, each skill with its recorded session.",
    },
  },
  /** The Lab: early or unreleased work, a card each, no page. */
  lab: {
    eyebrow: "Lab",
    title: "In the Lab",
    intro: "Early or unreleased work, shown as it is. No pages yet.",
    badge: "Lab",
    stages: {
      "proof-of-concept": "Proof of concept",
      "in-development": "In development",
      private: "Private for now",
    },
  },
  /** A product's page (`views/products/ProductMain.tsx`). */
  product: {
    back: "All products",
    released: "Released",
    notFound: "There is no product at this address.",
    sessions: {
      eyebrow: "Recorded",
      title: "Watch it work",
      intro: "Real runs, recorded and replayed by conversationjs. Masked, and otherwise as they happened.",
      tabs: "Recorded sessions of {{name}}",
    },
    what: {
      eyebrow: "Overview",
      title: "What it is",
      why: "Why",
    },
    how: {
      eyebrow: "How",
      title: "How it works",
    },
    code: {
      eyebrow: "Code",
      title: "In use",
      label: "Example: {{language}}",
    },
    install: {
      title: "Install",
      plugins: "In Claude Code: add the marketplace, then install the plugin.",
      npm: "With npm:",
      pypi: "With pipx, in an environment of its own:",
      readme: "As its README has it:",
    },
    release: {
      eyebrow: "Release",
      title: "Release and links",
      read: {
        plugins: "As the plugin's manifests say at the marketplace's release tag, read when this site was built.",
        npm: "As npm's registry says, read when this site was built.",
        pypi: "As PyPI says, read when this site was built.",
        github: "As its latest GitHub release says, read when this site was built.",
      },
      none: "No versioned release: use it from its repository or its site.",
      version: "Version",
      listed: "(the marketplace lists {{version}})",
      in: "Released in",
      github: "On GitHub",
      published: "Published",
      license: "License",
      python: "Python",
      skills_one: "{{count}} skill",
      skills_two: "{{count}} skills",
      skills_other: "{{count}} skills",
      packages_one: "{{count}} package",
      packages_two: "{{count}} packages",
      packages_other: "{{count}} packages",
    },
    linksTitle: "Links",
    links: {
      site: "Website",
      docs: "Docs",
      marketplace: "In the marketplace",
      repo: "Repository",
      npm: "npm",
      pypi: "PyPI",
    },
    guide: "Guide",
  },
  /** A recorded session's player (`views/site/SessionPlayer.tsx`). */
  session: {
    label: "Recorded session: {{title}}",
    play: "Play",
    pause: "Pause",
    restart: "Play again",
  },
  /** The site's shared words (`views/site/parts.tsx`). */
  site: {
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Couldn't copy: select the text and copy it",
  },
  /** About (`views/about/AboutMain.tsx`): the story, in the maker's words. */
  about: {
    description: "sdlctools is a dev house of one: Valentin Kantor, and the Claude Code sessions that plan, build and review its products.",
    eyebrow: "About",
    title: "A dev house of one.",
    lede: "I'm Valentin Kantor. sdlctools is where I build tools for software work with coding agents, and where agents build them with me.",
    story: {
      eyebrow: "The story",
      title: "Built by agents, for agents",
      p1: "I'm a software developer, and sdlctools is my dev house: one person, and the tools I build for software work with coding agents. The tools carry the brand's name; the voice here is mine.",
      p2: "Each product came out of that work. jira-sdlc plans work into issues and worktrees and runs an agent on each. stack gives every worktree its own running copy of the app. conversationjs shows what an agent actually did. dream-cli turns past sessions into memory. cedit keeps adapted Markdown in step with its upstream.",
      p3: "Built by agents: the products are made the way they are meant to be used. I describe a change; Claude Code sessions plan it, implement it in a worktree of its own and review it; I decide what is ambiguous, and I merge. The three runs below are one such change, recorded.",
      p4: "For agents: everything here is for work done with a coding agent, and made for others to use. Each product has a page on this site, and its own docs and source.",
    },
    how: {
      eyebrow: "The process",
      title: "How the products are made",
      intro: "With jira-sdlc, the plugin on this site that does it.",
      steps: {
        describe: { title: "I describe the work", text: "A request, in a sentence or a page: what to change, and why." },
        plan: { title: "An agent plans it", text: "The assigner turns it into a Jira issue, or a story of features, with a branch and a worktree for each piece." },
        build: { title: "Agents build it", text: "An executor implements each issue in its worktree, on its own instance of the app, and opens the pull request." },
        review: { title: "An agent reviews it, I merge it", text: "The reviewer approves or asks for changes and records its verdict. The merge stays a person's decision." },
      },
    },
    runs: {
      eyebrow: "Recorded",
      title: "One issue, three sessions",
      intro: "CVJ-106 changed how conversationjs's ./stack turns its sessions mode on. jira-sdlc's assigner planned it, the executor implemented it and opened the pull request, and the reviewer approved it: three Claude Code sessions, recorded and replayed by conversationjs.",
      tabs: "The three sessions of CVJ-106",
    },
    elsewhere: {
      eyebrow: "Elsewhere",
      title: "Where to find it",
      products: "Every product",
      blog: "The blog",
    },
  },
  /** The site's footer (`views/main/SiteFooter.tsx`). */
  footer: {
    madeBy: "Made with Claude Code.",
    products: "Products",
    site: "Site",
    elsewhere: "Elsewhere",
    marketplace: "The plugins' marketplace",
  },
  blog: {
    title: "Blog",
    breadcrumbs: "Where this is in the Blog",
    folders: "Folders",
    articlesHeading: "Articles",
    articles_one: "{{count}} article",
    /** Hebrew's dual; English never picks it, but the catalogs keep the same keys. */
    articles_two: "{{count}} articles",
    articles_other: "{{count}} articles",
    openFolder: "Open {{name}}",
    noArticles: "No articles here yet",
    loading: "Loading the article…",
    missingTitle: "Not found",
    missingArticle: "There is no article at this address.",
    missingFolder: "There is no Blog folder at this address.",
    draft: "Draft",
    sections: "Sections",
    /** The article page's Edit, only under `yarn mdx-editor`. */
    editInEditor: "Edit in the MDX editor",
    onThisPage: "On this page",
    closeSections: "Close sections",
    expandSection: "Expand {{name}}",
    collapseSection: "Collapse {{name}}",
    published: "Published {{date}}",
    updated: "Updated {{date}}",
    view: { label: "View", list: "List", cards: "Cards" },
    lobby: {
      caption: "Every folder and article",
      hint: "Sort by a column from its header; open or close a folder with its arrow or its row.",
      columns: { title: "Title", tags: "Tags", languages: "Languages", date: "Published", updated: "Updated" },
      search: "Search the articles",
      clear: "Clear the search",
      noMatch: "No article matches the search",
      expandAll: "Expand all",
      collapseAll: "Collapse all",
      expand: "Expand {{name}}",
      collapse: "Collapse {{name}}",
      rowsPerPage: "Rows per page",
    },
    /** The words an article's document is drawn with (`mdxComponents.tsx`). */
    mdx: {
      code: "Code",
      table: "Table",
      taskDone: "Done:",
      taskOpen: "To do:",
      diagram: "Diagram",
      diagramSource: "Show the diagram's source",
      diagramError: "This diagram can't be drawn",
    },
  },
  settings: {
    appearance: {
      intro: "Choose how the site looks. A theme restyles every page at once and is remembered on this device.",
      theme: "Theme",
      /** Each registered theme's name — its `labelKey` (`design-system/themes/`). */
      themes: {
        default: "Default",
        "high-contrast": "High contrast",
        console: "Console",
        sdlctools: "sdlctools",
      },
      modeNote: "Every theme has a light and a dark version; the switch in the header moves between them.",
      colorMode: "Color mode",
      light: "Light",
      dark: "Dark",
      system: "System",
      language: "Language",
    },
  },
};

export default en;
