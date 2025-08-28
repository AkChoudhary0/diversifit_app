import React from 'react';
import { View } from 'react-native'
import { createStackNavigator } from '@react-navigation/stack';

import Constants from 'expo-constants'
import { colors } from '../../Constants';

import ProfileDetailCurrentMember from '../ProfileDetailCurrentMember'
import ProfileSettings from '../ProfileSettings'
import WorkoutDetail from '../WorkoutDetail'
import WorkoutProfileScreen from '../WorkoutProfileScreen'

function _WorkoutDetail(props) {
  return (
    <WorkoutDetail
      {...props}
      workout_id={props.route.params.workout_id}
    />
  )
}

function _ProfileDetailCurrentMember(props) {
  return (
    <View
      style={{
        backgroundColor: colors.brandPrimary,
        flex: 1,
        paddingTop: Constants.statusBarHeight,
      }}
    >
      <ProfileDetailCurrentMember
        {...props}
      />
    </View>
  )
}

function _WorkoutProfileScreen (props) {
  return (
    <WorkoutProfileScreen
      {...props}
      member={props.route.params.member}
    />
  )
}

const Stack = createStackNavigator();

function ProfileStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name='ProfileDetailCurrentMember'
        component={_ProfileDetailCurrentMember}
        options={{
          headerShown: false,
        }}
        route='profile'
      />
      <Stack.Screen
        name='WorkoutDetail'
        component={_WorkoutDetail}
        options={{
          headerTitle: 'Back to Profile',
        }}
        route='workouts/:workout_id'
      />
      <Stack.Screen
        name='WorkoutProfileScreen'
        component={_WorkoutProfileScreen}
        options={{
          headerTitle: 'Back to Workout',
        }}
      />
      <Stack.Screen
        name='ProfileSettings'
        component={ProfileSettings}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}

export default ProfileStack;
