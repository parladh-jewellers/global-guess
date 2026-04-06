import React, { useEffect, useState } from 'react';
import { auth, db, signInWithGoogle, logOut } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs, onSnapshot, runTransaction } from 'firebase/firestore';
import { format } from 'date-fns';
import { getQuestionForDate } from './lib/questions';
import { Splash } from './components/Splash';
import { Home } from './components/Home';
import { Result } from './components/Result';
import { Progress } from './components/Progress';
import { LogIn, User as UserIcon, Activity } from 'lucide-react';
import { Button } from './components/ui/button';

export type QuestionData = {
  id: string;
  text: string;
  options: string[];
  votes: Record<string, number>;
  totalVotes: number;
  dateActive: string;
};

export type UserData = {
  displayName: string;
  photoURL: string;
  streak: number;
  lastAnswerDate: string;
  totalAnswered: number;
  accuracyScore: number;
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [question, setQuestion] = useState<QuestionData | null>(null);
  const [loadingQuestion, setLoadingQuestion] = useState(true);
  const [userAnswer, setUserAnswer] = useState<number | null>(null);
  const [view, setView] = useState<'home' | 'progress'>('home');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Update the current time every minute to check if we rolled over to a new 3-hour bucket
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const todayStr = format(currentTime, 'yyyy-MM-dd');
  const bucketHour = Math.floor(currentTime.getHours() / 3) * 3;
  const currentQuestionId = `${todayStr}-${bucketHour.toString().padStart(2, '0')}`;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Fetch or create user profile
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUserData(userSnap.data() as UserData);
        } else {
          const newUserData: UserData = {
            displayName: currentUser.displayName || 'Anonymous',
            photoURL: currentUser.photoURL || '',
            streak: 0,
            lastAnswerDate: '',
            totalAnswered: 0,
            accuracyScore: 0,
          };
          await setDoc(userRef, newUserData);
          setUserData(newUserData);
        }
      } else {
        setUserData(null);
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchDailyQuestion = async () => {
      setLoadingQuestion(true);
      try {
        const qRef = doc(db, 'questions', currentQuestionId);
        const qSnap = await getDoc(qRef);
        
        if (!qSnap.exists()) {
          // Create today's question if it doesn't exist
          const preloaded = getQuestionForDate(currentQuestionId);
          const initialVotes: Record<string, number> = {};
          preloaded.options.forEach((_, i) => initialVotes[i.toString()] = 0);
          
          const newQuestion: QuestionData = {
            id: currentQuestionId,
            text: preloaded.text,
            options: preloaded.options,
            votes: initialVotes,
            totalVotes: 0,
            dateActive: currentQuestionId
          };
          
          // Only create if authenticated to respect rules
          if (auth.currentUser) {
            await setDoc(qRef, newQuestion);
            setQuestion(newQuestion);
          } else {
            // If not authenticated, just set it in state (can't vote anyway)
            setQuestion(newQuestion);
          }
        } else {
          setQuestion({ id: qSnap.id, ...qSnap.data() } as QuestionData);
        }
      } catch (error) {
        console.error("Error fetching question:", error);
      } finally {
        setLoadingQuestion(false);
      }
    };

    fetchDailyQuestion();
  }, [currentQuestionId, user]);

  // Listen to real-time updates for the question
  useEffect(() => {
    if (!question?.id) return;
    const unsubscribe = onSnapshot(doc(db, 'questions', question.id), (doc) => {
      if (doc.exists()) {
        setQuestion({ id: doc.id, ...doc.data() } as QuestionData);
      }
    });
    return () => unsubscribe();
  }, [question?.id]);

  // Check if user has already answered today
  useEffect(() => {
    const checkAnswer = async () => {
      if (!user || !question) {
        setUserAnswer(null);
        return;
      }
      const answerId = `${user.uid}_${question.id}`;
      const answerRef = doc(db, 'answers', answerId);
      const answerSnap = await getDoc(answerRef);
      if (answerSnap.exists()) {
        setUserAnswer(answerSnap.data().selectedOptionIndex);
      } else {
        setUserAnswer(null);
      }
    };
    checkAnswer();
  }, [user, question]);

  const handleVote = async (optionIndex: number) => {
    if (!user || !question || userAnswer !== null) return;
    
    const answerId = `${user.uid}_${question.id}`;
    const answerRef = doc(db, 'answers', answerId);
    const questionRef = doc(db, 'questions', question.id);
    const userRef = doc(db, 'users', user.uid);

    try {
      // Optimistic update
      setUserAnswer(optionIndex);

      await runTransaction(db, async (transaction) => {
        const qDoc = await transaction.get(questionRef);
        if (!qDoc.exists()) throw new Error("Question does not exist!");
        
        const qData = qDoc.data() as QuestionData;
        const currentVotes = qData.votes[optionIndex.toString()] || 0;
        
        // Create answer
        transaction.set(answerRef, {
          userId: user.uid,
          questionId: question.id,
          selectedOptionIndex: optionIndex,
          timestamp: new Date().toISOString()
        });

        // Update question votes
        transaction.update(questionRef, {
          [`votes.${optionIndex}`]: currentVotes + 1,
          totalVotes: qData.totalVotes + 1
        });

        // Update user streak and stats
        if (userData) {
          const lastDate = userData.lastAnswerDate;
          let newStreak = userData.streak;
          
          if (lastDate) {
            const lastDateObj = new Date(lastDate);
            const todayObj = new Date(todayStr);
            const diffTime = Math.abs(todayObj.getTime() - lastDateObj.getTime());
            const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 1) {
              newStreak += 1;
            } else if (diffDays > 1) {
              newStreak = 1;
            }
          } else {
            newStreak = 1;
          }

          transaction.update(userRef, {
            streak: newStreak,
            lastAnswerDate: todayStr,
            totalAnswered: userData.totalAnswered + 1
          });
        }
      });
    } catch (error) {
      console.error("Transaction failed: ", error);
      setUserAnswer(null); // Revert optimistic update
    }
  };

  if (loadingAuth || loadingQuestion) {
    return <Splash />;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full space-y-8 text-center">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">Global Guess</h1>
            <p className="text-zinc-400 text-lg">Think like the world.</p>
          </div>
          <div className="bg-zinc-900/50 p-8 rounded-3xl border border-zinc-800/50 backdrop-blur-sm">
            <p className="text-zinc-300 mb-6">Sign in to join the daily social prediction game.</p>
            <Button size="lg" className="w-full" onClick={signInWithGoogle}>
              <UserIcon className="mr-2 h-5 w-5" />
              Continue with Google
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-10">
        <h1 className="text-xl font-bold tracking-tight cursor-pointer" onClick={() => setView('home')}>
          Global Guess
        </h1>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setView('progress')}>
            <Activity className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={logOut}>
            <LogIn className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-w-md w-full mx-auto p-4">
        {view === 'progress' ? (
          <Progress userData={userData} />
        ) : userAnswer !== null && question ? (
          <Result question={question} userAnswer={userAnswer} />
        ) : question ? (
          <Home question={question} onVote={handleVote} />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-zinc-500">No question available today.</p>
          </div>
        )}
      </main>
    </div>
  );
}
