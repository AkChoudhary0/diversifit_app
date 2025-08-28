import React from 'react';
import { View } from 'react-native'
import { createStackNavigator } from '@react-navigation/stack';

import SocialPostListWrapper from '../SocialPostListWrapper'
import SocialPostDetail from '../SocialPostDetail'
import SocialPostCreate from '../SocialPostCreate'
import WorkoutProfileScreen from '../WorkoutProfileScreen'
import WorkoutDetail from '../WorkoutDetail'
import MemberDirectory from '../MemberDirectory'
import { colors } from '../../Constants';
import Constants from 'expo-constants';

const Stack = createStackNavigator()

function _SocialPostListWrapper (props) {
  return (
    <View
      style={{
        backgroundColor: colors.brandPrimary,
        flex: 1,
        paddingTop: Constants.statusBarHeight,
      }}
    >
      <SocialPostListWrapper
        {...props}
      />
    </View>
  )
}

function _SocialPostCreate (props) {
  return (
    <SocialPostCreate
      {...props}
      market_id={props.route.params.market}
    />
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
function _WorkoutDetail(props) {
  return (
    <WorkoutDetail
      {...props}
      workout_id={props.route.params.workout_id}
    />
  )
}

function SocialStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name='SocialPostListWrapper'
        component={_SocialPostListWrapper}
        options={({ navigation }) => ({
          headerShown: false,
        })}
      />
      <Stack.Screen
        name='SocialPostDetail'
        component={SocialPostDetail}
        options={({ navigation }) => ({
          headerTitle: 'Back',
        })}
        path='feed/:social_post_id'
      />
      <Stack.Screen
        name='SocialPostCreate'
        component={_SocialPostCreate}
        options={({ navigation }) => ({
          headerTitle: 'Back',
        })}
      />
      <Stack.Screen
        name='WorkoutProfileScreen'
        component={_WorkoutProfileScreen}
        options={({ navigation }) => ({
          headerTitle: 'Back',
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
        name='MemberDirectory'
        component={MemberDirectory}
        options={({ navigation }) => ({
          headerTitle: 'Member Directory',
        })}
      />
    </Stack.Navigator>
  )
}

export default SocialStack;
