'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { UserProfile } from '@/types/fitness'
import { useToast } from '@/hooks/use-toast'
import { Calculator } from 'lucide-react'

interface ProfileProps {
  userProfile: UserProfile | null
  setUserProfile: (profile: UserProfile) => void
}

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  age: z.number().min(1, 'Age must be positive'),
  weight: z.number().min(1, 'Weight must be positive'),
  height: z.number().min(1, 'Height must be positive'),
  targetWeight: z.number().min(1, 'Target weight must be positive').optional(),
  weeklyWorkoutGoal: z.number().min(1, 'Weekly goal must be at least 1'),
  monthlyWorkoutGoal: z.number().min(1, 'Monthly goal must be at least 1'),
})

type ProfileFormData = z.infer<typeof profileSchema>

export function Profile({ userProfile, setUserProfile }: ProfileProps) {
  const { toast } = useToast()
  const [bmiHeight, setBmiHeight] = useState('')
  const [bmiWeight, setBmiWeight] = useState('')
  const [bmiResult, setBmiResult] = useState<number | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: userProfile || {
      name: '',
      age: 25,
      weight: 70,
      height: 170,
      weeklyWorkoutGoal: 3,
      monthlyWorkoutGoal: 12,
    }
  })

  const onSubmit = (data: ProfileFormData) => {
    const profile: UserProfile = {
      ...data,
      startingWeight: userProfile?.startingWeight || data.weight,
    }
    setUserProfile(profile)
    toast({
      title: 'Profile updated',
      description: 'Your profile has been saved successfully.',
    })
  }

  const calculateBMI = () => {
    const height = parseFloat(bmiHeight)
    const weight = parseFloat(bmiWeight)
    
    if (height > 0 && weight > 0) {
      const heightInMeters = height / 100
      const bmi = weight / (heightInMeters * heightInMeters)
      setBmiResult(bmi)
    }
  }

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { category: 'Underweight', color: 'text-blue-600' }
    if (bmi < 25) return { category: 'Normal weight', color: 'text-green-600' }
    if (bmi < 30) return { category: 'Overweight', color: 'text-yellow-600' }
    return { category: 'Obese', color: 'text-red-600' }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground">Manage your personal information and fitness goals</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="calculator">BMI Calculator</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      {...register('name')}
                      placeholder="Your name"
                    />
                    {errors.name && (
                      <p className="text-sm text-destructive">{errors.name.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      {...register('age', { valueAsNumber: true })}
                      placeholder="25"
                    />
                    {errors.age && (
                      <p className="text-sm text-destructive">{errors.age.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      step="0.1"
                      {...register('weight', { valueAsNumber: true })}
                      placeholder="70"
                    />
                    {errors.weight && (
                      <p className="text-sm text-destructive">{errors.weight.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="height">Height (cm)</Label>
                    <Input
                      id="height"
                      type="number"
                      {...register('height', { valueAsNumber: true })}
                      placeholder="170"
                    />
                    {errors.height && (
                      <p className="text-sm text-destructive">{errors.height.message}</p>
                    )}
                  </div>
                </div>
                
                <Button type="submit">Save Profile</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals">
          <Card>
            <CardHeader>
              <CardTitle>Fitness Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="targetWeight">Target Weight (kg)</Label>
                    <Input
                      id="targetWeight"
                      type="number"
                      step="0.1"
                      {...register('targetWeight', { valueAsNumber: true })}
                      placeholder="65"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="weeklyWorkoutGoal">Weekly Workout Goal</Label>
                    <Input
                      id="weeklyWorkoutGoal"
                      type="number"
                      {...register('weeklyWorkoutGoal', { valueAsNumber: true })}
                      placeholder="3"
                    />
                    {errors.weeklyWorkoutGoal && (
                      <p className="text-sm text-destructive">{errors.weeklyWorkoutGoal.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="monthlyWorkoutGoal">Monthly Workout Goal</Label>
                    <Input
                      id="monthlyWorkoutGoal"
                      type="number"
                      {...register('monthlyWorkoutGoal', { valueAsNumber: true })}
                      placeholder="12"
                    />
                    {errors.monthlyWorkoutGoal && (
                      <p className="text-sm text-destructive">{errors.monthlyWorkoutGoal.message}</p>
                    )}
                  </div>
                </div>
                
                <Button type="submit">Save Goals</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calculator">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                BMI Calculator
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bmiHeight">Height (cm)</Label>
                    <Input
                      id="bmiHeight"
                      type="number"
                      value={bmiHeight}
                      onChange={(e) => setBmiHeight(e.target.value)}
                      placeholder="170"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="bmiWeight">Weight (kg)</Label>
                    <Input
                      id="bmiWeight"
                      type="number"
                      step="0.1"
                      value={bmiWeight}
                      onChange={(e) => setBmiWeight(e.target.value)}
                      placeholder="70"
                    />
                  </div>
                </div>
                
                <Button onClick={calculateBMI}>Calculate BMI</Button>
                
                {bmiResult && (
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-semibold mb-2">BMI Result</h3>
                    <p className="text-2xl font-bold">{bmiResult.toFixed(1)}</p>
                    <p className={`text-sm ${getBMICategory(bmiResult).color}`}>
                      {getBMICategory(bmiResult).category}
                    </p>
                    
                    <div className="mt-4 text-sm text-muted-foreground">
                      <p><strong>BMI Categories:</strong></p>
                      <ul className="mt-1 space-y-1">
                        <li>Underweight: Below 18.5</li>
                        <li>Normal weight: 18.5-24.9</li>
                        <li>Overweight: 25-29.9</li>
                        <li>Obese: 30 and above</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}