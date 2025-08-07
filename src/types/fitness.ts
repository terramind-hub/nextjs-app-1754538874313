export interface UserProfile {
  name: string
  age: number
  weight: number
  height: number
  targetWeight?: number
  startingWeight?: number
  weeklyWorkoutGoal: number
  monthlyWorkoutGoal: number
}

export interface Exercise {
  id: string
  name: string
  category: string
  muscleGroups: string[]
}

export interface WorkoutExercise {
  name: string
  sets: number
  reps: number
  weight?: number
}

export interface Workout {
  id: string
  name: string
  date: string
  duration: number // in minutes
  caloriesBurned?: number
  exercises: WorkoutExercise[]
}

export interface Goal {
  id: string
  title: string
  description: string
  targetValue: number
  currentValue: number
  unit: string
  deadline?: string
  achieved: boolean
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlockedAt?: string
  progress: number
  maxProgress: number
}