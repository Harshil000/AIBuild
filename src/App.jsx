import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import { ArrowRight, Bot, BrainCircuit, Layers3, Sparkles, Stars } from 'lucide-react';
import ChatWindow from './components/ChatWindow';
import { faqPrompts } from './data/faq';
import { fetchRemoteReply } from './utils/mockAI';

const Background3D = lazy(() => import('./components/Background3D'));

function createMessage(role, text) {
  return {
    id: crypto.randomUUID(),
    role,
    text,
  };
}

function splitHeadline(text) {
  return text.split(' ').map((word, index) => (
    <span key={`${word}-${index}`} className="inline-block will-change-transform">
      {word}{' '}
    </span>
  ));
}

const starterMessages = [
  createMessage(
    'assistant',
    'Welcome to Nova FAQ AI. Ask me about pricing, setup, integrations, support, or performance and I will answer like a polished product demo.',
  ),
];

const highlights = [
  {
    icon: BrainCircuit,
    title: 'Smart fallback engine',
    copy: 'Answers stay useful even without a live API. The local FAQ engine keeps the demo reliable.',
  },
  {
    icon: Layers3,
    title: 'Premium motion design',
    copy: 'Framer Motion and GSAP create a polished feel without turning the page into a distraction.',
  },
  {
    icon: Stars,
    title: 'Built for stage demos',
    copy: 'The layout is optimized for a hackathon pitch: clear hierarchy, visual depth, and instant feedback.',
  },
];

