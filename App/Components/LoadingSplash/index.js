import React from 'react'
import { View, Text, Image, ActivityIndicator } from 'react-native'

import { colors } from '../../Constants';

const LoadingSplashContent = () => {
  return (
    <React.Fragment>
      <View
        style={{
          height: 100,
          flexDirection: 'row',
        }}
      >
        <Image
          resizeMode='contain'
          style={{
            flex:1,
            width:null,
            height:null}}
          source={require('../../Assets/app-icon.png')}
        />
      </View>
      <ActivityIndicator size='large' color={colors.brandGray} />
    </React.Fragment>
  )
}

const LoadingSplash = () => (
  <View
    style={{
      backgroundColor: colors.brandWhite,
      flex: 1,
      justifyContent: 'center',
    }}
  >
    <LoadingSplashContent />
  </View>
)

export default LoadingSplash

export { LoadingSplashContent }
