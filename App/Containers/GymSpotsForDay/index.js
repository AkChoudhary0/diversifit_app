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
  Platform,
  Linking,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';

import platformVariables from '../../native-base-theme/variables/platform'

import {
  getSpotScoreUnitDisplayText,
} from '../../helpers'
import { MemberProfilePicture } from '../../Components/MemberProfilePicture';

const styles = StyleSheet.create({
  spotItemAvatar: {
    width: 30,
    height: 30,
  }
})

class GymSpotsForDay extends React.Component {
  constructor(props) {
    super(props)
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

  getSpotItem(spot) {
    let image = null
    let text = null

    if (spot.reserved_at === null) {
      image = <View
        style={[
          styles.spotItemAvatar,
          {
            borderRadius: 15,
            backgroundColor: platformVariables.brandLight,
          }
        ]} ></View>
      text = (
        <Text
          style={{
            fontWeight: 'bold',
          }}
        >
          SPOT OPEN
        </Text>
      )
    }
    else {
      if (spot.member && spot.member.picture) {
        image = (
          <MemberProfilePicture member={spot.member} size={30} />
        )
      }
      else {
        image = <Icon
          style={[
            styles.spotItemAvatar,
            {
              color: platformVariables.brandGray,
              fontSize: 30,
              textAlign: 'center',
            }
          ]} name="user" />
      }
      text = <Text>{spot.member.fname} {spot.member.lname}</Text>
    }

    const scoreTextString = spot.scores.reduce((a, score) => {
      return `${a}${a.length > 0 ? ' | ' : ''}${score.value} ${getSpotScoreUnitDisplayText(score.unit, false)}`
    }, '')

    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: scoreTextString.length > 0 ? 'flex-start' : 'center',
          flex: 1,
        }}
      >
        {image}
        <View
          style={{
            paddingHorizontal: 8,
            flex: 1,
          }}
        >
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
            }}
          >
            {text}
          </View>
          {
            scoreTextString.length > 0 ? (
              <View
                style={{
                  flexDirection: 'row',
                }}
              >
                <Text
                  style={{
                    color: platformVariables.brandGray,
                    flex: 1,
                    flexWrap: 'wrap',
                  }}
                >
                  {scoreTextString}
                </Text>
              </View>
            ) : null
          }
        </View>
      </View>
    )
  }

  render() {
    const {
      spots,
      currentMember,
    } = this.props.data

    if (!spots) {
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

    const {
      hideUnbooked = false,
      hideCurrentMember = false,
      hideWorkoutId = null,
      prioritizeScoresEntered = false,
    } = this.props

    const filteredSpots = spots.filter((spot) => {
      if (hideUnbooked === true && spot.member === null) {
        return false
      }
      if (
        hideCurrentMember === true &&
        (
          spot.member &&
          (spot.member.id === currentMember.id)
        )
      ) {
        return false
      }
      if (hideWorkoutId !== null) {
        return spot.workout.id !== hideWorkoutId
      }
      if (
        prioritizeScoresEntered
        && (
          !spot.scores
          || spot.scores.length === 0
        )
      ) {
        return false
      }
      return true
    })

    return (
      <View
        style={{
          paddingTop: 0,
        }}
      >
        {
          filteredSpots.length === 0 ? (
            <View
              style={{
                flex: 1,
                paddingTop: 0,
                paddingBottom: 10,
              }}
            >
              <Text
                style={{
                  color: platformVariables.brandDark,
                  fontStyle: 'italic',
                }}
              >
                {
                  prioritizeScoresEntered ? (
                    'No one else entered scores for this today'
                  ) : (
                    'No one else is signed up for this today'
                  )
                }
              </Text>
            </View>
          ) : null
        }
        {filteredSpots.map((spot, index) => {
          const isCurrentMembersSpot = (
            spot.member &&
            (spot.member.id === currentMember.id)
          )
          return (
            <TouchableOpacity
              key={spot.id}
              style={{
                flex: 1,
                padding: 10,
                borderColor: platformVariables.brandLight,
                borderBottomWidth: index < filteredSpots.length - 1 ? 1 : 0,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: platformVariables.brandWhite,
              }}
              onPress={() => this.props.spotPressed(spot)}
            >
              {this.getSpotItem(spot)}
            </TouchableOpacity>
          )
        })}
      </View>
    );
  }
}

export default compose(
  graphql(
    gql`
      query GetGymSpotsForDay($gym_id: ID!, $date: DateTime) {
        currentMember {
          id
        }
        spots (
          gym_id: $gym_id,
          date: $date,
        ) {
          id
          member {
            id fname lname picture
          }
          workout {
            id
          }
          reserved_at
          checkin_at
          scores {
            id value unit
          }
        }
      }
    `, {
      options: (props) => {
        return {
          variables: {
            gym_id: props.gym_id,
            date: props.date,
          }
        }
      }
    }
  ),
)(GymSpotsForDay);
