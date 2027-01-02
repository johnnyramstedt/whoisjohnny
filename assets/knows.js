// Everybody knows a Nobody (prototype): the types people know, and their certificates.
// Used by the page (knows/index.html) and by the server code (functions/knows).
// A certificate is a type and a number, for example "quick-question-4821".
// The number decides the figure and the name, so the same link always shows the same Nobody.

import { nobody, traitsOf } from './nobody.js';

// want: a trait the figure must have, so the look fits the type.
export const TYPES = [
  { id: 'quick-question', who: 'Says “quick question”', lines: ['Has never had', 'a quick question.'] },
  { id: 'five-minutes', who: 'Is five minutes away', lines: ['Is five minutes away.', 'Has been since Tuesday.'] },
  { id: 'no-reply', who: 'Reads it, never replies', want: 'Three eyes', lines: ['Has seen your message.', 'All of them.'] },
  { id: 'leaving-now', who: 'Takes an hour to leave', lines: ['Said goodbye at nine.', 'Is still in the hallway.'] },
  { id: 'not-hungry', who: 'Not hungry, eats yours', lines: ['Did not want any fries.', 'Has had eleven.'] },
  { id: 'voice-message', who: 'Sends long voice messages', lines: ['Sent a short voice message.', 'It has chapters.'] },
  { id: 'shortcut', who: 'Knows a shortcut', want: 'Odd eyes', lines: ['Knows a shortcut.', 'We have passed this lake twice.'] },
  { id: 'early', who: 'Is always far too early', lines: ['Is already at the gate.', 'The flight is tomorrow.'] },
  { id: 'low-battery', who: 'Never charges the phone', lines: ['Has 3% battery.', 'Considers this plenty.'] },
  { id: 'film-sleeper', who: 'Falls asleep during films', want: 'Sleepy eyes', lines: ['Chose the film. Slept through it.', 'Gave it four stars.'] },
];

// Numbers far above the shelf, so a test can never touch a Nobody somebody has adopted.
export const FROM = 1000, TO = 8999;

export function pickFor(type) {
  let n;
  for (let i = 0; i < 300; i++) {
    n = FROM + Math.floor(Math.random() * (TO - FROM + 1));
    if (!type.want || traitsOf(n).some(t => t.label === type.want)) break;
  }
  return n;
}

// A sent link ends with its own random code: quick-question-4821-k3x9qa.
// The code says nothing about anybody. It only makes it possible to follow how far a Nobody travels.
export const CODE = /^[a-z0-9]{6}$/;
export function newCode() {
  return [...crypto.getRandomValues(new Uint8Array(6))].map(v => 'abcdefghijkmnpqrstuvwxyz23456789'[v % 32]).join('');
}

export function read(path) {
  const m = /^([a-z-]+)-(\d{4})(?:-([a-z0-9]{6}))?$/.exec(path || '');
  const type = m && TYPES.find(t => t.id === m[1]), n = m && +m[2];
  return type && n >= FROM && n <= TO ? { id: type.id + '-' + n, code: m[3] || '', type, n, b: nobody(n) } : null;
}
