import React from 'react'
import { TouchableOpacity, Text } from 'react-native'

import { colors } from '../../../Constants'

const actionButtonStyle = {
  padding: 14,
  borderBottomWidth: 1,
  borderBottomColor: colors.brandLight,
}

const actionButtonTextStyle = {
  textAlign: 'center',
  fontSize: 20,
}

function ModalButton(props) {
  const {
    children,
    onPress,
    textColor,
    buttonProps = {},
    textProps = {},
  } = props

  return (
    <TouchableOpacity
      style={actionButtonStyle}
      onPress={onPress}
      {...buttonProps}
    >
      <Text
        style={{
          ...actionButtonTextStyle,
          color: textColor || colors.brandPrimary,
        }}
        {...textProps}
      >
        {children}
      </Text>
    </TouchableOpacity>
  )
}

export { ModalButton }