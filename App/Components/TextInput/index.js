import React, { useState } from 'react'
import { View, TextInput } from 'react-native'


function TextInputComponent(props) {
  return (
    <TextInput
      style={{
        backgroundColor: 'white',
        flex: 1,
      }}
      {...props}
    />
  )
}

export default TextInputComponent