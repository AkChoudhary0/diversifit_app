import React from 'react'
import { View, Text } from 'react-native'

import platformVariables from '../../native-base-theme/variables/platform'

class Alert extends React.Component {
  constructor(props) {
    super(props)
  }

  render() {
    const {
      containerStyle = {},
      backgroundColor = platformVariables.brandPrimary,
    } = this.props

    return (
      <View
        style={{
          backgroundColor: backgroundColor,
          padding: 6,
          ...containerStyle,
        }}
      >
        {this.props.children}
      </View>
    )
  }
}

export default Alert
