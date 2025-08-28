import React from 'react';
import { View, Text } from 'react-native';
import { Button, Form, Item, Input } from 'native-base';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';


class ProfilePassword extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      currentPassword: '',
      currentPasswordError: false,
      newPassword: '',
      newPasswordError: false,
      newConfirmPassword: '',
      newConfirmPasswordError: false,
      errorMessage: '',
    }
  }

  handleInputChange = (field, value) => {
    const newState = {
      ...this.state,
      [field]: value,
    };
    this.setState(newState);
  }

  handleSubmit = () => {
    const {
      currentPassword,
      newPassword,
      newConfirmPassword,
    } = this.state
    let currentPasswordError = false,
    newPasswordError = false,
    newConfirmPasswordError = false,
    errorMessage = ''

    if (currentPassword.length === 0) {
      currentPasswordError = true
    }

    if (newPassword.length === 0) {
      newPasswordError = true
      errorMessage = 'New password is required'
    }

    if (newConfirmPassword.length === 0) {
      newConfirmPasswordError = true
      errorMessage = 'Please confirm new password'
    }

    if (newPassword !== newConfirmPassword) {
      newPasswordError = true
      newConfirmPasswordError = true
      errorMessage = 'Confirm password does not match'
    }

    this.setState({
      currentPasswordError,
      newPasswordError,
      newConfirmPasswordError,
      errorMessage,
    })

    if (
      currentPasswordError ||
      newPasswordError ||
      newConfirmPasswordError ||
      errorMessage.length > 0
    ) {
      return
    }

    this.setState({ mutating: true })
    this.props.mutate({
      variables: {
        currentpassword: currentPassword,
        newpassword: newPassword,
      }
    }).then(({ data }) => {
      this.setState({
        currentPassword: '',
        currentPasswordError: false,
        newPassword: '',
        newPasswordError: false,
        newConfirmPassword: '',
        newConfirmPasswordError: false,
        errorMessage: '',
      })
    })
    .catch(e => {
      this.setState({ errorMessage: e.message.replace(/GraphQL error: /ig, '') });
    }).then(() => {
      this.setState({ mutating: false })
    })
  };

  render() {
    const {
      currentPasswordError,
      newPasswordError,
      newConfirmPasswordError,
    } = this.state;

    const { navigate } = this.props.navigation

    return (
      <View
        style={{
          padding: 4,
        }}
      >
        <Form>
          <Item error={currentPasswordError} style={{
            marginLeft: 0,
          }}>
            <Input
              placeholder='Current Password'
              value={this.state.currentPassword}
              onChangeText={value => this.handleInputChange('currentPassword', value)}
              keyboardType='default'
              autoCapitalize='none'
              autoCorrect={false}
              secureTextEntry
            />
          </Item>
          <Item error={newPasswordError} style={{
            marginLeft: 0,
          }}>
            <Input
              placeholder='New Password'
              value={this.state.newPassword}
              onChangeText={value => this.handleInputChange('newPassword', value)}
              keyboardType='default'
              autoCapitalize='none'
              autoCorrect={false}
              secureTextEntry
            />
          </Item>
          <Item error={newConfirmPasswordError} style={{
            marginLeft: 0,
          }}>
            <Input
              placeholder='Confirm New Password'
              value={this.state.newConfirmPassword}
              onChangeText={value => this.handleInputChange('newConfirmPassword', value)}
              keyboardType='default'
              autoCapitalize='none'
              autoCorrect={false}
              secureTextEntry
            />
          </Item>
          {
            this.state.errorMessage.length > 0 ? (
              <View style={{ paddingTop: 20 }}>
                <Text>{this.state.errorMessage}</Text>
              </View>
            ) : null
          }
          <View style={{ paddingTop: 20 }}>
            <Button
              full
              success
              onPress={() => this.handleSubmit()}
              disabled={this.state.mutating}
            >
              <Text>Save</Text>
            </Button>
          </View>
        </Form>
      </View>
    )
  }
}

export default compose(
  graphql(
    gql`
      mutation UpdateProfilePassword(
        $currentpassword: String!,
        $newpassword: String!,
      ) {
        updateMemberPassword(
          current_password: $currentpassword,
          new_password: $newpassword,
        ) {
          member {
            id
          }
        }
      }
    `
  )
)(ProfilePassword);
