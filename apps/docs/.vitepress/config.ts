import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'RAGChat',
  description: 'Turn your docs into a 24/7 AI support agent — documentation',

  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }],
  ],

  themeConfig: {
    logo: { src: '/logo.svg', alt: 'RAGChat' },
    siteTitle: 'RAGChat',

    nav: [
      { text: 'Guide', link: '/getting-started', activeMatch: '/getting-started|/embedding|/knowledge-base|/organizations|/inbox' },
      { text: 'API Reference', link: '/api-reference' },
      { text: 'Architecture', link: '/architecture' },
      { text: 'App', link: 'http://localhost:3000', target: '_blank' },
    ],

    sidebar: [
      {
        text: 'Introduction',
        items: [
          { text: 'Getting Started', link: '/getting-started' },
        ],
      },
      {
        text: 'Guide',
        items: [
          { text: 'Embedding the Widget', link: '/embedding' },
          { text: 'Knowledge Base', link: '/knowledge-base' },
          { text: 'Organizations & Teams', link: '/organizations' },
          { text: 'Live Agent Inbox', link: '/inbox' },
        ],
      },
      {
        text: 'Reference',
        items: [
          { text: 'API Reference', link: '/api-reference' },
          { text: 'Architecture', link: '/architecture' },
        ],
      },
    ],

    search: {
      provider: 'local',
    },

    editLink: {
      pattern: 'https://github.com/your-org/ragchat/edit/main/apps/docs/:path',
      text: 'Edit this page on GitHub',
    },

    footer: {
      message: 'Built with VitePress',
      copyright: '© 2025 RAGChat',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/your-org/ragchat' },
    ],

    outline: {
      level: [2, 3],
      label: 'On this page',
    },
  },
})
