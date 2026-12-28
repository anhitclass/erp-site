// Sophia: one conversation, shown in the Sophia section and in the floating panel.
// Every message goes to /api/chat, which saves it in the database and decides the next question.
import { postJSON } from '../lib/api.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { readSession, writeSession } from '../lib/storage.js';

const KEY = 'erp_ai_chat_v3';
const GREETING = [
  'Hi, I’m Sophia, the ERP AI assistant (brand mascot, not a real person). Answer a few short questions and I will pass your requirement to our ERP team.',
  'Which best describes what you need?',
];
const START_REPLIES = ['I need a new ERP', 'I want to improve existing ERP'];

function freshChat() {
  const random = (window.crypto?.randomUUID?.() || Math.random().toString(36).slice(2)).replace(/[^A-Za-z0-9]/g, '').slice(0, 12);
  return {
    sessionId: `chat_${Date.now()}_${random}`,
    messages: GREETING.map((text) => ({ who: 'bot', text })),
    replies: START_REPLIES,
    completed: false,
  };
}

let chat = null;
let sending = false;
let boxes = [];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

function draw(error = '') {
  writeSession(KEY, chat);
  for (const box of boxes) {
    box.messages.replaceChildren(...chat.messages.map((message) => element('div', `msg ${message.who}`, message.text)));
    if (sending) box.messages.append(element('div', 'msg bot typing', '•••'));
    box.messages.scrollTop = box.messages.scrollHeight;

    const replies = chat.completed ? ['Start a new conversation'] : sending ? [] : chat.replies;
    box.replies.replaceChildren(
      ...replies.map((text) => {
        const button = element('button', '', text);
        button.type = 'button';
        button.addEventListener('click', () => {
          if (chat.completed) restart(box);
          else send(text, box);
        });
        return button;
      }),
    );
    box.input.disabled = chat.completed;
    box.input.placeholder = chat.completed ? 'Conversation saved. Thank you.' : 'Type your answer…';
    box.button.disabled = chat.completed || sending;
    box.error.textContent = error;
  }
}

function restart(box) {
  chat = freshChat();
  draw();
  box.input.focus();
}

async function send(text, box) {
  const message = text.trim();
  if (!message || sending || chat.completed) return;
  const before = chat.messages;
  let error = '';
  sending = true;
  box.input.value = '';
  chat.messages = [...before, { who: 'me', text: message }];
  draw();
  try {
    const data = await postJSON('/api/chat', { sessionId: chat.sessionId, message });
    chat.messages = [...chat.messages, { who: 'bot', text: data.reply }];
    chat.replies = data.quickReplies || [];
    chat.completed = Boolean(data.completed);
  } catch (problem) {
    // Put the unsent message back in the box, so it can be sent again.
    chat.messages = before;
    box.input.value = message;
    error = problem.message;
  }
  sending = false;
  draw(error);
  if (!chat.completed) box.input.focus({ preventScroll: true });
}

export function isSophiaOpen() {
  return document.getElementById('fabPanel').classList.contains('show');
}

function toggle(open) {
  const fab = document.getElementById('fab');
  document.getElementById('fabPanel').classList.toggle('show', open);
  fab.setAttribute('aria-expanded', String(open));
  if (open) {
    draw();
    boxes.at(-1).input.focus();
  } else fab.focus();
}

/** Opens the floating chat. A draft is only filled in before the conversation starts, so it never answers a later question. */
export function openSophia(draft) {
  const started = chat.messages.some((message) => message.who === 'me');
  if (draft && !started) boxes.at(-1).input.value = draft;
  toggle(true);
}

export function startSophia() {
  const saved = readSession(KEY, null);
  chat = saved?.sessionId && Array.isArray(saved.messages) ? saved : freshChat();
  boxes = [...document.querySelectorAll('[data-chat-box]')].map((root) => {
    const part = (name) => root.querySelector(`[data-chat=${name}]`);
    const form = part('form');
    const box = { messages: part('messages'), replies: part('replies'), error: part('error'), input: form.querySelector('input'), button: form.querySelector('button') };
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      send(box.input.value, box);
    });
    return box;
  });
  document.getElementById('fab').addEventListener('click', () => toggle(!isSophiaOpen()));
  document.getElementById('fabClose').addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isSophiaOpen()) toggle(false);
  });
  draw();

  // Links to the Sophia section put the cursor in the answer box.
  document.querySelectorAll('a[href="#sophia"]').forEach((link) =>
    link.addEventListener('click', () => window.setTimeout(() => boxes[0].input.focus({ preventScroll: true }), prefersReducedMotion() ? 0 : 700)),
  );
}
