import React from 'react';
import { View } from 'react-native'
import { createStackNavigator } from '@react-navigation/stack';

import Constants from 'expo-constants'

import StoreItemListWrapper from '../StoreItemListWrapper'
import StoreItemDetail from '../StoreItemDetail'
import { colors } from '../../Constants';

const Stack = createStackNavigator()

function _StoreItemListWrapper(props) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.brandPrimary,
        paddingTop: Constants.statusBarHeight,
      }}
    >
      <StoreItemListWrapper
        {...props}
      />
    </View>
  )
}

function _StoreItemDetail(props) {
  return (
    <StoreItemDetail
      {...props}
      store_item_id={props.route.params.store_item_id}
    />
  )
}

function StoreStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name='StoreItemListWrapper'
        component={_StoreItemListWrapper}
        options={({ navigation }) => ({
          headerShown: false,
        })}
      />
      <Stack.Screen
        name='StoreItemDetail'
        component={_StoreItemDetail}
        options={({ navigation }) => ({
          title: 'Back',
        })}
        path='store/:store_item_id'
      />
    </Stack.Navigator>
  )
}

export default StoreStack;
