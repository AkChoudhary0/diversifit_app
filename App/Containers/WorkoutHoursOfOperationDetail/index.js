import React from 'react';
import {
  ScrollView,
  RefreshControl,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  Alert,
  Dimensions,
  ActivityIndicator,
  WebView,
} from 'react-native';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';

import platformVariables from '../../native-base-theme/variables/platform'

class WorkoutHoursOfOperationDetail extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      refreshing: false,
    }
  }

  componentWillMount() {
    if (this.props.data.loading === false) {
      this.props.data.refetch()
    }
  }

  refetchData() {
    this.setState({
      refreshing: true,
    })
    this.props.data.refetch().then(() => {
      this.setState({
        refreshing: false,
      })
    })
  }

  render() {
    const {
      gym,
    } = this.props.data

    if (!gym) {
      return (
        <View
          style={{
            paddingTop: 50,
          }}
        >
          <ActivityIndicator size='large' />
        </View>
      )
    }

    return (
      <View
        style={{
          flex: 1,
          paddingHorizontal: 4,
          backgroundColor: platformVariables.brandDark,
        }}
      >
        <View
          style={{
            paddingHorizontal: 4,
            paddingVertical: 8,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontStyle: 'italic',
              textAlign: 'center',
              color: platformVariables.brandWhite,
            }}
          >
            {gym.hours_of_operation_info}
          </Text>
        </View>
        <WebView
          source={{
            uri: gym.website,
          }}
          style={{
            flex: 1,
            backgroundColor: 'transparent',
          }}
        />
      </View>
    );
  }
}

export default graphql(
  gql`
    query GetWorkoutHoursOfOperationDetailData($gymid: ID!) {
      gym(id: $gymid) {
        id
        website
        name
        view_key
        hours_of_operation_info
        hours_of_operation {
          sunday monday tuesday wednesday thursday friday saturday
        }
      }
    }
  `, {
    options: (props) => {
      return {
        variables: {
          gymid: props.route.params.gym.id
        }
      }
    }
  }
)(WorkoutHoursOfOperationDetail);
