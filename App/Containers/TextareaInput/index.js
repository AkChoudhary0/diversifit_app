import React from 'react';
import { Text, View, TextInput, Keyboard } from 'react-native';
import { Button } from 'native-base';

import platformVariables from '../../native-base-theme/variables/platform'

class TextareaInput extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      value: props.defaultValue,
    }
  }

  componentWillUnmount() {
    Keyboard.dismiss()
  }

  handleInputChange(field, value){
    this.setState({
      [field]: value,
    })
  }

  render() {
    const {
      value,
    } = this.state

    const {
      disabled,
      defaultValue,
      textInputProps,
      saveText,
      cancelText,
    } = this.props

    return (
      <View
        style={{
          flex: 1,
          backgroundColor: platformVariables.brandWhite,
          padding: 10,
        }}
      >
          <TextInput
            placeholder="Add a note"
            keyboardType="default"
            autoCorrect
            style={{
              borderTopWidth: 0,
              borderBottomWidth: 0,
              fontSize: 16,
            }}
            underlineColorAndroid="transparent"
            multiline
            {...textInputProps}
            onChangeText={value => this.handleInputChange('value', value)}
            value={value}
          />
          <View
            style={{
              paddingTop: 30,
              flexDirection: 'row',
            }}
          >
            <Button
              full
              light
              onPress={() => this.setState({ value: defaultValue })}
              disabled={disabled}
              style={{
                flex: 1,
              }}
            >
              {
                cancelText ? cancelText : (
                  <Text style={{ textAlign: 'center' }}>
                    Cancel
                  </Text>
                )
              }
            </Button>
            <Button
              full
              onPress={() => this.props.save(value)}
              disabled={disabled}
              style={{
                flex: 1,
              }}
            >
              {
                saveText ? saveText : (
                  <Text style={{ textAlign: 'center' }}>
                    Save
                  </Text>
                )
              }
            </Button>
          </View>
      </View>
    );
  }
}

export default TextareaInput
