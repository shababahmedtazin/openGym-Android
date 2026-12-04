// The home-screen icons a phone can switch to (Settings → Look & Home → App icon), one per theme:
// the icon wears the theme's colours, so the home screen matches the app. Plain data, no imports:
// scripts/app-icons.mjs draws every icon file from this list and the settings row lists the same
// ids, so the picker can never offer an icon the native projects do not have.
//
// `name` is the English key the row passes to t() — the theme's name, so the icon and the theme
// are the same choice. `android` is the activity-alias in AndroidManifest.xml. The first one,
// Super Contrast, is the one a new install starts with (the manifest enables IconSuper).
export const APP_ICON_VARIANTS = [
  { id: 'super', name: 'Super Contrast', bg: '#000000', fg: '#FFD400', android: 'IconSuper' },
  { id: 'fiery', name: 'Fiery Ocean', bg: '#002F49', fg: '#FEF0D5', android: 'IconFiery' },
  { id: 'summer', name: 'Refreshing Summer', bg: '#023047', fg: '#FFB703', android: 'IconSummer' },
  { id: 'olive', name: 'Olive Garden Feast', bg: '#273617', fg: '#FEFADF', android: 'IconOlive' },
  { id: 'sage', name: 'Blush Sage', bg: '#F7E1D6', fg: '#495758', android: 'IconSage' },
]

export const APP_ICON_IDS = APP_ICON_VARIANTS.map(v => v.id)

/** The icons the picker offers: every theme, all year. */
export const offeredIcons = () => APP_ICON_VARIANTS
