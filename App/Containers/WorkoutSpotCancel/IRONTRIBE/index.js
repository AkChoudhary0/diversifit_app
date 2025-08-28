import React from 'react';
import { View, Text } from 'react-native';
import { Button } from 'native-base';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../../helpers';

import platformVariables from '../../../native-base-theme/variables/platform'

class IRONTRIBE extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      reserving: false,
    }
  }

  handleReserveSpot() {
    this.setState({ reserving: true })
    this.props.mutate({
      variables: {
        spotid: this.props.spot.id,
      },
    }).then(({ data }) => {
      this.props.requestClose()
    }).catch((error) => {
      console.log('there was an error sending the query', error)
      this.setState({ reserving: false })
    })
  }

  render() {
    const { spot } = this.props

    if (!spot) {
      return (
        <View>
          <Text>SPOT REQUIRED FOR THIS VIEW</Text>
        </View>
      )
    }

    const buttonsDisabled = this.state.reserving

    return (
      <View
        style={{
          flex: 1,
          padding: 4,
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            paddingTop: 10,
            paddingBottom: 10,
          }}
        >
          <Button
            full
            danger
            large
            disabled={buttonsDisabled}
            onPress={() => this.handleReserveSpot()}
          >
            <Text
              style={{
                color: platformVariables.brandWhite,
                fontStyle: 'italic',
                fontSize: 20,
              }}
            >
              Unreserve Spot
            </Text>
          </Button>
        </View>
        <View
          style={{
            paddingTop: 10,
            paddingBottom: 10,
          }}
        >
          <Button
            full
            light
            large
            disabled={buttonsDisabled}
            onPress={() => this.props.requestClose()}
          >
            <Text
              style={{
                color: platformVariables.brandGray,
                fontStyle: 'italic',
                fontSize: 20,
              }}
            >
              Cancel
            </Text>
          </Button>
        </View>
      </View>
    )
  }
}

export default compose(
  graphql(
    gql`
      query GetWorkoutSpotCancelIRONTRIBEData($workoutid: ID!) {
        workout(id: $workoutid) {
          id
          gym {
            id
            name
            view_key
          }
        }
      }
    `, {
      options: (props) => {
        return {
          variables: {
            workoutid: props.workout.id
          }
        }
      }
    }
  ),
  graphql(
    gql`
      mutation RequestReserveSpotIRONTRIBE($spotid: ID!) {
        cancelSpot(id: $spotid) {
          id member { id fname lname } reserved_at
        }
      }
    `
  )
)(IRONTRIBE);
