'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress as ProgressBar } from '@/components/ui/progress'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { Workout, UserProfile } from '@/types/fitness'
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from 'date-fns'
import { TrendingUp, Target, Award, Calendar } from 'lucide-react'

interface ProgressProps {
  workouts: Workout[]
  userProfile: UserProfile | null
}

export function Progress({ workouts, userProfile }: ProgressProps) {
  const today = new Date()
  
  // Monthly workout data for the last 6 months
  const monthlyData = eachMonthOfInterval({
    start: subMonths(today, 5),
    end: today
  }).map(month => {
    const monthWorkouts = workouts.filter(w => {
      const workoutDate = new Date(w.date)
      return workoutDate >= startOfMonth(month) && workoutDate <= endOfMonth(month)
    })
    
    return {
      month: format(month, 'MMM'),
      workouts: monthWorkouts.length,
      calories: monthWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0),
      duration: monthWorkouts.reduce((sum, w) => sum + w.duration, 0)
    }
  })

  // Exercise frequency data
  const exerciseFrequency = workouts.reduce((acc, workout) => {
    workout.exercises.forEach(exercise => {
      acc[exercise.name] = (acc[exercise.name] || 0) + 1
    })
    return acc
  }, {} as Record<string, number>)

  const topExercises = Object.entries(exerciseFrequency)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }))

  // Goals progress
  const currentMonth = workouts.filter(w => {
    const workoutDate = new Date(w.date)
    return workoutDate.getMonth() === today.getMonth() && workoutDate.getFullYear() === today.getFullYear()
  })

  const monthlyGoal = userProfile?.monthlyWorkoutGoal || 20
  const monthlyProgress = (currentMonth.length / monthlyGoal) * 100

  const weightGoal = userProfile?.targetWeight
  const currentWeight = userProfile?.weight
  const weightProgress = weightGoal && currentWeight ? 
    Math.max(0, 100 - Math.abs(currentWeight - weightGoal) / Math.abs(userProfile.startingWeight || currentWeight - weightGoal) * 100) : 0

  const achievements = [
    {
      title: 'First Workout',
      description: 'Complete your first workout',
      achieved: workouts.length > 0,
      icon: Award
    },
    {
      title: 'Consistency',
      description: 'Work out 5 times in a week',
      achieved: false, // You can implement this logic
      icon: Calendar
    },
    {
      title: 'Strength Builder',
      description: 'Complete 50 total workouts',
      achieved: workouts.length >= 50,
      icon: TrendingUp
    },
    {
      title: 'Goal Crusher',
      description: 'Reach your monthly workout goal',
      achieved: currentMonth.length >= monthlyGoal,
      icon: Target
    }
  ]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Progress</h1>
        <p className="text-muted-foreground">Track your fitness journey and achievements</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="charts">Charts</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Total Workouts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{workouts.length}</div>
                <p className="text-xs text-muted-foreground">All time</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">This Month</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{currentMonth.length}</div>
                <p className="text-xs text-muted-foreground">Workouts completed</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Total Calories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {workouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0)}
                </div>
                <p className="text-xs text-muted-foreground">Burned all time</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Top Exercises</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topExercises}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="charts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Workout Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="workouts" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Calories Burned</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="calories" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Workout Goal</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{currentMonth.length} of {monthlyGoal} workouts</span>
                  <span>{Math.round(monthlyProgress)}%</span>
                </div>
                <ProgressBar value={monthlyProgress} className="h-2" />
              </div>
            </CardContent>
          </Card>

          {userProfile?.targetWeight && (
            <Card>
              <CardHeader>
                <CardTitle>Weight Goal</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Current: {userProfile.weight}kg</span>
                    <span>Target: {userProfile.targetWeight}kg</span>
                  </div>
                  <ProgressBar value={weightProgress} className="h-2" />
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((achievement, index) => {
              const Icon = achievement.icon
              return (
                <Card key={index} className={achievement.achieved ? 'border-green-500' : ''}>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Icon className={`h-5 w-5 ${achievement.achieved ? 'text-green-500' : 'text-muted-foreground'}`} />
                      <CardTitle className="text-lg">{achievement.title}</CardTitle>
                      {achievement.achieved && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                          Achieved
                        </span>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{achievement.description}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}