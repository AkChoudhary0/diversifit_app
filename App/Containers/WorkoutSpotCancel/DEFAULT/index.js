import React from 'react';
import { View, Text } from 'react-native';
import { Button } from 'native-base';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../../helpers';
import moment from 'moment'
import numeral from 'numeral'
import * as Calendar  from 'expo-calendar'

import {
  getWorkoutIdToCalendarEventIdDict,
  setWorkoutIdToCalendarEventIdDict,
} from '../../../Util'

import platformVariables from '../../../native-base-theme/variables/platform'

class DEFAULT extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      reserving: false,
      error: '',
    }
  }

  handleReserveSpot() {
    this.setState({ reserving: true })
    const { workout } = this.props.data
    this.props.mutate({
      variables: {
        spotid: this.props.spot.id,
      },
    }).then(async ({ data }) => {
      // calendar
      try {
        let { status: permissionStatus } = await Calendar.requestCalendarPermissionsAsync()
        if (permissionStatus === 'granted') {
          let dict = await getWorkoutIdToCalendarEventIdDict()
          if (dict[workout.id]) {
            const { eventId } = dict[workout.id]
            if (eventId) {
              await Calendar.deleteEventAsync(eventId.toString(), {})
            }
            delete dict[workout.id]
            dict = await setWorkoutIdToCalendarEventIdDict(dict)
          }
        }
      }
      catch (err) {
        console.log(err.message)
      }
      this.props.requestClose()
    }).catch((error) => {
      console.log('there was an error sending the query', error)
      let errorMessage = 'Error processing request. Contact support@diversifit.io for more info'

      if (/Could not cancel/ig.test(error)) {
        errorMessage = 'Could not cancel in external system. Contact support@diversifit.io for more info'
      }

      this.setState({
        reserving: false,
        error: errorMessage,
      })
    })
  }

  render() {
    const {
      spot,
      workout,
    } = this.props

    if (!spot || !workout) {
      return (
        <View>
          <Text>SPOT AND WORKOUT REQUIRED FOR THIS VIEW</Text>
        </View>
      )
    }

    const {
      gym,
    } = workout

    const buttonsDisabled = this.state.reserving

    const cancelViolationWindowMinutes = gym.cancel_violation_window === null ? 480 : gym.cancel_violation_window
    const prettyCancelViolationWindow = numeral(cancelViolationWindowMinutes / 60).format('0')
    const inViolation = moment().add(cancelViolationWindowMinutes, 'minute').isAfter(moment(workout.start_at), 'minute')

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
            padding: 10,
          }}
        >
          <Text
            style={{
              textAlign: 'center',
              fontStyle: 'italic',
              color: inViolation ? platformVariables.brandDanger : platformVariables.brandGray,
            }}
          >
            {
              cancelViolationWindowMinutes > 0 ? (
                inViolation ? (
                  `You are in violation of ${gym.name}'s ${prettyCancelViolationWindow} hour cancellation policy`
                ) : (
                  `${gym.name} has an ${prettyCancelViolationWindow} hour cancellation window`
                )
              ) : (
                `${gym.name} has an no cancellation policy`
              )
            }
          </Text>
        </View>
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
        {
          this.state.error.length > 0 ? (
            <View
              style={{
                padding: 10,
              }}
            >
              <Text style={{ textAlign: 'center', color: platformVariables.brandDanger }}>{this.state.error}</Text>
            </View>
          ) : null
        }
      </View>
    )
  }
}

export default compose(
  graphql(
    gql`
      query GetWorkoutSpotCancelDEFAULTData($workoutid: ID!) {
        workout(id: $workoutid) {
          id
          gym {
            id
            name
            view_key
            cancel_violation_window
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
      mutation RequestReserveSpotDEFAULT($spotid: ID!) {
        cancelSpot(id: $spotid) {
          id member { id fname lname } reserved_at
        }
      }
    `
  )
)(DEFAULT);
