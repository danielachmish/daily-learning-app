/**
 * Central palette — the brand's own colors, taken from the logo: deep navy
 * ink, turquoise, and the sun's yellow-to-orange, on a warm cream background.
 *
 * Rules that go with it: text on turquoise or yellow is always `ink`, never
 * white; `sun2` is only for small marks ("today", the dedication icon); and
 * there is deliberately no red anywhere — errors and destructive actions use
 * `rust`.
 */
export const colors = {
  cream: '#FEFAF0', // screen background
  cream2: '#F6EFE3', // secondary surface, and around the app on desktop
  ink: '#132147', // headings, text, primary button
  muted: '#596C78', // secondary text
  teal: '#24AFBE', // "learned", the "done" button, selection
  tealDark: '#14808C', // turquoise that's readable as text/icons
  tealSoft: '#E1F4F6', // chips, active tab
  tealFaint: '#FBFEFE', // background of a selected card
  sun1: '#FED216',
  sun2: '#EF6C3C',
  sunSoft: '#FDEBDF', // dedication card, notices
  rust: '#B4471F', // text on sunSoft, errors, sign out / delete
  inkSoft: '#E4E7F0', // neutral chip
  line: '#E9E1D2',
  dashed: '#C9BFAE', // outline of a missed calendar day
  faint: '#A9B0BB', // calendar days with nothing to show
  white: '#FFFFFF',
  backdrop: 'rgba(19, 33, 71, 0.45)',
};

export const shadow = '0px 18px 45px -22px rgba(19, 33, 71, 0.40)';
