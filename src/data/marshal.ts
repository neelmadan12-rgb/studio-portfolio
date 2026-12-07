/**
 * MARSHAL'S NARRATION — edit any line here.
 *
 * Arrays pick one line at random each time, so you can add as many variations as you like.
 * Category lines live in categories.ts next to each category (`marshal.hover` and `marshal.open`).
 * He’s quirky and full of energy, but still dry and warm, never a cartoon.
 */
export const marshalLines = {
  welcome: ["Hey! You're here to see his work?"],
  intro: ['Come in. I’ll show you around.'],
  hint: ['Anything with a gold number opens. I’ve checked. Twice. Okay, nine times.'],

  /** When the visitor returns to the room after closing a drawer */
  returning: [
    'Back! Okay okay okay. Next drawer?',
    'Good one, right? The next one’s better.',
    'I’d close that properly, but, you know. Paws.',
  ],

  /** Work index */
  work: ['Six drawers. I know what’s in all of them. I may have licked one.'],

  about: ['Want to know a little about the human behind all this?'],
  contact: ['I think you two should talk.'],
  contactOutro: ["Well, that's pretty much what he does.", 'Have something interesting in mind? Let’s talk.'],

  /** When the visitor clicks Marshal */
  pet: [
    'Woof! Again. Do it again.',
    'That was a spin. I meant to do that.',
    'Left ear. Slightly behind. Yes. There.',
    'Technically I’m head of operations. And snacks.',
    'If you find a biscuit in any drawer, it’s mine. Legally.',
  ],

  /** Zoomies around the rug */
  zoomies: ['ZOOMIES. Back in a sec.', 'Can’t stop. Won’t stop. Open a drawer.', 'Cardio!'],

  /** Play bow */
  bow: ['Play with me. Or open something. Both is fine.', 'Ready when you are.'],

  /** Little patrols around the room */
  idle: [
    'Checking the plants. Professionally.',
    'Mirror-work is my best angle.',
    'Someone should water the palm. Not me, obviously.',
    'Still here? Good. Click a gold number!',
  ],

  sleep: ['Zzz…'],
  wake: ['I wasn’t asleep. I was resting my eyes.'],
}

export function pick(lines: string[]) {
  return lines[Math.floor(Math.random() * lines.length)]
}
