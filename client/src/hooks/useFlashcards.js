// useFlashcards: the flashcards you marked "I know it", saved as a list of "deckId:cardId".
import { decks } from '../data/flashcards.js';
import { createLocalStore } from '../utils/localStore.js';
import { recordActivity } from './useActivity.js';

export const flashcardStore = createLocalStore('codenest:flashcards', []);

export const cardKey = (deckId, cardId) => `${deckId}:${cardId}`;

export function markCard(deckId, cardId, known) {
  const key = cardKey(deckId, cardId);
  flashcardStore.set((list) => {
    const without = list.filter((k) => k !== key);
    return known ? [...without, key] : without;
  });
}

// Called once when a learner finishes going through a deck, so it counts for the streak.
export const finishDeck = () => recordActivity();

// Counts known cards per deck, ignoring cards that were removed from the data.
export function knownCount(known, deck) {
  return deck.cards.filter((c) => known.includes(cardKey(deck.id, c.id))).length;
}

export function totalKnown(known) {
  return decks.reduce((n, deck) => n + knownCount(known, deck), 0);
}

export function useFlashcards() {
  return flashcardStore.use();
}
