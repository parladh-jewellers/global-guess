export const PRELOADED_QUESTIONS = [
  {
    text: "If you could only eat one food for the rest of your life, what would it be?",
    options: ["Pizza", "Tacos", "Sushi", "Burgers"]
  },
  {
    text: "What is the best superpower?",
    options: ["Flight", "Invisibility", "Teleportation", "Mind Reading"]
  },
  {
    text: "Which pet is better?",
    options: ["Dogs", "Cats", "Birds", "Reptiles"]
  },
  {
    text: "What is the best season?",
    options: ["Spring", "Summer", "Autumn", "Winter"]
  },
  {
    text: "Would you rather travel to the past or the future?",
    options: ["The Past", "The Future"]
  },
  {
    text: "What's the most essential app on your phone?",
    options: ["Social Media", "Messages", "Maps", "Music"]
  },
  {
    text: "Coffee or Tea?",
    options: ["Coffee", "Tea", "Neither"]
  },
  {
    text: "Are aliens real?",
    options: ["Yes, definitely", "Maybe", "No way"]
  },
  {
    text: "What's the best movie genre?",
    options: ["Action", "Comedy", "Sci-Fi", "Horror"]
  },
  {
    text: "Early bird or night owl?",
    options: ["Early Bird", "Night Owl"]
  }
];

// Helper to get a deterministic question based on the date
export function getQuestionForDate(dateString: string) {
  // Simple hash of the date string to pick a question
  let hash = 0;
  for (let i = 0; i < dateString.length; i++) {
    hash = dateString.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % PRELOADED_QUESTIONS.length;
  return PRELOADED_QUESTIONS[index];
}
