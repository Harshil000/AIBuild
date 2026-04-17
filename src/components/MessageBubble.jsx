import { motion } from 'framer-motion';
import { Bot, Sparkles, UserRound } from 'lucide-react';

function BubbleIcon({ role }) {
  if (role === 'assistant') {
    return <Bot className="h-4 w-4 text-cyan-200" />;
  }

  return <UserRound className="h-4 w-4 text-slate-200" />;
}

export default function MessageBubble({ message, index }) {
  const isAssistant = message.role === 'assistant';

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.01, ease: 'easeOut' }}
      className={`flex items-end gap-3 ${isAssistant ? 'justify-start' : 'justify-end'}`}
    >
      {isAssistant && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan-400/25 bg-cyan-400/10 shadow-[0_0_30px_rgba(94,234,212,0.16)]">
          <BubbleIcon role={message.role} />
        </div>
      )}

      <div
        className={`max-w-[86%] rounded-[1.6rem] border px-4 py-3.5 text-sm leading-6 shadow-soft sm:max-w-[78%] sm:px-5 sm:py-4 sm:text-[15px] ${
          isAssistant
            ? 'border-cyan-400/14 bg-slate-950/72 text-slate-100'
            : 'border-white/10 bg-gradient-to-br from-cyan-400/12 via-sky-500/10 to-violet-500/10 text-white'
        }`}
      >
        <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-slate-400">
          <BubbleIcon role={message.role} />
          <span>{isAssistant ? 'Nova AI' : 'You'}</span>
          {isAssistant && <Sparkles className="h-3.5 w-3.5 text-cyan-200/80" />}
        </div>
        <p className="whitespace-pre-wrap text-slate-100/95">{message.text}</p>
      </div>

      {!isAssistant && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/8 text-white shadow-[0_0_30px_rgba(96,165,250,0.12)]">
          <BubbleIcon role={message.role} />
        </div>
      )}
    </motion.article>
  );
}
