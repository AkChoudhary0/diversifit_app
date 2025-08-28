import React from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import Modal from "react-native-modal"

import platformVariables from '../../native-base-theme/variables/platform'

const actionButtonStyle = {
  padding: 14,
  borderBottomWidth: 1,
  borderBottomColor: platformVariables.brandLight,
}

const actionButtonTextStyle = {
  textAlign: 'center',
  fontSize: 20,
}

export default class Menu extends React.Component {
  constructor(props) {
    super(props)
  }

  render() {
    return (
      <Modal isVisible={this.props.isVisible}>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <View style={{ paddingHorizontal: 10, backgroundColor: 'white', borderRadius: 2, }}>
            {
              this.props.buttons.map((button, index) => (
                <TouchableOpacity
                  key={index}
                  style={actionButtonStyle}
                  onPress={button.onPress}
                >
                  <Text
                    style={{
                      ...actionButtonTextStyle,
                      color: button.textColor || platformVariables.brandPrimary,
                    }}
                  >
                    {button.label}
                  </Text>
                </TouchableOpacity>
              ))
            }
          </View>
        </View>
      </Modal>
    )
  }
}
