import React from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Button } from 'native-base';
import Icon from 'react-native-vector-icons/FontAwesome'
import { gql, useQuery, useMutation } from '@apollo/client'


import Constants from 'expo-constants'
import * as Localization from 'expo-localization'
import * as Calendar from 'expo-calendar'

import moment from 'moment'
import numeral from 'numeral'
import Modal from 'react-native-modal'

import { UserContext } from '../../../Contexts/User'

import {
  getUseCalendar,
  getCalendarId,
  mapWorkoutIdToCalendarEventId,
} from '../../../Util'

import platformVariables from '../../../native-base-theme/variables/platform'

import ProfileEditAccountInfo from '../../ProfileEditAccountInfo'

const QUERY_WORKOUT_SPOT = gql`
  query GetWorkoutSpotDEFAULTData($workoutid: ID!) {
    workout(id: $workoutid) {
      id
      name
      gym {
        id
        name
        view_key
        limit_unit
        limit_value
        cancel_violation_window
      }
      start_at
      end_at
    }
  }
`
const MUTATION_RESERVE_SPOT = gql`
  mutation RequestReserveSpotDEFAULT($spotid: ID!) {
    reserveSpot(id: $spotid) {
      id member { id fname lname } reserved_at
    }
  }
`

function DEFAULT ({
  workout,
  spot,
  requestClose,
}) {
  const [reserving, setReserving] = React.useState(false)
  const [showAccountInfoForm, setShowAccountInfoForm] = React.useState(false)
  const [reserveSpotError, setReserveSpotError] = React.useState('')

  const { current_member, refetchCurrentMember } = React.useContext(UserContext)

  const [
    reserveSpot,
    { data: reserve_data, loading: reserve_loading, error: reserve_error }
  ] = useMutation(MUTATION_RESERVE_SPOT, {
    onError(error) {
      let errorMessage = error.message
      console.log(errorMessage)
      if (/BOOKING_DISABLED/ig.test(errorMessage)) {
        errorMessage = 'Your account has been disabled from booking classes. Contact support@diversifit.io for more information'
      }
      else if (/LIMIT_REACHED/ig.test(errorMessage)) {
        if (workout && workout.gym) {
          errorMessage = `You have exceeded the number of times (${workout.gym.limit_value}) you may visit this gym for the ${workout.gym.limit_unit}`
        }
        else {
          errorMessage = `You have exceeded the number of times you may visit this gym for the week`
        }
      }
      else if (/Client .+ does not exist/ig.test(errorMessage)) {
        errorMessage = `Error booking class. Please contact support@diversifit.io or you may continue to experience issues booking at this gym`
      }
      else if (
        /Class is overbooked in partner's system/ig.test(errorMessage) ||
        /SPOT_REVOKED/ig.test(errorMessage)
      ) {
        errorMessage = 'This spot has been reserved since you opened this page. Press Cancel and see if there are other spots available'
      }
      else if (
        /Unable to find user in partner/ig.test(errorMessage)
      ) {
        errorMessage = 'You do not have an account in the gym\'s booking platform. An email has been sent to you and the gym to create your account (check SPAM). Please retry once your account has been created'
      }
      setReserving(false)
      setReserveSpotError(errorMessage)
    },
    async onCompleted() {
      // calendar
      try {
        const useCalendar = await getUseCalendar()
        if (useCalendar === true) {
          let { status: permissionStatus } = await Calendar.requestCalendarPermissionsAsync()
          if (permissionStatus === 'granted') {
            let calendarId = await getCalendarId()
            if (!calendarId) {
              calendarId = Calendar.DEFAULT
            }
            const timeZone = Localization.timezone
            const eventId = await Calendar.createEventAsync(calendarId, {
              title: `${workout.name} - ${workout.gym.name}`,
              startDate: moment(workout.start_at).toDate(),
              endDate: moment(workout.end_at).toDate(),
              timeZone,
            })
            const dict = await mapWorkoutIdToCalendarEventId(workout.id, eventId, moment(workout.start_at).format())
          }
        }
      }
      catch (err) {
        console.log(err.message)
      }
      requestClose()
    }
  });

  function handleReserveSpot () {
    if (current_member.info_required_to_book.length > 0) {
      setShowAccountInfoForm(true)
    }
    else {
      try {
        setReserving(true)
        reserveSpot({
          variables: {
            spotid: spot.id,
          },
        })
      }
      catch (err) {
        console.log('err')
        console.log(err)
      }
    }
  }

  const { gym } = workout

  const buttonsDisabled = reserving

  const cancelViolationWindowMinutes = gym.cancel_violation_window === null ? (
    480
  ) : gym.cancel_violation_window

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
          }}
        >
          {
            cancelViolationWindowMinutes > 0 ? (
              `${gym.name} has an ${numeral(cancelViolationWindowMinutes / 60).format('0')} hour cancellation window`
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
          primary
          large
          disabled={buttonsDisabled}
          onPress={() => handleReserveSpot()}
        >
          <Text
            style={{
              color: platformVariables.brandWhite,
              fontStyle: 'italic',
              fontSize: 20,
            }}
          >
            Reserve Spot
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
          onPress={() => requestClose()}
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
        reserveSpotError.length > 0 ? (
          <View
            style={{
              padding: 10,
            }}
          >
            <Text style={{ textAlign: 'center', color: platformVariables.brandDanger }}>{reserveSpotError}</Text>
          </View>
        ) : null
      }
      <Modal isVisible={showAccountInfoForm}>
        <View
          style={{
            flex: 1,
            backgroundColor: platformVariables.brandWhite,
            marginTop: Constants.statusBarHeight,
          }}
        >
          <View
            style={{
              paddingTop: 14,
              paddingHorizontal: 14,
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: '800' }}>Complete Profile Info to Book Class</Text>
            <TouchableOpacity
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
              }}
              onPress={() => setShowAccountInfoForm(false)}
            >
              <Icon
                style={{
                  fontSize: 24,
                  color: platformVariables.brandDanger,
                }}
                name={'times-circle'}
              />
            </TouchableOpacity>
          </View>
          <ProfileEditAccountInfo onUpdated={() => {
            refetchCurrentMember().then(refetch)
          }} />
        </View>
      </Modal>
    </View>
  )
}

function _DEFAULT ({
  workout: _workout,
  spot,
  requestClose,
}) {
  // refetch the workout
  const {
    loading,
    data = {},
  } = useQuery(
    QUERY_WORKOUT_SPOT,
    {
      variables: {
        workoutid: _workout.id,
      },
      fetchPolicy: 'network-only',
    }
  )

  if (loading) {
    return <ActivityIndicator />
  }
  const { workout } = data

  return (
    <DEFAULT
      workout={workout}
      spot={spot}
      requestClose={requestClose}
    />
  )
}

export default DEFAULT
