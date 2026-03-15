import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap } from 'lucide-react';
import VeloLogo from './VeloLogo';

const VeloIntro = ({ onComplete }) => {
    // Sequence stages: 'loading' -> 'reveal' -> 'exit'
    const [stage, setStage] = useState('loading');

    useEffect(() => {
        // Timeline
        const timer1 = setTimeout(() => setStage('reveal'), 1500); // 1.5s Loading
        const timer2 = setTimeout(() => {
            setStage('exit');
            setTimeout(onComplete, 1000); // Allow exit animation to finish before unmounting
        }, 4000); // 2.5s Reveal duration

        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
        };
    }, [onComplete]);

    return (
        <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#191C1F] overflow-hidden"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none' }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
            {/* Immersive Background (Morphing) */}
            <motion.div
                className="absolute inset-0 bg-gradient-to-br from-[#7F84F6]/20 via-transparent to-[#191C1F]"
                animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.5, 0.8, 0.5],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />

            {/* Blur Filter */}
            <motion.div
                className="absolute inset-0 backdrop-blur-[20px]"
                animate={stage === 'exit' ? { backdropFilter: "blur(0px)" } : {}}
                transition={{ duration: 0.8 }}
            />

            <AnimatePresence mode='wait'>
                {stage === 'loading' && (
                    <motion.div
                        key="loader"
                        className="relative z-10 flex flex-col items-center justify-center"
                        exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.4 } }}
                    >
                        <motion.div
                            animate={{
                                scale: [1, 1.2, 1],
                                opacity: [0.5, 1, 0.5],
                                filter: ["drop-shadow(0 0 10px rgba(127,132,246,0.3))", "drop-shadow(0 0 20px rgba(127,132,246,0.6))", "drop-shadow(0 0 10px rgba(127,132,246,0.3))"]
                            }}
                            transition={{
                                duration: 1.5,
                                ease: "easeInOut",
                                times: [0, 0.5, 1],
                                repeat: Infinity
                            }}
                        >
                            <VeloLogo className="w-32 h-32" />
                        </motion.div>
                    </motion.div>
                )}

                {stage === 'reveal' && (
                    <motion.div
                        key="reveal"
                        className="relative z-10 text-center"
                        initial="hidden"
                        animate="visible"
                        exit={{ opacity: 0, y: -20, transition: { duration: 0.5 } }}
                    >
                        <motion.h1
                            className="text-4xl md:text-6xl font-bold text-white tracking-tight mb-4 font-inter-tight"
                            variants={{
                                visible: { transition: { staggerChildren: 0.1 } }
                            }}
                        >
                            {["Velo:", "Access", "the", "World's", "Brain."].map((word, i) => (
                                <motion.span
                                    key={i}
                                    className="inline-block mr-2 md:mr-4 last:mr-0"
                                    variants={{
                                        hidden: { y: 20, opacity: 0 },
                                        visible: {
                                            y: 0,
                                            opacity: 1,
                                            transition: {
                                                type: "spring",
                                                stiffness: 100,
                                                damping: 10
                                            }
                                        }
                                    }}
                                >
                                    {word}
                                </motion.span>
                            ))}
                        </motion.h1>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default VeloIntro;
