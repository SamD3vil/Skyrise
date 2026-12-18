// @ts-check
/**
 * Dialogue scripts (speaker + lines). All text here is PLACEHOLDER.
 * A line is a string, or { text, expression } to switch the speaker's portrait
 * (a missing expression file falls back to neutral).
 * @typedef {string | { text: string, expression?: string }} DialogueLine
 * @type {Record<string, { speaker: string, lines: DialogueLine[] }>}
 */
export const DIALOGUES = {
  // Run 1, around level 2: Sekmeth introduces the first Digger and the Congregation tab.
  sekmeth_digger: {
    speaker: 'sekmeth',
    lines: [
      'You are getting the hang of digging, little gravedigger. But you only have the two hands.',
      'Followers. Folk who dig for you, and ask little in return. The first is cheap. That is how every congregation begins.',
      { text: 'Look for the Congregation tab. A Digger digs while you do other, cleverer things.', expression: 'sly' },
    ],
  },
  sekmeth_intro: {
    speaker: 'sekmeth',
    lines: [
      'Ahh. A little gravedigger, hard at work. Hello, hello.',
      'You feel that? The sky is coming down. Five minutes, give or take. Rude of it, really.',
      { text: 'I could make you lucky. Not safe, mind you. Lucky. Shall we shake on it?', expression: 'sly' },
    ],
  },
};
