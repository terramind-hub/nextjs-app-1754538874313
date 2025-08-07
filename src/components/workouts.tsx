'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Calendar, Clock, Flame } from 'lucide-react'
import { WorkoutDialog } from '@/components/workout-dialog'
import { Workout, Exercise } from '@/types/fitness'
import { format } from 'date-fns'

interface WorkoutsProps {
  workouts: Workout[]
  setWorkouts: (workouts: Workout[]) => void
  exercises: Exercise[]
}

export function Workouts({ workouts, setWorkouts, exercises }: WorkoutsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null)

  const handleAddWorkout = (workout: Workout) => {
    setWorkouts([workout, ...workouts])
    setIsDialogOpen(false)
  }

  const handleEditWorkout = (workout: Workout) => {
    setEditingWorkout(workout)
    setIsDialogOpen(true)
  }

  const handleUpdateWorkout = (updatedWorkout: Workout) => {
    setWorkouts(workouts.map(w => w.id === updatedWorkout.id ? updatedWorkout : w))
    setIsDialogOpen(false)
    setEditingWorkout(null)
  }

  const handleDeleteWorkout = (workoutId: string) => {
    setWorkouts(workouts.filter(w => w.id !== workoutId))
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Workouts</h1>
          <p className="text-muted-foreground">Track and manage your workout sessions</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Workout
        </Button>
      </div>

      {/* Exercise Library */}
      <Card>
        <CardHeader>
          <CardTitle>Exercise Library</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {exercises.map((exercise) => (
              <div key={exercise.id} className="p-4 border rounded-lg">
                <h4 className="font-medium">{exercise.name}</h4>
                <p className="text-sm text-muted-foreground">{exercise.category}</p>
                <div className="mt-2">
                  <div className="flex flex-wrap gap-1">
                    {exercise.muscleGroups.map((muscle) => (
                      <span
                        key={muscle}
                        className="px-2 py-1 text-xs bg-secondary text-secondary-foreground rounded"
                      >
                        {muscle}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Workout History */}
      <Card>
        <CardHeader>
          <CardTitle>Workout History</CardTitle>
        </CardHeader>
        <CardContent>
          {workouts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No workouts recorded yet</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Workout
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {workouts.map((workout) => (
                <div key={workout.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-lg">{workout.name}</h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(workout.date), 'MMM dd, yyyy')}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {workout.duration} min
                        </div>
                        {workout.caloriesBurned && (
                          <div className="flex items-center gap-1">
                            <Flame className="h-4 w-4" />
                            {workout.caloriesBurned} cal
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditWorkout(workout)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteWorkout(workout.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {workout.exercises.map((exercise, index) => (
                      <div key={index} className="bg-muted p-3 rounded">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{exercise.name}</span>
                          <span className="text-sm text-muted-foreground">
                            {exercise.sets} sets × {exercise.reps} reps
                            {exercise.weight && ` @ ${exercise.weight}kg`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <WorkoutDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSave={editingWorkout ? handleUpdateWorkout : handleAddWorkout}
        exercises={exercises}
        editingWorkout={editingWorkout}
      />
    </div>
  )
}