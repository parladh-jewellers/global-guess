import React from 'react';
import { motion } from 'motion/react';
import { UserData } from '../App';
import { Flame, Target, CheckSquare } from 'lucide-react';

interface ProgressProps {
  userData: UserData | null;
}

export function Progress({ userData }: ProgressProps) {
  if (!userData) return null;

  const stats = [
    {
      label: "Current Streak",
      value: userData.streak,
      icon: <Flame className="w-6 h-6 text-orange-500" />,
      suffix: "days"
    },
    {
      label: "Questions Answered",
      value: userData.totalAnswered,
      icon: <CheckSquare className="w-6 h-6 text-blue-500" />,
      suffix: ""
    },
    {
      label: "Accuracy Score",
      value: userData.accuracyScore,
      icon: <Target className="w-6 h-6 text-green-500" />,
      suffix: "%"
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex-1 flex flex-col py-6"
    >
      <div className="flex items-center gap-4 mb-8">
        {userData.photoURL ? (
          <img src={userData.photoURL} alt="Profile" className="w-16 h-16 rounded-full border-2 border-zinc-800" referrerPolicy="no-referrer" />
        ) : (
          <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-xl font-bold">
            {userData.displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <h2 className="text-2xl font-bold text-zinc-100">{userData.displayName}</h2>
          <p className="text-zinc-500">Global Guesser</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, index) => (
          <div 
            key={index} 
            className={`bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50 flex flex-col items-center justify-center text-center ${index === 0 ? 'col-span-2' : ''}`}
          >
            <div className="mb-3 bg-zinc-950 p-3 rounded-2xl">
              {stat.icon}
            </div>
            <div className="text-3xl font-bold text-zinc-100 mb-1">
              {stat.value}{stat.suffix}
            </div>
            <div className="text-sm text-zinc-500 font-medium">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
