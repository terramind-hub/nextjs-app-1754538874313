'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { CalendarDays, Target, TrendingUp, Zap } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Workout, UserProfile } from '@/types/fitness'
import { format, subDays, startOfWeek, endOfWeek } from 'date-fns'

interface DashboardProps {
  workouts: Workout[]
  userProfile: UserProfile | null
}

export function Dashboard({ workouts, userProfile }: DashboardProps) {
  const today = new Date()
  const thisWeek = workouts.filter(w => {
    const workoutDate = new Date(w.date)
    return workoutDate >= startOfWeek(today) && workoutDate <= endOfWeek(today)
  })
  
  const thisMonth = workouts.filter(w => {
    const workoutDate = new Date(w.date)
    return workoutDate.getMonth() === today.getMonth() && workoutDate.getFullYear() === today.getFullYear()
  })

  const totalCaloriesBurned = thisWeek.reduce((sum, workout) => sum + (workout.caloriesBurned || 0), 0)
  const totalWorkoutTime = thisWeek.reduce((sum, workout) => sum + workout.duration, 0)
  const weeklyGoal = userProfile?.weeklyWorkoutGoal || 5
  const weeklyProgress = (thisWeek.length / weeklyGoal) * 100

  // Generate chart data for the last 7 days
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(today, 6 - i)
    const dayWorkouts = workouts.filter(w => 
      format(new Date(w.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    )
    return {
      date: format(date, 'MMM dd'),
      workouts: dayWorkouts.length,
      calories: dayWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0)
    }
  })

  const stats = [
    {
      title: 'This Week',
      value: thisWeek.length,
      subtitle: 'Workouts',
      icon: CalendarDays,
      color: 'text-blue-600'
    },
    {
      title: 'Calories Burned',
      value: totalCaloriesBurned,
      subtitle: 'This week',
      icon: Zap,
      color: 'text-orange-600'
    },
    {
      title: 'Total Time',
      value: `${Math.floor(totalWorkoutTime / 60)}h ${totalWorkoutTime % 60}m`,
      subtitle: 'This week',
      icon: TrendingUp,
      color: 'text-green-600'
    },
    {
      title: 'Monthly Total',
      value: thisMonth.length,
      subtitle: 'Workouts',
      icon: Target,
      color: 'text-purple-600'
    }
  ]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's your fitness overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Weekly Goal Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Goal Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{thisWeek.length} of {weeklyGoal} workouts</span>
              <span>{Math.round(weeklyProgress)}%</span>
            </div>
            <Progress value={weeklyProgress} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle>7-Day Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="workouts" 
                stroke="#8884d8" 
                strokeWidth={2}
                name="Workouts"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Workouts */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Workouts</CardTitle>
        </CardHeader>
        <CardContent>
          {workouts.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No workouts yet. Start your fitness journey!
            </p>
          ) : (
            <div className="space-y-3">
              {workouts.slice(0, 5).map((workout) => (
                <div key={workout.id} className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{workout.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(workout.date), 'MMM dd, yyyy')} • {workout.duration} min
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{workout.exercises.length} exercises</p>
                    {workout.caloriesBurned && (
                      <p className="text-xs text-muted-foreground">{workout.caloriesBurned} cal</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}