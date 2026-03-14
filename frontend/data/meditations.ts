export interface MeditationSession {
  id: string;
  title: string;
  description: string;
  durationSeconds: number;
  category: string;
  color: string;
  bgColor: string;
  emoji: string;
  instructions: string[];
}

export const MEDITATIONS: MeditationSession[] = [
  {
    id: 'm1',
    title: '5-Min Breathing',
    description: 'Calm your mind with focused breathing. Perfect for stress relief anytime.',
    durationSeconds: 300,
    category: 'Breathing',
    color: '#34D399',
    bgColor: '#ECFDF5',
    emoji: '🌬️',
    instructions: [
      'Find a comfortable seated position and close your eyes',
      'Relax your shoulders and unclench your jaw',
      'Breathe in slowly through your nose for 4 counts',
      'Hold your breath gently for 4 counts',
      'Breathe out slowly through your mouth for 6 counts',
      'Repeat this cycle and let all thoughts drift away',
    ],
  },
  {
    id: 'm2',
    title: '10-Min Mindfulness',
    description: 'Full body awareness meditation to stay present and grounded.',
    durationSeconds: 600,
    category: 'Mindfulness',
    color: '#60A5FA',
    bgColor: '#EFF6FF',
    emoji: '🧘',
    instructions: [
      'Sit comfortably with eyes closed and spine tall',
      'Take three deep cleansing breaths to settle in',
      'Slowly scan your body from the top of your head downward',
      'Notice any areas of tension and consciously release them',
      'Observe thoughts and feelings without judgment',
      'Gently return your focus to your breath when the mind wanders',
    ],
  },
  {
    id: 'm3',
    title: 'Stress Relief',
    description: 'Release tension and anxiety with this powerful calming session.',
    durationSeconds: 900,
    category: 'Stress Relief',
    color: '#A78BFA',
    bgColor: '#F5F3FF',
    emoji: '🌊',
    instructions: [
      'Lie down or sit in a very comfortable position',
      'Take 3 long, deep cleansing breaths to begin',
      'Tense each muscle group for 5 seconds, then release completely',
      'Visualize a peaceful place — a beach, forest, or mountain',
      'With each exhale, imagine releasing all your worries',
      'Rest in complete stillness and let peace wash over you',
    ],
  },
  {
    id: 'm4',
    title: 'Sleep Meditation',
    description: 'Deep relaxation to help you drift into peaceful, restful sleep.',
    durationSeconds: 1200,
    category: 'Sleep',
    color: '#6366F1',
    bgColor: '#EEF2FF',
    emoji: '🌙',
    instructions: [
      'Lie comfortably in your bed and close your eyes',
      'Take slow, deep breaths and soften every muscle',
      'Starting from your toes, relax each part of your body upward',
      'Imagine floating weightlessly on calm, still water',
      'With every breath, sink deeper into relaxation',
      'Allow yourself to gently drift off into peaceful sleep',
    ],
  },
  {
    id: 'm5',
    title: 'Morning Energy',
    description: 'Energize your mind and body for a powerful, productive day.',
    durationSeconds: 420,
    category: 'Energy',
    color: '#FBBF24',
    bgColor: '#FFFBEB',
    emoji: '☀️',
    instructions: [
      'Sit up straight, roll your shoulders back and take a big breath',
      'Take 5 energizing deep breaths, breathing in positivity',
      'Set one clear, positive intention for your day ahead',
      'Visualize yourself achieving your most important goal today',
      'Feel genuine gratitude for this new day and opportunity',
      'Open your eyes feeling refreshed, energized, and ready!',
    ],
  },
  {
    id: 'm6',
    title: 'Focus & Clarity',
    description: 'Sharpen your concentration and achieve crystal-clear mental clarity.',
    durationSeconds: 480,
    category: 'Focus',
    color: '#FB7185',
    bgColor: '#FFF1F2',
    emoji: '🎯',
    instructions: [
      'Sit upright with a tall spine and strong core',
      'Fix your soft gaze on a single point in front of you',
      'Take slow, rhythmic breaths — 4 in, 4 out',
      'With each inhale, invite clarity and sharp focus',
      'With each exhale, release all distractions and noise',
      'Stay completely present — your mind is sharp and clear',
    ],
  },
];
