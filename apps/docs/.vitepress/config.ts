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
      { text: 'Guide', link: '/getting-started', activeMatch: '/getting-started|/embedding|/knowledge-base|/organizations|/inbox|/playground' },
      { text: 'API Reference', link: '/api-reference/' },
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
          { text: 'Playground', link: '/playground' },
          { text: 'Organizations & Teams', link: '/organizations' },
          { text: 'Live Agent Inbox', link: '/inbox' },
        ],
      },
      {
        text: 'API Reference',
        items: [
          { text: 'Overview', link: '/api-reference/' },
          { text: 'Authentication', link: '/api-reference/authentication' },
          { text: 'Chatbots', link: '/api-reference/chatbots' },
          { text: 'Documents', link: '/api-reference/documents' },
          { text: 'Conversations', link: '/api-reference/conversations' },
          { text: 'Chat (Public)', link: '/api-reference/chat' },
          { text: 'Analytics', link: '/api-reference/analytics' },
          { text: 'Organizations', link: '/api-reference/organizations' },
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
