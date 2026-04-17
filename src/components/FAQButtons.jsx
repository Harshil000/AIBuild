import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

export default function FAQButtons({ prompts, onSelect, disabled }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1 text-xs uppercase tracking-[0.3em] text-slate-400">
        <Zap className="h-3.5 w-3.5 text-cyan-200" />
        Quick prompts
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1 pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {prompts.map((prompt, index) => (
          <motion.button
            key={prompt.label}
            type="button"
            disabled={disabled}
            whileHover={{ y: -3, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={() => onSelect(prompt.prompt)}
            className="glow-border group relative shrink-0 overflow-hidden rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-left text-sm text-slate-100 transition disabled:cursor-not-allowed disabled:opacity-50"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <span className="absolute inset-0 bg-gradient-to-r from-cyan-400/0 via-cyan-400/12 to-sky-400/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <span className="relative z-10 flex items-center gap-2 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
              {prompt.label}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
