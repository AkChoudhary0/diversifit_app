import React from 'react';
import { Text, View, ScrollView } from 'react-native';
import { Button } from 'native-base';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';
import * as Notifications from 'expo-notifications'
import { colors } from '../../Constants';

class ProfilePushNotifications extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      errorMessage: '',
      hasPermission: null,
      pushToken: null,
      updating: false,
    }
  }

  componentDidMount() {
    this.getStatus()
  }

  async getStatus(props = this.props) {
    const response = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
        allowAnnouncements: true,
      }
    })

    const hasPermission = (
      response.granted
      || response.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
    )

    if (!hasPermission) {
      this.setState({
        hasPermission: true,
      })
      alert('Please enable notifications, Settings > diversiFIT > Notifications')
      return
    }

    this.setState({
      hasPermission: true,
    }, async () => {
      const { data: token } = await Notifications.getExpoPushTokenAsync({
        experienceId: '@stevendiversifit/diversifit',
      })

      props.getCreatePushToken({
        variables: {
          token,
        },
      }).then(({ data }) => {
        this.setState({
          pushToken: data.pushToken,
        })
      })
    })
  }

  requestPermission () {
    this.getStatus()
  }

  updatePushToken ({ subscribed }) {
    this.setState({
      updating: true,
      errorMessage: '',
    })
    this.props.updatePushToken({
      variables: {
        id: this.state.pushToken.id,
        subscribed,
      },
    }).then(({ data }) => {
      this.setState({
        pushToken: data.updatePushToken,
      })
    }).catch((e)=> {
      this.setState({
        errorMessage: e.message.replace(/GraphQL error: /ig, ''),
      })
    }).finally(() => {
      this.setState({
        updating: false,
      }, () => {
        if (this.props.onUpdate) {
          return this.props.onUpdate(subscribed)
        }
      })
    })
  }

  render() {
    const {
      pushToken,
      hasPermission,
      errorMessage,
      updating,
    } = this.state

    let Content = <Text>Loading...</Text>

    if (!hasPermission) {
      Content = (
        <Button block onPress={() => this.requestPermission()}>
          <Text style={{ color: colors.brandWhite }}>Allow Push Notifications</Text>
        </Button>
      )
    }
    else if (pushToken) {
      Content = (
        pushToken.subscribed ? (
          <Button disabled={updating} block danger={!updating} onPress={() => this.updatePushToken({ subscribed: false })}>
            <Text style={{ color: colors.brandWhite }}>Turn Off Push Notifications</Text>
          </Button>
        ) : (
          <Button disabled={updating} block success={!updating} onPress={() => this.updatePushToken({ subscribed: true })}>
            <Text style={{ color: colors.brandWhite }}>Turn On Push Notifications</Text>
          </Button>
        )
      )
    }

    return (
      <ScrollView
        style={{
          padding: 10,
        }}
      >
        {Content}
        {
          errorMessage.length > 0 ? (
            <Text>{errorMessage}</Text>
          ) : null
        }
      </ScrollView>
    )
  }
}

export default compose(
  graphql(
    gql`
      mutation GetCreatePushToken ($token: String) {
        pushToken (token: $token) {
          id
          subscribed
          active
          token
        }
      }
    `, {
      name: 'getCreatePushToken',
    }
  ),
  graphql(
    gql`
      mutation UpdatePushToken (
        $id: ID!,
        $subscribed: Boolean!,
      ) {
        updatePushToken (
          id: $id,
          subscribed: $subscribed,
        ) {
          id
          subscribed
        }
      }
    `, {
      name: 'updatePushToken',
    }
  )
)(ProfilePushNotifications);
