import React from 'react'
import { View, Text, TouchableOpacity, ScrollView } from 'react-native'
import Modal from "react-native-modal"

import { colors } from '../../Constants'

const actionButtonStyle = {
  padding: 14,
  borderBottomWidth: 1,
  borderBottomColor: colors.brandLight,
}

const actionButtonTextStyle = {
  textAlign: 'center',
  fontSize: 20,
}

export default class Picker extends React.Component {
  constructor({ isVisible }) {
    super()

    this.state = {
      isVisible: isVisible,
    }
  }

  componentWillReceiveProps({ isVisible }) {
    this.setState({ isVisible })
  }

  render() {
    const {
      children,
      containerStyle = {},
      modalContainerStyle = {},
      modalWrapperStyle = {},
      triggerStyle = {},
      triggerTextStyle = {},
      options = [],
      value,
      placeholder,
      onSelectValue,
      showCancel = true,
      cancelLabel = 'Cancel',
    } = this.props

    const selectedOption = options.find((option) => option.value === value)

    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          ...containerStyle,
        }}
      >
        <TouchableOpacity
          onPress={() => this.setState({ isVisible: true })}
          style={{
            ...triggerStyle,
          }}
        >
          {
            children ? (
              children
            ) : (
              <Text
                style={triggerTextStyle}
              >
                {selectedOption ? selectedOption.label : placeholder}
              </Text>
            )
          }
        </TouchableOpacity>
        <Modal isVisible={this.state.isVisible}>
          <View
            style={{
              justifyContent: 'flex-end',
              ...modalContainerStyle,
            }}
          >
            <ScrollView
              style={{
                paddingHorizontal: 10,
                backgroundColor: 'white',
                borderRadius: 2,
                ...modalWrapperStyle,
              }}
            >
              {
                options.map((option) => (
                  <PickerItem key={option.value} label={option.label} value={option.value} onPress={(value) => onSelectValue(value)} />
                ))
              }
              {
                showCancel ? (
                  <PickerItem
                    label={cancelLabel}
                    value={null}
                    onPress={() => this.setState({ isVisible: false })}
                    color={colors.brandGray}
                  />
                ) : null
              }
            </ScrollView>
          </View>
        </Modal>
      </View>
    )
  }
}

const PickerItem = ({
  value,
  label,
  onPress,
  color = colors.brandPrimary,
}) => (
  <TouchableOpacity style={actionButtonStyle} onPress={() => onPress(value)}>
    <Text
      style={{
        ...actionButtonTextStyle,
        color,
      }}
    >
      {label}
    </Text>
  </TouchableOpacity>
)

export { PickerItem }
