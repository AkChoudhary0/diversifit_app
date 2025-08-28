import React from 'react';
import {
  View,
  Text,
  Alert,
} from 'react-native';
import { List, ListItem } from 'native-base';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';

import platformVariables from '../../native-base-theme/variables/platform'

import { UserContext } from '../../Contexts/User';
import { DeploymentContext } from '../../Contexts/Deployment';

const VERSION_TAG = 'THAT GOOD GOOD'

class ProfileActionList extends React.Component {
  constructor(props) {
    super(props);
  }

  promptConfirmLogout(signOut) {
    Alert.alert(
      'Are you sure you want to logout?',
      '',
      [
        {
          text: 'Yes',
          onPress: () => signOut(),
        },
        {
          text: 'No',
          onPress: () => console.log('No Pressed'),
        },
      ],
      { cancelable: true }
    )
  }

  render() {
    const { navigate } = this.props.navigation
    return (
      <DeploymentContext.Consumer>
        {({ deploymentEnv }) => (
          <View
            style={{
              flex: 1,
              padding: 4,
            }}
          >
            <List>
              <ListItem onPress={() => navigate('ProfileEditAccountInfo')}>
                <Text>Account Info</Text>
              </ListItem>
              <ListItem onPress={() => navigate('ProfilePaymentInfo')}>
                <Text>Payment Info</Text>
              </ListItem>
              <ListItem onPress={() => navigate('ProfileCalendar')}>
                <Text>Calendar</Text>
              </ListItem>
              <ListItem onPress={() => navigate('ProfileCharges')}>
                <Text>Charges</Text>
              </ListItem>
              <ListItem onPress={() => navigate('ProfileOrders')}>
                <Text>Orders</Text>
              </ListItem>
              {/*
                <ListItem onPress={() => navigate('ProfilePassword')}>
                  <Text>Password</Text>
                </ListItem>
              */}
              <ListItem onPress={() => navigate('ProfilePushNotifications')}>
                <Text>Push Notifications</Text>
              </ListItem>
              <UserContext.Consumer>
                {({ signOut }) => {
                  return (
                    <ListItem onPress={() => this.promptConfirmLogout(signOut)}>
                      <Text>Logout</Text>
                    </ListItem>
                  )
                }}
              </UserContext.Consumer>
            </List>
            <View
              style={{
                padding: 10,
                alignItems: 'flex-end'
              }}
            >
              <Text style={{ color: platformVariables.brandGray }} >Version: {VERSION_TAG}</Text>
              <Text style={{ color: platformVariables.brandGray }} >Environment: {deploymentEnv.label}</Text>
            </View>
          </View>
        )}
      </DeploymentContext.Consumer>

    )
  }
}


export default graphql(
  gql`
    query GetCurrentMember {
      currentMember {
        id
      }
    }
  `,
)(ProfileActionList);
