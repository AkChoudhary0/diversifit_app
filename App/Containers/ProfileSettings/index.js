import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import ProfileActionList from '../ProfileActionList'
import ProfileEditAccountInfo from '../ProfileEditAccountInfo'
import ProfileCalendar from '../ProfileCalendar'
import ProfilePassword from '../ProfilePassword'
import ProfilePaymentInfo from '../ProfilePaymentInfo'
import ProfileCharges from '../ProfileCharges'
import ProfileOrders from '../ProfileOrders'
import ProfilePushNotifications from '../ProfilePushNotifications'

const Stack = createStackNavigator()

function ProfileSettingsStack() {
  return (
    <Stack.Navigator
      initialRouteName='ProfileActionList'
      header={{
        back: 'back'
      }}
    >
      <Stack.Screen
        name='ProfileActionList'
        component={ProfileActionList}
        options={{
          title: 'Profile Settings',
        }}
      />
      <Stack.Screen
        name='ProfileEditAccountInfo'
        component={ProfileEditAccountInfo}
        options={{
          title: 'Account Info',
        }}
      />
      <Stack.Screen
        name='ProfileCalendar'
        component={ProfileCalendar}
        options={{
          title: 'Calendar',
        }}
      />
      <Stack.Screen
        name='ProfilePassword'
        component={ProfilePassword}
        options={{
          title: 'Password',
        }}
      />
      <Stack.Screen
        name='ProfilePaymentInfo'
        component={ProfilePaymentInfo}
        options={{
          title: 'Payment Info',
        }}
      />
      <Stack.Screen
        name='ProfileCharges'
        component={ProfileCharges}
        options={{
          title: 'Charges',
        }}
      />
      <Stack.Screen
        name='ProfileOrders'
        component={ProfileOrders}
        options={{
          title: 'Orders',
        }}
      />
      <Stack.Screen
        name='ProfilePushNotifications'
        component={ProfilePushNotifications}
        options={{
          title: 'Push Notifications',
          lazy: true,
        }}
      />
    </Stack.Navigator>
  )
}

export default ProfileSettingsStack;
