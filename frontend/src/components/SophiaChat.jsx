import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CheckCircleIcon as CircleCheck, PaperPlaneRightIcon as SendHorizontal, XIcon as X } from '@phosphor-icons/react';
import { postJSON } from '../lib/api.js';
import { readSession, writeSession } from '../lib/storage.js';
import { useSite } from '../lib/site.jsx';
import SophiaAvatar from './SophiaAvatar.jsx';

const STORAGE_KEY = 'erp_ai_chat_v2';
const START_REPLIES = ['I need a new ERP', 'I want to improve existing ERP'];
const GREETING = [
  "Hi, I'm Sophia. I can help you plan a new ERP or improve the one you have, then pass your requirement to our ERP team.",
  'Which best describes what you need?',
];
const MAX_MESSAGES = 40;

function newSessionId() {
  const random = (window.crypto?.randomUUID?.() || Math.random().toString(36).slice(2)).replace(/[^A-Za-z0-9]/g, '').slice(0, 12);
  return `chat_${Date.now()}_${random}`;
}

function freshChat() {
  return {
    sessionId: newSessionId(),
    messages: GREETING.map((text) => ({ role: 'assistant', text })),
    quickReplies: START_REPLIES,
    completed: false,
    contact: '',
  };
}

function loadChat() {
  const saved = readSession(STORAGE_KEY, null);
  return saved?.sessionId && Array.isArray(saved.messages) ? saved : freshChat();
}

export default function SophiaChat() {
  const { chatOpen, chatDraft, openChat, closeChat } = useSite();
  const [chat, setChat] = useState(loadChat);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const bodyRef = useRef(null);
  const restartRef = useRef(null);
  const wasOpen = useRef(false);

  const started = chat.messages.some((message) => message.role === 'user');

  useEffect(() => writeSession(STORAGE_KEY, chat), [chat]);

  // "Discuss with Sophia" buttons pass a draft. Only use it before the conversation starts,
  // so it is never saved as the answer to a later question.
  useEffect(() => {
    if (chatDraft && !started && !chat.completed) setInput(chatDraft.text);
  }, [chatDraft]); // eslint-disable-line react-hooks/exhaustive-deps

  // Focus the message box when the panel opens; return focus to the launcher when it closes.
  useEffect(() => {
    if (chatOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      wasOpen.current = true;
      return () => window.clearTimeout(id);
    }
    if (wasOpen.current) launcherRef.current?.focus();
    return undefined;
  }, [chatOpen]);

  // Escape closes the chat wherever focus is (the message box is disabled once the chat is complete).
  useEffect(() => {
    if (!chatOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') closeChat();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chatOpen, closeChat]);

  // When the conversation completes, keep focus inside the panel.
  useEffect(() => {
    if (chat.completed && chatOpen) restartRef.current?.focus();
  }, [chat.completed]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [chat.messages, sending, chatOpen, chat.completed]);

  // Grow the message box with its content, up to a limit.
  useLayoutEffect(() => {
    const box = inputRef.current;
    if (!box) return;
    box.style.height = 'auto';
    box.style.height = `${Math.min(box.scrollHeight, 120)}px`;
  }, [input]);

  async function send(text) {
    const message = text.trim();
    if (!message || sending || chat.completed) return;

    const previousReplies = chat.quickReplies;
    setError('');
    setSending(true);
    setInput('');
    setChat((current) => ({ ...current, messages: [...current.messages, { role: 'user', text: message }], quickReplies: [] }));

    try {
      const data = await postJSON('/api/chat', { sessionId: chat.sessionId, message });
      setChat((current) => ({
        ...current,
        messages: [...current.messages, { role: 'assistant', text: data.reply }].slice(-MAX_MESSAGES),
        quickReplies: data.quickReplies || [],
        completed: Boolean(data.completed),
        contact: data.completed ? data.lead?.email || data.lead?.phone || '' : current.contact,
      }));
    } catch (err) {
      // Take the unsent message back out and return it to the box so it can be sent again.
      setChat((current) => ({ ...current, messages: current.messages.slice(0, -1), quickReplies: previousReplies }));
      setInput(message);
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  function restart() {
    setChat(freshChat());
    setInput('');
    setError('');
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className={`chat-launcher${chatOpen ? ' is-hidden' : ''}`}
        aria-expanded={chatOpen}
        aria-controls="sophia-panel"
        aria-hidden={chatOpen || undefined}
        tabIndex={chatOpen ? -1 : 0}
        onClick={() => openChat()}
      >
        <SophiaAvatar size={48} />
        <span className="chat-launcher__text">
          <b>Ask Sophia</b>
          <small>ERP requirements assistant</small>
        </span>
      </button>

      <section
        id="sophia-panel"
        className={`chat-panel${chatOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="sophia-panel-title"
        aria-hidden={!chatOpen}
        inert={!chatOpen}
      >
        <header className="chat-panel__head">
          <SophiaAvatar size={46} />
          <div>
            <h2 id="sophia-panel-title">Sophia</h2>
            <p>Automated ERP assistant</p>
          </div>
          <button type="button" className="icon-btn" aria-label="Close chat" onClick={closeChat}>
            <X weight="bold" size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="chat-panel__body" ref={bodyRef} aria-live="polite">
          {chat.messages.map((message, index) => (
            <div key={index} className={`msg msg--${message.role}`}>
              <p>{message.text}</p>
            </div>
          ))}
          {sending && (
            <div className="msg msg--assistant msg--typing" role="status" aria-label="Sophia is typing">
              <p>
                <span />
                <span />
                <span />
              </p>
            </div>
          )}
          {chat.completed && (
            <div className="chat-done">
              <CircleCheck weight="duotone" size={22} aria-hidden="true" />
              <div>
                <b>Requirement saved</b>
                <p>
                  Our ERP team will contact you
                  {chat.contact ? (
                    <>
                      {' at '}
                      <span className="nowrap">{chat.contact}</span>
                    </>
                  ) : null}
                  .
                </p>
                <button ref={restartRef} type="button" className="text-btn" onClick={restart}>
                  Start a new conversation
                </button>
              </div>
            </div>
          )}
        </div>

        {!chat.completed && !sending && chat.quickReplies.length > 0 && (
          <div className="chat-panel__chips" aria-label="Suggested answers">
            {chat.quickReplies.slice(0, 5).map((reply) => (
              <button key={reply} type="button" className="chip" onClick={() => send(reply)}>
                {reply}
              </button>
            ))}
          </div>
        )}

        <form
          className="chat-panel__form"
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            maxLength={600}
            disabled={chat.completed}
            placeholder={chat.completed ? 'Conversation complete' : 'Type your answer'}
            aria-label="Message Sophia"
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                send(input);
              }
            }}
          />
          <button type="submit" className="chat-send" aria-label="Send message" disabled={chat.completed || sending || !input.trim()}>
            <SendHorizontal weight="fill" size={19} aria-hidden="true" />
          </button>
        </form>
        {error && (
          <p className="chat-error" role="alert">
            {error}
          </p>
        )}
        <p className="chat-panel__privacy">
          By sharing your email or WhatsApp number, you agree that our ERP team may contact you about your requirement.
        </p>
      </section>
    </>
  );
}
