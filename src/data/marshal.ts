/**
 * MARSHAL'S NARRATION — edit any line here.
 *
 * Arrays pick one line at random each time, so you can add as many variations as you like.
 * Category lines live in categories.ts next to each category (`marshal.hover` and `marshal.open`).
 * Keep him calm, dry and warm. He is a good boy, not a cartoon.
 */
export const marshalLines = {
  welcome: ["Hey! You're here to see his work?"],
  intro: ['Come in. I’ll show you around.'],
  hint: ['Anything with a little number on it opens. I’ve checked.'],

  /** When the visitor returns to the room after closing a drawer */
  returning: [
    'Back already? Try another one.',
    'Good choice. The next drawer’s better though.',
    'I’d close that properly, but, you know. Paws.',
  ],

  /** Work index */
  work: ['Six drawers. I know what’s in all of them.'],

  about: ['Want to know a little about the human behind all this?'],
  contact: ['I think you two should talk.'],
  contactOutro: ["Well, that's pretty much what he does.", 'Have something interesting in mind? Let’s talk.'],

  /** When the visitor clicks Marshal */
  pet: [
    'Woof. That’s all I’ve got.',
    'Left ear. Slightly behind. Perfect.',
    'I’m technically the head of operations.',
    'He named me after nobody in particular. I like that.',
    'If you find a biscuit in any of these drawers, it’s mine.',
  ],

  /** Short, rare idle thoughts */
  idle: [
    'Nice light in here around this time.',
    'That plant used to be smaller.',
    'Someone should water the palm. Not me, obviously.',
    'Still here? Good. Open something.',
  ],

  sleep: ['Zzz…'],
  wake: ['I wasn’t asleep. I was resting my eyes.'],
}

export function pick(lines: string[]) {
  return lines[Math.floor(Math.random() * lines.length)]
}
