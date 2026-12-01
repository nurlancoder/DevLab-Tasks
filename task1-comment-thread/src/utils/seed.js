export const CURRENT_USER = { id: 'u-you', name: 'You', handle: '@you' }

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE

/** Demo conversation shown on first visit (and after "Reset demo"). */
export function createSeedComments(now = Date.now()) {
  return [
    {
      id: 'c-1',
      text: 'Just shipped the new design system to production. Dark mode, fluid typography and a fully accessible component set. Feedback welcome! 🚀',
      author: { id: 'u-aysel', name: 'Aysel Mammadova', handle: '@aysel' },
      createdAt: now - 5 * HOUR,
      editedAt: null,
      votes: { 'u-murad': 'like', 'u-leyla': 'like', 'u-nijat': 'like' },
      replies: [
        {
          id: 'c-1-1',
          text: 'Looks fantastic. The contrast ratios in dark mode are spot on — did you test with a screen reader too?',
          author: { id: 'u-murad', name: 'Murad Aliyev', handle: '@murad' },
          createdAt: now - 4 * HOUR,
          editedAt: null,
          votes: { 'u-aysel': 'like' },
          replies: [
            {
              id: 'c-1-1-1',
              text: 'Yes! VoiceOver and NVDA both. Focus states were the trickiest part.',
              author: { id: 'u-aysel', name: 'Aysel Mammadova', handle: '@aysel' },
              createdAt: now - 3 * HOUR,
              editedAt: null,
              votes: {},
              replies: [],
            },
          ],
        },
      ],
    },
    {
      id: 'c-2',
      text: 'Hot take: most apps don’t need a global state library. Lift state up and use context sparingly. Change my mind.',
      author: { id: 'u-nijat', name: 'Nijat Huseynov', handle: '@nijat' },
      createdAt: now - 26 * HOUR,
      editedAt: null,
      votes: { 'u-leyla': 'like', 'u-murad': 'dislike' },
      replies: [],
    },
  ]
}
