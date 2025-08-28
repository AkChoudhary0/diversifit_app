import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import WorkoutListWrapperNew from '../WorkoutListWrapperNew'
import WorkoutDetail from '../WorkoutDetail'
import WorkoutHoursOfOperationDetail from '../WorkoutHoursOfOperationDetail'
import WorkoutProfileScreen from '../WorkoutProfileScreen'

const Stack = createStackNavigator()

function _WorkoutDetail(props) {
  return (
    <WorkoutDetail
      {...props}
      workout_id={props.route.params.workout_id}
    />
  )
}

function _WorkoutProfileScreen(props) {
  return (
    <WorkoutProfileScreen
      {...props}
      member={props.route.params.member}
    />
  )
}

function WorkoutFinderStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name='WorkoutListWrapperNew'
        component={WorkoutListWrapperNew}
        options={({ navigation }) => ({
          headerShown: false,
        })}
      />
      <Stack.Screen
        name='WorkoutDetail'
        component={_WorkoutDetail}
        options={({ navigation }) => ({
          headerTitle: (
            navigation &&
            navigation.state &&
            navigation.state.params &&
            navigation.state.params.workout &&
            navigation.state.params.workout.name
          ) ? navigation.state.params.workout.name : 'Workout',
        })}
        path='workouts/:workout_id'
      />
      <Stack.Screen
        name='WorkoutHoursOfOperationDetail'
        component={WorkoutHoursOfOperationDetail}
        options={({ navigation }) => ({
          headerTitle: navigation.state.params.gym.name,
        })}
      />
      <Stack.Screen
        name='WorkoutProfileScreen'
        component={_WorkoutProfileScreen}
        options={({ navigation }) => ({
          headerTitle: 'Back to Workout',
        })}
      />
    </Stack.Navigator>
  )
}

export default WorkoutFinderStack;
