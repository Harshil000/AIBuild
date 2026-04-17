import { motion } from 'framer-motion';
import { ArrowUpRight, SendHorizonal, Sparkles } from 'lucide-react';
import { useEffect } from 'react';

export default function InputBox({ value, onChange, onSend, disabled, inputRef }) {
  useEffect(() => {
    inputRef?.current?.focus();
  }, [inputRef]);

  function handleSubmit(event) {
    event.preventDefault();
    onSend();
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="glass-panel input-glow relative flex items-center gap-3 rounded-[1.4rem] px-3 py-3 sm:px-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-200 shadow-[0_0_28px_rgba(94,234,212,0.14)]">
          <Sparkles className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <label className="mb-1 block text-[10px] uppercase tracking-[0.3em] text-slate-400">Ask Nova</label>
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Ask about pricing, setup, features, or integrations..."
            className="w-full rounded-xl border border-white/0 bg-transparent px-0 py-1.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-0 disabled:cursor-not-allowed"
          />
        </div>

        <motion.button
          type="submit"
          disabled={disabled || !value.trim()}
          whileHover={{ y: -2, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="group inline-flex h-12 items-center gap-2 rounded-2xl border border-cyan-400/25 bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 px-4 text-sm font-semibold text-slate-950 shadow-[0_14px_40px_rgba(96,165,250,0.25)] transition disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>Send</span>
          <SendHorizonal className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </motion.button>
      </div>

      <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
        <span>Press Enter to send. The field stays focused for fast follow-up questions.</span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-cyan-200/80">
          <ArrowUpRight className="h-3.5 w-3.5" />
          Smart fallback enabled
        </span>
      </div>
    </form>
  );
}
