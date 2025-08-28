import React from 'react'

import {
  View,
  Text,
} from 'react-native'

const LoginDisabled = ({
  signOut,
}) => {
  const textAlign = 'center'
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          padding: 20,
        }}
      >
        <Text
          style={{
            fontSize: 18,
            textAlign,
          }}
        >
          Your account has been disabled
        </Text>
        <View
          style={{
            paddingTop: 10,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              textAlign,
            }}
          >
            If you have questions or would like to rejoin diversiFIT, email
          </Text>
        </View>
        <View
          style={{
            paddingTop: 10,
          }}
        >
          <Text
            style={{
              fontSize: 24,
              textAlign,
            }}
          >
            support@diversifit.io
          </Text>
        </View>
        <View
          style={{
            paddingTop: 20,
          }}
        >
          <TouchableOpacity
            onPress={() => signOut()}
          >
            <Text>
              Go To Login
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

export default LoginDisabled
