import React from 'react';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';

import PushNotificationHOC from '../PushNotificationHOC'

class ProfilePushNotifications extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      requested: false,
      mounted: false,
    }
  }

  componentDidMount() {
    this.setState({
      mounted: true,
    })
  }

  render() {
    const {
      notificationPermissionStatus,
    } = this.props
    if (
      notificationPermissionStatus === 'undetermined' &&
      !this.state.requested &&
      this.state.mounted
    ) {
      this.props.requestNotificationAccess().then((token) => {
        this.setState({
          requested: true,
        })
        if (token) {
          this.props.getCreatePushToken({
            variables: {
              token,
            },
          }).then((response) => {
            return this.props.updatePushToken({
              variables: {
                id: response.data.pushToken.id,
                subscribed: true,
              },
            })
          })
        }
      })
    }

    return null
  }
}

export default PushNotificationHOC(compose(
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
)(ProfilePushNotifications));
