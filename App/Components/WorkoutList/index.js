import React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native'
import dayjs from 'dayjs'

import DynamicSizingImage from '../DynamicSizingImage'
import MemberProfileList from '../MemberProfileList'
import { colors } from '../../Constants'
import { UserContext } from '../../Contexts/User'

function WorkoutList({
  workouts,
  onMemberPress,
  onWorkoutPress,
  onWorkoutScoresPress,
}) {
  const { current_member } = React.useContext(UserContext)
  const [gym_scores_dict, setGymScoresDict] = React.useState({})
  const [workout_scores_dict, setWorkoutScoresDict] = React.useState({})
  const secondary_text_style = {
    fontSize: 12,
    color: colors.brandGray,
  }

  React.useEffect(() => {
    const _gym_scores_dict = {}
    const _workout_scores_dict = {}
    for (const workout of workouts) {
      if (_gym_scores_dict[workout.gym.id] === undefined) {
        _gym_scores_dict[workout.gym.id] = {}
      }
      for (const spot of workout.spots) {
        for (const score of spot.scores) {
          if (_gym_scores_dict[workout.gym.id][spot.member.id] === undefined) {
            _gym_scores_dict[workout.gym.id][spot.member.id] = []
          }
          _gym_scores_dict[workout.gym.id][spot.member.id].push(
            score
          )
        }
      }
      // workout
      if (_workout_scores_dict[workout.id] === undefined) {
        _workout_scores_dict[workout.id] = {}
      }
      for (const spot of workout.spots) {
        for (const score of spot.scores) {
          if (_workout_scores_dict[workout.id][spot.member.id] === undefined) {
            _workout_scores_dict[workout.id][spot.member.id] = []
          }
          _workout_scores_dict[workout.id][spot.member.id].push(
            score
          )
        }
      }
    }
    setGymScoresDict(_gym_scores_dict)
    setWorkoutScoresDict(_workout_scores_dict)
  }, [workouts])


  return (
    workouts.map((workout, index) => {
      const member_is_attending = workout.spots.reduce((a, spot) => {
        return ((spot?.member?.id === current_member.id) || a)
      }, false)
      return (
        <TouchableOpacity
          key={workout.id}
          onPress={() => onWorkoutPress(workout)}
          style={{
            borderBottomWidth: 1,
            borderBottomColor: index === workouts.length - 1 ? 'transparent' : colors.brandLight,
            backgroundColor: colors.brandWhite,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              padding: 6,
            }}
          >
            <View style={{ height: 34, width: 34, paddingTop: 3 }}>
              <DynamicSizingImage
                imageUrl={workout.gym.image}
              />
            </View>
            <View
              style={{
                flex: 1,
                paddingHorizontal: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                }}
              >
                {workout.name}
              </Text>
              <Text
                style={{
                  ...secondary_text_style,
                  fontSize: 14,
                }}
              >
                {dayjs(workout.start_at).format('h:mm')} - {dayjs(workout.end_at).format('h:mm a')}
              </Text>
            </View>
            <View>
              <View
                style={{
                  backgroundColor: workout.cancelled_at ? colors.brandDanger : (member_is_attending ? colors.brandSuccess : colors.brandLight),
                  padding: 4,
                  borderRadius: 2,
                }}
              >
                <Text
                  style={{
                    color: workout.cancelled_at || member_is_attending ? colors.brandWhite : colors.brandGray,
                  }}
                >
                  {
                    workout.cancelled_at ? (
                      'CAN'
                    ) : (
                      `${workout.spots.length - workout.spots.filter((w) => !w.member).length} / ${workout.spots.length}`
                      )
                  }
                </Text>
              </View>

            </View>
          </View>
          <View
            style={{
              padding: 6,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <Text style={secondary_text_style}>
                {workout.gym.name} {workout.types?.length > 0 ? `- ${workout.types.map((w) => w.name).join(', ')}` : ''}
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  flex: 1,
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                }}
              >
                <MemberProfileList
                  members={workout.spots.filter((spot) => spot.member !== null).map((spot) => spot.member)}
                  handleMemberPress={(member) => {
                    onMemberPress(member)
                  }}
                />
              </View>
            </View>
          </View>

          {
            workout_scores_dict[workout.id] && Object.keys(workout_scores_dict[workout.id]).length > 0 ? (
              <View
                style={{
                  padding: 6,
                  paddingBottom: 0,
                }}
              >
                <TouchableOpacity
                  style={{
                    padding: 6,
                    borderTopColor: colors.brandLight,
                    borderTopWidth: 1,
                  }}
                  onPress={() => onWorkoutScoresPress(workout)}
                >
                  <Text
                    style={{
                      textAlign: 'center',
                      color: colors.brandPrimary,
                    }}
                  >
                    view score{Object.keys(workout_scores_dict[workout.id]).length > 1 ? 's' : ''} ({Object.keys(workout_scores_dict[workout.id]).length})
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null
          }
        </TouchableOpacity>
      )
    })
  )
}

export default WorkoutList