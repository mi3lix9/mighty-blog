/** Colours from Omarchy's themes, a few lightened to stay readable as text. Each system keeps its own colour in the text, the charts and the 3D model. */
export type SystemId = 'px' | 'ub' | 'tn' | 'nx' | 'ha'
export type Palette = Record<'bg' | 'fg' | 'red' | SystemId, string>

const theme = (colours: string): Palette => {
  const [bg, fg, px, ub, tn, nx, ha, red] = colours.split(' ').map((c) => `#${c}`)
  return { bg, fg, px, ub, tn, nx, ha, red } as Palette
}

export const THEMES = {
  'Tokyo Night': theme('1a1b26 a9b1d6 ff9e64 f7768e 449dab 7aa2f7 9ece6a f7768e'),
  Catppuccin: theme('1e1e2e cdd6f4 f9e2af f38ba8 94e2d5 89b4fa a6e3a1 f38ba8'),
  Gruvbox: theme('282828 d4be98 d8a657 ea6962 d3869b 7daea3 a9b665 ea6962'),
  Everforest: theme('2d353b d3c6aa dbbc7f e67e80 d699b6 7fbbb3 a7c080 e67e80'),
  Kanagawa: theme('1f1f28 dcd7ba e6c384 d06a6c 957fb8 7e9cd8 98bb6c ed5252'),
  Nord: theme('2e3440 d8dee9 ebcb8b d08c92 b793b0 81a1c1 a3be8c d08c92'),
  'Osaka Jade': theme('111c18 c1c497 e5c736 d2689c acd4cf 2dd5b7 63b07a ff5345'),
}

export type ThemeName = keyof typeof THEMES
export const THEME_NAMES = Object.keys(THEMES) as ThemeName[]
export const isTheme = (name: string | null): name is ThemeName => name !== null && name in THEMES

/** Product names are the same in every language. In copy, write them as `{nx}`. */
export const SYSTEM_NAMES: Record<SystemId, string> = {
  px: 'Proxmox',
  ub: 'Ubuntu',
  tn: 'TrueNAS',
  nx: 'NixOS',
  ha: 'Home Assistant',
}
