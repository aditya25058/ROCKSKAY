
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { motion, Variants, useSpring, useMotionValue, useTransform } from 'framer-motion';
import { Logo } from '../constants';

interface LandingPageProps {
  onJoinNow: () => void;
  onLogin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onJoinNow, onLogin }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 1920, height: 1080 });

  useEffect(() => {
    const updateDimensions = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Mouse tracking for glow and parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth out mouse movement
  const springX = useSpring(mouseX, { stiffness: 50, damping: 30 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 30 });

  // Parallax layers
  // Layer 1: Deep Nebula (Slowest)
  const nebulaX = useTransform(springX, [0, dimensions.width], [-30, 30]);
  const nebulaY = useTransform(springY, [0, dimensions.height], [-30, 30]);

  // Layer 2: Stars (Medium)
  const starsX = useTransform(springX, [0, dimensions.width], [-60, 60]);
  const starsY = useTransform(springY, [0, dimensions.height], [-60, 60]);

  // Layer 3: Particles (Fastest)
  const particlesX = useTransform(springX, [0, dimensions.width], [-100, 100]);
  const particlesY = useTransform(springY, [0, dimensions.height], [-100, 100]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { y: 40, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 1, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const capabilities = [
    {
      num: '01',
      title: 'Talent Discovery',
      desc: 'Our proprietary neural matching engine decodes professional DNA to pair elite talent with visionary projects.',
      img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80',
    },
    {
      num: '02',
      title: 'Career Architecture',
      desc: 'We don’t just find jobs; we blueprint career trajectories using real-time market signals and growth modeling.',
      img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    },
    {
      num: '03',
      title: 'Elite Ecosystem',
      desc: 'A gated network of the world’s most influential organizations and high-impact specialists.',
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
    },
    {
      num: '04',
      title: 'AI Intelligence',
      desc: 'Leveraging cutting-edge LLMs to provide predictive insights into hiring trends and skill valuation.',
      img: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80',
    },
  ];

  const stars = useMemo(() => {
    return Array.from({ length: 120 }).map((_, i) => ({
      id: i,
      size: Math.random() * 1.5 + 0.5,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: 2 + Math.random() * 4,
      delay: Math.random() * 5,
      depth: 0.5 + Math.random() * 0.5 // Random depth factor
    }));
  }, []);

  const particlesArr = useMemo(() => {
    return Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      size: Math.random() * 3 + 1,
      initialX: Math.random() * 100,
      initialY: Math.random() * 100,
      duration: 20 + Math.random() * 30,
      delay: Math.random() * 5
    }));
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen w-full bg-[#030303] text-white selection:bg-blue-600 selection:text-white overflow-x-hidden relative">
      {/* Universal Glow Follower */}
      <motion.div
        className="fixed top-0 left-0 w-[800px] h-[800px] rounded-full pointer-events-none z-[1]"
        style={{
          x: springX,
          y: springY,
          translateX: '-50%',
          translateY: '-50%',
          background: 'radial-gradient(circle, rgba(30, 75, 143, 0.12) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />

      {/* Universe Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">

        {/* Parallax Layer 1: Nebulas */}
        <motion.div
          style={{ x: nebulaX, y: nebulaY }}
          className="absolute inset-0"
        >
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.08, 0.12, 0.08]
            }}
            transition={{ duration: 15, repeat: Infinity }}
            className="absolute -top-[10%] -left-[10%] w-[100vw] h-[100vw] bg-blue-900/10 rounded-full blur-[160px]"
          />
          <div className="absolute top-[20%] left-[60%] w-[60vw] h-[60vw] bg-indigo-900/5 rounded-full blur-[140px]" />
        </motion.div>

        {/* Parallax Layer 2: Stars */}
        <motion.div
          style={{ x: starsX, y: starsY }}
          className="absolute inset-0"
        >
          {stars.map((star) => (
            <motion.div
              key={`star-${star.id}`}
              animate={{
                opacity: [0.1, 0.8, 0.1],
                scale: [1, 1.3, 1]
              }}
              transition={{
                duration: star.duration,
                repeat: Infinity,
                delay: star.delay
              }}
              style={{
                width: star.size,
                height: star.size,
                left: `${star.x}%`,
                top: `${star.y}%`,
              }}
              className="absolute bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]"
            />
          ))}
        </motion.div>

        {/* Parallax Layer 3: Particles */}
        <motion.div
          style={{ x: particlesX, y: particlesY }}
          className="absolute inset-0"
        >
          {particlesArr.map((p, i) => (
            <motion.div
              key={`p-${p.id}`}
              initial={{ x: `${p.initialX}vw`, y: `${p.initialY}vh`, opacity: 0 }}
              animate={{
                y: [`${p.initialY}vh`, `${p.initialY - 20}vh`],
                opacity: [0, 0.4, 0]
              }}
              transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "linear" }}
              style={{
                width: p.size,
                height: p.size,
                backgroundColor: i % 2 === 0 ? '#3b82f6' : '#ffffff'
              }}
              className="absolute rounded-full blur-[2px]"
            />
          ))}
        </motion.div>

        {/* Grain Overlay */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none mix-blend-overlay" />
      </div>

      <motion.main
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 px-6 md:px-12 lg:px-24 pt-32 pb-40 max-w-[1800px] mx-auto"
      >
        {/* Branding Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between mb-24">
          <Logo size={52} />
          <button
            onClick={onLogin}
            className="text-xs font-black uppercase tracking-[0.2em] text-white hover:text-blue-500 transition-colors bg-white/5 hover:bg-white/10 px-6 py-3 rounded-full border border-white/10"
          >
            Sign In
          </button>
        </motion.div>

        {/* Hero Section */}
        <div className="mb-56">
          <motion.h1
            variants={itemVariants}
            className="text-[12vw] md:text-[9vw] lg:text-[8vw] font-black leading-[0.85] tracking-tighter uppercase mb-12"
          >
            Engineering <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-200/50 to-white/10 italic">Careers</span>
          </motion.h1>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <motion.div variants={itemVariants} className="lg:col-span-5">
              <p className="text-xl md:text-2xl text-white/50 font-medium leading-tight max-w-xl">
                Rockskay is a luxury professional ecosystem. We bridge the gap between human potential and global corporate evolution through algorithmic precision.
              </p>
            </motion.div>
            <motion.div variants={itemVariants} className="lg:col-start-8 lg:col-span-5 flex items-end">
              <button
                onClick={onJoinNow}
                className="group relative w-full lg:w-auto px-12 h-24 bg-white text-black font-black uppercase tracking-[0.3em] text-sm flex items-center justify-between gap-12 hover:bg-blue-600 hover:text-white transition-all duration-700 overflow-hidden rounded-[2px]"
              >
                <span className="relative z-10">Start Your Journey</span>
                <div className="relative z-10 w-10 h-10 border border-black/10 rounded-full flex items-center justify-center group-hover:border-white/20 group-hover:bg-white/10 transition-colors">
                  <svg className="w-5 h-5 transform group-hover:rotate-45 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </button>
            </motion.div>
          </div>
        </div>

        {/* Capabilities Grid */}
        <div className="space-y-24">
          <motion.div variants={itemVariants} className="flex items-center gap-6">
            <div className="w-12 h-[1px] bg-blue-500/30" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-white/30">Capabilities</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {capabilities.map((cap, i) => (
              <motion.div
                key={`cap-${i}`}
                variants={itemVariants}
                className="group relative bg-[#0a0a0a] rounded-[32px] overflow-hidden h-[500px] flex flex-col hover:bg-[#111] transition-all duration-700 cursor-default border border-white/5"
              >
                {/* Background Image with Overlay */}
                <div className="absolute inset-0 z-0">
                  <img src={cap.img} alt={cap.title} className="w-full h-full object-cover opacity-20 grayscale group-hover:grayscale-0 group-hover:scale-110 group-hover:opacity-40 transition-all duration-1000" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent" />
                </div>

                <div className="relative z-10 p-10 flex flex-col h-full justify-between">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-black text-white/20 group-hover:text-blue-400 transition-colors">{cap.num}</span>
                    <div className="w-2 h-2 rounded-full bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,1)]" />
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-3xl font-black uppercase tracking-tight text-white group-hover:translate-x-2 transition-transform duration-700">
                      {cap.title}
                    </h3>
                    <p className="text-white/40 group-hover:text-white/70 transition-colors duration-700 text-sm leading-relaxed font-medium">
                      {cap.desc}
                    </p>
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 w-0 h-1 bg-blue-600 group-hover:w-full transition-all duration-700" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Dynamic CTA */}
        <motion.div
          variants={itemVariants}
          className="mt-64 py-32 border-t border-white/5 flex flex-col items-center text-center space-y-12"
        >
          <div className="relative">
            <h2 className="text-6xl md:text-8xl lg:text-9xl font-black uppercase tracking-tighter leading-none relative z-10">
              Your peak <br /> is <span className="italic text-blue-600">Now.</span>
            </h2>
            <div className="absolute -top-1/2 -left-1/4 w-[150%] h-[150%] bg-blue-600/5 blur-[120px] rounded-full" />
          </div>

          <button
            onClick={onJoinNow}
            className="group px-16 h-24 border border-white/10 rounded-full hover:bg-white hover:text-black hover:border-white transition-all duration-700 flex items-center gap-8 shadow-[0_0_40px_rgba(255,255,255,0.02)]"
          >
            <span className="text-xs font-black uppercase tracking-[0.4em]">Initialize Connection</span>
            <div className="w-10 h-10 rounded-full bg-blue-600/10 group-hover:bg-blue-600/20 flex items-center justify-center transition-colors">
              <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" />
              </svg>
            </div>
          </button>
        </motion.div>
      </motion.main>

      <footer className="px-6 md:px-12 lg:px-24 py-16 border-t border-white/5 bg-[#030303] relative z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-900/40 to-transparent" />
        <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex flex-col md:flex-row items-center gap-10">
            <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">© 2025 ROCKSKAY INFRASTRUCTURE</span>
            <div className="flex gap-6">
              {['Status', 'Legal', 'Privacy'].map(item => (
                <a key={item} href="#" className="text-[9px] font-black uppercase tracking-widest text-white/10 hover:text-white transition-colors">{item}</a>
              ))}
            </div>
          </div>
          <div className="flex gap-10">
            {['Twitter', 'LinkedIn'].map(social => (
              <a key={social} href="#" className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 hover:text-blue-500 transition-colors">
                {social}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};
