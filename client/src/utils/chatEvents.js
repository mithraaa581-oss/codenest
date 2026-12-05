// Lets any part of the site open the mentor chat, optionally with a question:
//   openMentorChat('Can you explain Flexbox differently?')
// The ChatWidget listens for this browser event.
export const OPEN_CHAT_EVENT = 'codenest:open-chat';

export function openMentorChat(question) {
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { question } }));
}
