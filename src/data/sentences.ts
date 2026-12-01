/**
 * Original practice texts written for typing-tempo (released under CC0).
 * Grouped by length: short < 100 chars, medium < 250, long otherwise.
 */
export interface Passage {
  text: string;
  topic: string;
}

export const SHORT: readonly Passage[] = [
  { topic: 'nature', text: 'The fog lifted slowly, and the hills turned green again before noon.' },
  { topic: 'travel', text: 'Our train left on time, so we had coffee while the fields rolled past.' },
  { topic: 'tech', text: 'Save your work often, and keep a backup somewhere other than your laptop.' },
  { topic: 'everyday', text: 'She watered the basil, opened the window and started the kettle.' },
  { topic: 'nature', text: 'A small brown bird hopped along the fence, looking for seeds.' },
  { topic: 'everyday', text: 'The bakery on the corner sells warm bread until the last loaf is gone.' },
];

export const MEDIUM: readonly Passage[] = [
  {
    topic: 'travel',
    text: 'We reached the harbor just after sunrise. Fishing boats were coming back in, gulls circled above the nets, and the smell of salt and diesel hung in the cool air.',
  },
  {
    topic: 'tech',
    text: 'A good commit message explains why a change was made, not only what changed. Six months later, the person reading it might be you, and you will be glad you wrote it.',
  },
  {
    topic: 'nature',
    text: 'After the storm the river ran fast and brown. By evening it had calmed, and the low sun painted long gold stripes across the water between the willows.',
  },
  {
    topic: 'everyday',
    text: 'On Sunday mornings the market fills with stalls of apples, cheese and honey. People stop to chat, children chase pigeons, and nobody seems to be in a hurry.',
  },
];

export const LONG: readonly Passage[] = [
  {
    topic: 'travel',
    text: 'The mountain road climbed in tight loops above the valley. Every few minutes the bus slowed to let a tractor pass, and the driver waved at farmers he clearly knew. Near the top the clouds opened, and suddenly the whole range was there, white peaks against a sky so blue it looked painted.',
  },
  {
    topic: 'tech',
    text: 'Learning to type well is mostly about rhythm, not raw speed. Keep your eyes on the text, let your fingers return to the home row, and aim for an even pace. Accuracy comes first; speed follows naturally once the movements become automatic and you stop fixing mistakes.',
  },
  {
    topic: 'everyday',
    text: 'The library was nearly empty on that rainy afternoon. A student slept on a stack of notes, an old man turned the pages of a newspaper with great care, and the only sound was the soft drumming of rain on the tall windows above the quiet, warm reading room.',
  },
];
