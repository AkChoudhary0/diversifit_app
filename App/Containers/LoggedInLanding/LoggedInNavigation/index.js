import React from 'react';
import Icon from 'react-native-vector-icons/FontAwesome'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'

import ProfileLanding from '../../ProfileLanding';
import SocialLanding from '../../SocialLanding';
import StoreLanding from '../../StoreLanding';
import WorkoutFinder from '../../WorkoutFinder';

import { colors } from '../../../Constants'

const LoggedInNavigation = ({
  showAppStore,
}) => {
  const tabBarIcon = (routeName) => ({ color, size }) => {
    let iconName;
    switch (routeName) {
      case 'Home':
        iconName = `calendar`;
        break;
      case 'Community':
        iconName = `users`;
        break;
      case 'Store':
        iconName = `shopping-cart`;
        break;
      case 'Profile':
        iconName = `user-circle`;
        break;
    }
    // You can return any component that you like here! We usually use an
    // icon component from react-native-vector-icons
    return <Icon name={iconName} size={size} color={color} />;
  }

  const tabs = {
    Home:       {
      screen: WorkoutFinder,
      navigationOptions: () => ({
        tabBarLabel: 'Home',
        tabBarIcon: tabBarIcon('Home'),
        headerShown: false,
      }),
      path: 'home',
    },
    diversiFIT: {
      screen: SocialLanding,
      navigationOptions: () => ({
        tabBarLabel: 'Community',
        tabBarIcon: tabBarIcon('Community'),
        headerShown: false,
      }),
      path: 'community',
    },
    Profile:    {
      screen: ProfileLanding,
      navigationOptions: () => ({
        tabBarLabel: 'Profile',
        tabBarIcon: tabBarIcon('Profile'),
        headerShown: false,
      }),
      path: 'profile',
    },
  }
  let order = [
    'Home',
    'diversiFIT',
    'Profile',
  ]
  if (showAppStore === true) {
    tabs.Store = {
      screen: StoreLanding,
      navigationOptions: () => ({
        tabBarLabel: 'Store',
        tabBarIcon: tabBarIcon('Store'),
        headerShown: false,
      }),
      path: 'store',
    }
    order = [
      'Home',
      'diversiFIT',
      'Store',
      'Profile',
    ]
  }
  const Tab = createBottomTabNavigator()
  return (
    <Tab.Navigator
      initialRouteName='Home'
      screenOptions={{
        activeTintColor: colors.brandLight,
        inactiveTintColor: colors.brandGray,
        activeBackgroundColor: colors.brandPrimary,
        tabBarLabelStyle: {
          fontSize: 12,
        }
      }}
    >
      {
        order.map((item) => {
          const tab = tabs[item]
          return (
            <Tab.Screen
              key={tab.path}
              name={item}
              component={tab.screen}
              options={tab.navigationOptions}
            />
          )
        })
      }

    </Tab.Navigator>
  )
}

export default LoggedInNavigation
