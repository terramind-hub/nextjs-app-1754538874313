'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/sidebar'
import { Dashboard } from '@/components/dashboard'
import { Workouts } from '@/components/workouts'
import { Progress } from '@/components/progress'
import { Profile } from '@/components/profile'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { UserProfile, Workout, Exercise } from '@/types/fitness'

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [userProfile, setUserProfile] = useLocalStorage<UserProfile | null>('userProfile', null)
  const [workouts, setWorkouts] = useLocalStorage<Workout[]>('workouts', [])
  const [exercises, setExercises] = useLocalStorage<Exercise[]>('exercises', [
    { id: '1', name: 'Push-ups', category: 'Chest', muscleGroups: ['Chest', 'Triceps'] },
    { id: '2', name: 'Squats', category: 'Legs', muscleGroups: ['Quadriceps', 'Glutes'] },
    { id: '3', name: 'Pull-ups', category: 'Back', muscleGroups: ['Lats', 'Biceps'] },
    { id: '4', name: 'Plank', category: 'Core', muscleGroups: ['Core'] },
    { id: '5', name: 'Deadlift', category: 'Back', muscleGroups: ['Back', 'Hamstrings'] },
    { id: '6', name: 'Bench Press', category: 'Chest', muscleGroups: ['Chest', 'Triceps'] },
  ])

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard workouts={workouts} userProfile={userProfile} />
      case 'workouts':
        return <Workouts workouts={workouts} setWorkouts={setWorkouts} exercises={exercises} />
      case 'progress':
        return <Progress workouts={workouts} userProfile={userProfile} />
      case 'profile':
        return <Profile userProfile={userProfile} setUserProfile={setUserProfile} />
      default:
        return <Dashboard workouts={workouts} userProfile={userProfile} />
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 overflow-auto">
        {renderContent()}
      </main>
    </div>
  )
}