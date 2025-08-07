'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Trash2 } from 'lucide-react'
import { Workout, Exercise, WorkoutExercise } from '@/types/fitness'
import { useToast } from '@/hooks/use-toast'

interface WorkoutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (workout: Workout) => void
  exercises: Exercise[]
  editingWorkout?: Workout | null
}

export function WorkoutDialog({ 
  open, 
  onOpenChange, 
  onSave, 
  exercises, 
  editingWorkout 
}: WorkoutDialogProps) {
  const { toast } = useToast()
  const [workoutName, setWorkoutName] = useState('')
  const [workoutDate, setWorkoutDate] = useState('')
  const [duration, setDuration] = useState('')
  const [caloriesBurned, setCaloriesBurned] = useState('')
  const [workoutExercises, setWorkoutExercises] = useState<WorkoutExercise[]>([])

  useEffect(() => {
    if (editingWorkout) {
      setWorkoutName(editingWorkout.name)
      setWorkoutDate(editingWorkout.date)
      setDuration(editingWorkout.duration.toString())
      setCaloriesBurned(editingWorkout.caloriesBurned?.toString() || '')
      setWorkoutExercises(editingWorkout.exercises)
    } else {
      // Reset form for new workout
      setWorkoutName('')
      setWorkoutDate(new Date().toISOString().split('T')[0])
      setDuration('')
      setCaloriesBurned('')
      setWorkoutExercises([])
    }
  }, [editingWorkout, open])

  const addExercise = () => {
    setWorkoutExercises([...workoutExercises, {
      name: '',
      sets: 1,
      reps: 1,
      weight: undefined
    }])
  }

  const removeExercise = (index: number) => {
    setWorkoutExercises(workoutExercises.filter((_, i) => i !== index))
  }

  const updateExercise = (index: number, field: keyof WorkoutExercise, value: any) => {
    const updated = [...workoutExercises]
    updated[index] = { ...updated[index], [field]: value }
    setWorkoutExercises(updated)
  }

  const handleSave = () => {
    if (!workoutName.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a workout name.',
        variant: 'destructive'
      })
      return
    }

    if (!workoutDate) {
      toast({
        title: 'Error',
        description: 'Please select a date.',
        variant: 'destructive'
      })
      return
    }

    if (!duration || parseInt(duration) <= 0) {
      toast({
        title: 'Error',
        description: 'Please enter a valid duration.',
        variant: 'destructive'
      })
      return
    }

    if (workoutExercises.length === 0) {
      toast({
        title: 'Error',
        description: 'Please add at least one exercise.',
        variant: 'destructive'
      })
      return
    }

    // Validate exercises
    for (let i = 0; i < workoutExercises.length; i++) {
      const exercise = workoutExercises[i]
      if (!exercise.name.trim()) {
        toast({
          title: 'Error',
          description: `Please select an exercise for exercise ${i + 1}.`,
          variant: 'destructive'
        })
        return
      }
    }

    const workout: Workout = {
      id: editingWorkout?.id || Date.now().toString(),
      name: workoutName.trim(),
      date: workoutDate,
      duration: parseInt(duration),
      caloriesBurned: caloriesBurned ? parseInt(caloriesBurned) : undefined,
      exercises: workoutExercises
    }

    onSave(workout)
    toast({
      title: 'Success',
      description: `Workout ${editingWorkout ? 'updated' : 'added'} successfully.`,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingWorkout ? 'Edit Workout' : 'Add New Workout'}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workoutName">Workout Name</Label>
              <Input
                id="workoutName"
                value={workoutName}
                onChange={(e) => setWorkoutName(e.target.value)}
                placeholder="e.g., Upper Body Strength"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="workoutDate">Date</Label>
              <Input
                id="workoutDate"
                type="date"
                value={workoutDate}
                onChange={(e) => setWorkoutDate(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="45"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="calories">Calories Burned (optional)</Label>
              <Input
                id="calories"
                type="number"
                value={caloriesBurned}
                onChange={(e) => setCaloriesBurned(e.target.value)}
                placeholder="300"
              />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label>Exercises</Label>
              <Button type="button" onClick={addExercise} size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Exercise
              </Button>
            </div>
            
            {workoutExercises.map((exercise, index) => (
              <div key={index} className="border rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Exercise {index + 1}</h4>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => removeExercise(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="space-y-2">
                    <Label>Exercise</Label>
                    <Select
                      value={exercise.name}
                      onValueChange={(value) => updateExercise(index, 'name', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select exercise" />
                      </SelectTrigger>
                      <SelectContent>
                        {exercises.map((ex) => (
                          <SelectItem key={ex.id} value={ex.name}>
                            {ex.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Sets</Label>
                    <Input
                      type="number"
                      min="1"
                      value={exercise.sets}
                      onChange={(e) => updateExercise(index, 'sets', parseInt(e.target.value) || 1)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Reps</Label>
                    <Input
                      type="number"
                      min="1"
                      value={exercise.reps}
                      onChange={(e) => updateExercise(index, 'reps', parseInt(e.target.value) || 1)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Weight (kg)</Label>
                    <Input
                      type="number"
                      step="0.5"
                      min="0"
                      value={exercise.weight || ''}
                      onChange={(e) => updateExercise(index, 'weight', e.target.value ? parseFloat(e.target.value) : undefined)}
                      placeholder="Optional"
                    />
                  </div>
                </div>
              </div>
            ))}
            
            {workoutExercises.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>No exercises added yet.</p>
                <p className="text-sm">Click "Add Exercise" to get started.</p>
              </div>
            )}
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editingWorkout ? 'Update' : 'Save'} Workout
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}