import type { PostMeta } from '../types'

export default {
  slug: 'homelab',
  date: '2026-12-26',
  band: { background: '#1a1b26', ink: '#dfe3f5', accent: '#9ece6a' },
  repo: 'https://github.com/mi3lix9/meteor-homelab',
  text: {
    en: {
      title: 'One server. One system.',
      summary: 'How my homelab went from a stack of virtual machines to a single NixOS server.',
    },
    ar: {
      title: 'خادم واحد. نظام واحد.',
      summary: 'كيف تحوّل خادمي المنزلي من أجهزة افتراضية متراكمة إلى نظام NixOS واحد.',
    },
    ja: {
      title: 'サーバーは1台。システムも1つ。',
      summary: '仮想マシンだらけの自宅サーバーを、NixOSひとつにまとめた記録です。',
    },
  },
} satisfies PostMeta
