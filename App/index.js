import React from 'react'
import { NavigationContainer, StackActions } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import App from './App'

import { DeploymentApp } from './Contexts/Deployment'

function _DeploymentApp(props) {
  return (
    <DeploymentApp>
      <App {...props} />
    </DeploymentApp>
  )
}

const Stack = createNativeStackNavigator()

function _App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="App" component={_DeploymentApp} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}

export default _App