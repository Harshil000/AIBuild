import { AnimatePresence } from 'framer-motion';
import { Bot, MessageSquareText, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';
import FAQButtons from './FAQButtons';
import InputBox from './InputBox';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

export default function ChatWindow({
  messages,
  prompts,
  onSend,
  input,
  setInput,
  isTyping,
  inputRef,
}) {
  const endRef = useRef(null);
  const scrollFrameRef = useRef(0);
  const lastMessageCountRef = useRef(messages.length);
  const lastTypingRef = useRef(isTyping);

  useEffect(() => {
    const scrollContainer = endRef.current?.parentElement;
    if (!scrollContainer) {
      return undefined;
    }

    const shouldFollow =
      scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight < 140;

    const messageCountChanged = lastMessageCountRef.current !== messages.length;
    const typingChanged = lastTypingRef.current !== isTyping;

    lastMessageCountRef.current = messages.length;
    lastTypingRef.current = isTyping;

    if (!shouldFollow && !messageCountChanged && !typingChanged) {
      return undefined;
    }

    cancelAnimationFrame(scrollFrameRef.current);
    scrollFrameRef.current = requestAnimationFrame(() => {
      scrollContainer.scrollTo({
        top: scrollContainer.scrollHeight,
        behavior: messageCountChanged && !typingChanged ? 'smooth' : 'auto',
      });
    });

    return () => cancelAnimationFrame(scrollFrameRef.current);
  }, [messages, isTyping]);

  return (
    <section className="glass-panel relative flex min-h-[680px] flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/75 p-4 shadow-soft sm:p-5 lg:min-h-[760px]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent" />

      <header className="flex items-start justify-between gap-4 pb-4 sm:pb-5">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/10 px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-cyan-100">
            <Sparkles className="h-3.5 w-3.5" />
            Live FAQ Assistant
          </div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">Ask anything. Get a clean, instant answer.</h2>
        </div>

        <div className="hidden shrink-0 items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 sm:flex">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-70" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-300" />
          </span>
          <span>Realtime mode</span>
        </div>
      </header>

      <FAQButtons prompts={prompts} onSelect={onSend} disabled={isTyping} />

      <div className="mt-5 flex-1 overflow-hidden rounded-[1.6rem] border border-white/8 bg-[linear-gradient(180deg,rgba(5,9,20,0.65),rgba(8,13,28,0.88))]">
        <div className="flex h-full flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:px-5 sm:py-5 [scrollbar-gutter:stable]">
            <AnimatePresence initial={false}>
              {messages.map((message, index) => (
                <MessageBubble key={message.id} message={message} index={index} />
              ))}
            </AnimatePresence>

            <div className="min-h-[56px]">{isTyping && <TypingIndicator />}</div>
            <div ref={endRef} />
          </div>

          <div className="border-t border-white/8 bg-slate-950/40 px-3 py-4 sm:px-5">
            <InputBox
              value={input}
              onChange={setInput}
              onSend={onSend}
              disabled={isTyping}
              inputRef={inputRef}
            />
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute -bottom-20 -right-20 h-52 w-52 rounded-full bg-cyan-400/10 blur-3xl" />
    </section>
  );
}
