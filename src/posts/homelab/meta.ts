import type { PostMeta } from '../types'

export default {
  slug: 'homelab',
  date: '2026-12-26',
  colors: { deep: '#190c40', main: '#6d28d9', side: '#b8209c', glow: '#ff8a3d' },
  repo: 'https://github.com/mi3lix9/meteor-homelab',
  text: {
    en: {
      title: 'One server. One system.',
      line: 'My homelab, in 3D',
      summary: 'How my homelab went from a stack of virtual machines to a single NixOS server.',
    },
    ar: {
      title: 'خادم واحد. نظام واحد.',
      line: 'خادمي المنزلي بأبعاد ثلاثية',
      summary: 'كيف تحوّل خادمي المنزلي من أجهزة افتراضية متراكمة إلى نظام NixOS واحد.',
    },
    ja: {
      title: 'サーバーは1台。システムも1つ。',
      line: '自宅サーバーを3Dで',
      summary: '仮想マシンだらけの自宅サーバーを、NixOSひとつにまとめた記録です。',
    },
  },
  search: {
    en: {
      title: 'From Proxmox to NixOS: my homelab migration',
      description:
        'How I moved a home server from Proxmox, Ubuntu and TrueNAS virtual machines to one NixOS system with ZFS, stage by stage, in interactive 3D.',
    },
    ar: {
      title: 'من Proxmox إلى NixOS: رحلة خادمي المنزلي',
      description:
        'كيف نقلتُ خادمي المنزلي من أجهزة افتراضية على Proxmox وUbuntu وTrueNAS إلى نظام NixOS واحد مع ZFS، مرحلةً بمرحلة في مجسّم ثلاثي الأبعاد تفاعلي.',
    },
    ja: {
      title: 'ProxmoxからNixOSへ：自宅サーバー移行の記録',
      description:
        'Proxmox上のUbuntuやTrueNASの仮想マシンで動かしていた自宅サーバーを、ZFSを使うNixOSひとつに移行した記録です。各ステージをインタラクティブな3Dで紹介します。',
    },
  },
} satisfies PostMeta
