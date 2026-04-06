import React from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { QuestionData } from '../App';

interface HomeProps {
  question: QuestionData;
  onVote: (index: number) => void;
}

export function Home({ question, onVote }: HomeProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex-1 flex flex-col justify-center py-8"
    >
      <div className="bg-zinc-900/50 p-8 rounded-3xl border border-zinc-800/50 backdrop-blur-sm mb-8 shadow-xl">
        <span className="inline-block px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-semibold tracking-wide uppercase mb-4">
          Daily Question
        </span>
        <h2 className="text-3xl font-bold leading-tight text-zinc-100">
          {question.text}
        </h2>
      </div>

      <div className="space-y-3">
        {question.options.map((option, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Button
              variant="secondary"
              className="w-full h-16 text-lg justify-start px-6 rounded-2xl border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800 transition-all"
              onClick={() => onVote(index)}
            >
              {option}
            </Button>
          </motion.div>
        ))}
      </div>
      
      <p className="text-center text-zinc-500 text-sm mt-8">
        Answer to reveal global results
      </p>
    </motion.div>
  );
}