export default function App() {
  const [messages, setMessages] = useState(starterMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const inputRef = useRef(null);
  const appRef = useRef(null);

  const heroTitle = useMemo(
    () => splitHeadline('AI FAQ support that feels like a premium product'),
    [],
  );

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    // GSAP drives the page intro so the hero and chat panel feel staged, not just mounted.
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } });

      timeline
        .from('[data-chat-panel]', { y: 18, opacity: 0, duration: 0.28 })
        .from('[data-nav]', { y: -14, opacity: 0, duration: 0.24 }, '-=0.1')
        .from('[data-hero-eyebrow]', { y: 12, opacity: 0, duration: 0.2 }, '-=0.05')
        .from('[data-hero-title] span', { y: 22, opacity: 0, stagger: 0.015, duration: 0.26 }, '-=0.08')
        .from('[data-hero-copy]', { y: 14, opacity: 0, duration: 0.2 }, '-=0.15')
        .from('[data-hero-actions]', { y: 12, opacity: 0, duration: 0.2 }, '-=0.12')
        .from('[data-stat-card]', { y: 14, opacity: 0, stagger: 0.03, duration: 0.2 }, '-=0.1')
        .from('[data-hero-highlights]', { y: 16, opacity: 0, stagger: 0.04, duration: 0.2 }, '-=0.1')
        .from('[data-orb]', { scale: 0.94, opacity: 0, duration: 0.22 }, '-=0.14');

      gsap.to('[data-orb]', {
        y: -8,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, appRef);

    return () => context.revert();
  }, []);

  async function streamAssistantReply(userText, conversationSnapshot) {
    setIsTyping(true);

    const assistantId = crypto.randomUUID();
    // Insert a placeholder assistant message and stream characters into it for a live typing feel.
    setMessages((current) => [...current, { id: assistantId, role: 'assistant', text: '' }]);

    const reply = await fetchRemoteReply(userText, conversationSnapshot);
    const latency = Math.min(900, 350 + reply.length * 8);
    await new Promise((resolve) => window.setTimeout(resolve, latency));

    const characters = Array.from(reply);
    const stepDelay = Math.max(12, Math.min(26, 22 - Math.floor(reply.length / 24)));
    const chunkSize = Math.max(1, Math.min(4, Math.floor(reply.length / 120) + 1));

    for (let index = 0; index < characters.length; index += chunkSize) {
      const nextChunk = characters.slice(index, index + chunkSize).join('');
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId ? { ...message, text: `${message.text}${nextChunk}` } : message,
        ),
      );
      await new Promise((resolve) => window.setTimeout(resolve, stepDelay));
    }

    setIsTyping(false);
    inputRef.current?.focus();
  }

  async function handleSend(overrideMessage) {
    const message = (overrideMessage ?? input).trim();

    if (!message || isTyping) {
      return;
    }

    const nextConversation = [...messages, createMessage('user', message)];
    setMessages(nextConversation);
    setInput('');

    await streamAssistantReply(message, nextConversation);
  }

  function handleQuickPrompt(prompt) {
    setInput(prompt);
    handleSend(prompt);
  }

  return (
    <main ref={appRef} className="relative min-h-screen overflow-hidden bg-transparent text-white">
      <Suspense fallback={null}>
        <Background3D />
      </Suspense>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(94,234,212,0.08),transparent_36%),radial-gradient(circle_at_80%_20%,rgba(96,165,250,0.11),transparent_28%),radial-gradient(circle_at_bottom,rgba(167,139,250,0.08),transparent_34%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.3),rgba(2,6,23,0.76))]" />

      <section className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
        <header
          data-nav
          className="glass-panel sticky top-4 z-30 mb-5 flex items-center justify-between rounded-[1.4rem] px-4 py-3 sm:px-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/15 via-sky-400/10 to-violet-400/15 shadow-[0_0_30px_rgba(94,234,212,0.18)]">
              <Bot className="h-5 w-5 text-cyan-200" />
            </div>
            <div>
              <div className="font-display text-lg font-semibold tracking-tight text-white">Nova FAQ AI</div>
              <div className="text-xs uppercase tracking-[0.32em] text-slate-400">Hackathon demo interface</div>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 md:flex">
            <Sparkles className="h-4 w-4 text-cyan-200" />
            Futuristic glassmorphism chatbot
          </div>
        </header>

        <div className="grid flex-1 items-stretch gap-6 lg:grid-cols-[0.98fr_1.08fr] lg:gap-8">
          <div id="chat" data-chat-panel className="order-1 lg:col-span-2">
            <ChatWindow
              messages={messages}
              prompts={faqPrompts}
              onSend={handleQuickPrompt}
              input={input}
              setInput={setInput}
              isTyping={isTyping}
              inputRef={inputRef}
            />
          </div>

          <div className="order-2 flex flex-col justify-between gap-6">
            <div className="glass-panel relative overflow-hidden rounded-[2rem] p-5 sm:p-7 lg:min-h-[430px]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(94,234,212,0.16),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(96,165,250,0.12),transparent_28%)]" />
              <div className="relative z-10 flex h-full flex-col justify-between gap-8">
                <div className="space-y-5">
                  <div data-hero-eyebrow className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-cyan-100">
                    <Sparkles className="h-3.5 w-3.5" />
                    AI support layer
                  </div>

                  <h1
                    data-hero-title
                    className="font-display max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[4.2rem] lg:leading-[1.02]"
                  >
                    {heroTitle}
                  </h1>

                  <p data-hero-copy className="max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                    A visually striking FAQ chatbot that blends quick answers, premium motion, and a smooth fallback engine so your demo still feels production-ready.
                  </p>
                </div>

                <div data-hero-actions className="flex flex-wrap gap-3">
                  <motion.a
                    href="#chat"
                    whileHover={{ y: -2, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_20px_50px_rgba(96,165,250,0.22)]"
                  >
                    Open chat
                    <ArrowRight className="h-4 w-4" />
                  </motion.a>

                  <motion.div
                    whileHover={{ y: -2 }}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-slate-200"
                  >
                    <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(94,234,212,0.8)]" />
                    Ready for live demo
                  </motion.div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {[
                { label: 'Response feel', value: 'Instant', detail: 'Streaming reply animation' },
                { label: 'Fallback mode', value: 'Always on', detail: 'Local FAQ engine included' },
                { label: 'Visual tone', value: 'Premium', detail: 'Glass + neon + motion' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  data-stat-card
                  className="glass-panel rounded-[1.5rem] p-4 shadow-soft"
                >
                  <div className="text-[11px] uppercase tracking-[0.28em] text-slate-400">{stat.label}</div>
                  <div className="mt-3 font-display text-2xl font-semibold text-white">{stat.value}</div>
                  <div className="mt-2 text-sm leading-6 text-slate-300">{stat.detail}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="order-3 flex flex-col gap-5">
            <div className="grid gap-4 sm:grid-cols-3">
              {highlights.map((item) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    data-hero-highlights
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="glass-panel rounded-[1.5rem] p-4"
                  >
                    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-200">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="font-semibold text-white">{item.title}</div>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{item.copy}</p>
                  </motion.div>
                );
              })}
            </div>

            <div data-orb className="glass-panel relative overflow-hidden rounded-[1.75rem] p-5 sm:p-6">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(94,234,212,0.18),transparent_22%),radial-gradient(circle_at_80%_10%,rgba(96,165,250,0.12),transparent_24%),radial-gradient(circle_at_50%_100%,rgba(167,139,250,0.12),transparent_28%)]" />
              <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.3em] text-slate-400">AI orb</div>
                  <div className="mt-2 font-display text-2xl font-semibold text-white">Subtle 3D layer</div>
                  <p className="mt-2 max-w-lg text-sm leading-6 text-slate-300">
                    A lightweight Three.js background gives the page motion without slowing down the main experience.
                  </p>
                </div>
                <div className="flex h-24 w-24 items-center justify-center rounded-full border border-cyan-300/20 bg-[radial-gradient(circle,rgba(94,234,212,0.34),rgba(17,24,39,0.15)_65%)] shadow-[0_0_60px_rgba(94,234,212,0.22)] sm:h-28 sm:w-28">
                  <div className="h-12 w-12 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.95),rgba(94,234,212,0.55)_30%,rgba(8,13,28,0.1)_70%)] blur-[0.2px]" />
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}
