import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { QuestionData } from '../App';
import { Users, CheckCircle2, Share2 } from 'lucide-react';
import { Button } from './ui/button';

interface ResultProps {
  question: QuestionData;
  userAnswer: number;
}

export function Result({ question, userAnswer }: ResultProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  const totalVotes = Math.max(question.totalVotes, 1); // Prevent division by zero
  
  // Find the most popular option
  let maxVotes = -1;
  let majorityIndex = -1;
  question.options.forEach((_, index) => {
    const v = question.votes[index.toString()] || 0;
    if (v > maxVotes) {
      maxVotes = v;
      majorityIndex = index;
    }
  });

  const isMajority = userAnswer === majorityIndex;

  useEffect(() => {
    if (isMajority && !showConfetti) {
      setShowConfetti(true);
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({
          ...defaults, particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        });
        confetti({
          ...defaults, particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [isMajority, showConfetti]);

  const handleShare = async () => {
    const percentage = Math.round(((question.votes[userAnswer.toString()] || 0) / totalVotes) * 100);
    const text = `I guessed what ${percentage}% of the world chose on Global Guess! Can you?\n\nQuestion: ${question.text}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Global Guess',
          text: text,
          url: window.location.href,
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(text + '\n' + window.location.href);
      alert("Copied to clipboard!");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex-1 flex flex-col py-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-zinc-100 mb-2">Global Results</h2>
        <p className="text-zinc-400 flex items-center justify-center gap-2">
          <Users className="w-4 h-4" />
          {question.totalVotes.toLocaleString()} responses
        </p>
      </div>

      <div className="space-y-4 mb-8">
        {question.options.map((option, index) => {
          const votes = question.votes[index.toString()] || 0;
          const percentage = Math.round((votes / totalVotes) * 100);
          const isUserChoice = index === userAnswer;
          const isWinner = index === majorityIndex;

          return (
            <div key={index} className="relative">
              <div className="flex justify-between text-sm font-medium mb-2 px-1">
                <span className="flex items-center gap-2 text-zinc-200">
                  {option}
                  {isUserChoice && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
                </span>
                <span className="text-zinc-300">{percentage}%</span>
              </div>
              <div className="h-12 w-full bg-zinc-900 rounded-2xl overflow-hidden relative border border-zinc-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={`absolute top-0 left-0 h-full ${
                    isUserChoice ? 'bg-blue-600' : isWinner ? 'bg-zinc-600' : 'bg-zinc-700'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-auto space-y-4">
        <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50 text-center">
          {isMajority ? (
            <>
              <h3 className="text-xl font-bold text-zinc-100 mb-2">Spot on! 🎯</h3>
              <p className="text-zinc-400">You think like the majority of the world.</p>
            </>
          ) : (
            <>
              <h3 className="text-xl font-bold text-zinc-100 mb-2">Unique thinker! 🧠</h3>
              <p className="text-zinc-400">You went against the grain today.</p>
            </>
          )}
        </div>
        
        <Button 
          variant="outline" 
          size="lg" 
          className="w-full h-14 rounded-2xl text-lg"
          onClick={handleShare}
        >
          <Share2 className="w-5 h-5 mr-2" />
          Share Result
        </Button>
      </div>
    </motion.div>
  );
}
