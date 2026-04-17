import { motion } from 'framer-motion';

export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-3 px-1 py-2 text-sm text-slate-300">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/25 bg-cyan-400/10 text-cyan-200 shadow-[0_0_30px_rgba(94,234,212,0.18)]">
        AI
      </div>
      <div className="glass-panel relative flex items-center gap-1.5 rounded-full px-4 py-3">
        <span className="mr-2 text-xs uppercase tracking-[0.26em] text-cyan-200/80">AI is typing</span>
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            className="h-2.5 w-2.5 rounded-full bg-cyan-300"
            animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: index * 0.15, ease: 'easeInOut' }}
          />
        ))}
      </div>
    </div>
  );
}
