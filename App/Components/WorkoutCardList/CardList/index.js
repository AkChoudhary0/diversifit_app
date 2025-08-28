import React from 'react'
import { View, Image, TouchableOpacity, Text } from 'react-native'
import { Card, CardItem } from 'native-base'
import Icon from 'react-native-vector-icons/FontAwesome'
import moment from 'moment'
import MemberProfileList from '../../MemberProfileList'

import platformVariables from '../../../native-base-theme/variables/platform'

const UPDATE_TIME_INTERVAL = 10000

class WorkoutCardList extends React.Component {
  constructor(props) {
    super(props)

    this.timerIntervalId = null

    this.state = {
      currentTime: moment(),
    }
  }

  componentDidMount () {
    this.timerIntervalId = setInterval(this.updateTime.bind(this), UPDATE_TIME_INTERVAL)
  }

  componentWillUnmount () {
    clearInterval(this.timerIntervalId)
  }

  updateTime () {
    this.setState({
      currentTime: moment(),
    })
  }

  render() {
    const {
      hoursOfOperationSlots = [],
      workouts = [],
      member,
    } = this.props

    const {
      currentTime,
    } = this.state

    if (workouts.length === 0) {
      return (
        <View>
          <Text style={{ textAlign: 'center', fontStyle: 'italic' }}>No workouts</Text>
        </View>
      )
    }

    const slots = [].concat(workouts).concat(hoursOfOperationSlots)

    slots.sort((a, b) => {
      return moment(a.start_at).diff(moment(b.start_at), 'minute') > 0 ? 1 : -1
    })

    return (
      <View style={{ flex: 1 }}>
        {slots.map(workout => {
          const availableSpots = workout.spots.filter(workoutSingup => workoutSingup.member === null)
          const isMemberSignedUp = workout.spots.reduce((acc, spot) => (
            acc || (spot.member && spot.member.id === member.id)
          ), false)
          return (
            <TouchableOpacity
              key={workout.id}
              onPress={() => {
                if (workout.hours_of_operation) {
                  this.props.workoutHoursOfOperationPressed(workout.gym)
                }
                else {
                  this.props.workoutPressed(workout)
                }
              }}
              style={{
                borderBottomWidth: 1,
                borderBottomColor: platformVariables.brandLight,
                padding: 8,
                backgroundColor: platformVariables.brandWhite,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <Image
                  style={{width: 30, height: 30}}
                  source={{uri: workout.gym.image}}
                />
                <View
                  style={{
                    flex: 1,
                    paddingLeft: 10,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <View>
                    <Text
                      style={{
                        fontSize: workout.name && workout.name.length > 20 ? 16 : 18,
                      }}
                    >
                      {workout.name}
                    </Text>
                    <Text
                      style={{
                        color: platformVariables.brandGray,
                      }}
                    >
                      {
                        workout.hours_of_operation ? (
                          workout.hours_of_operation.open === null ? (
                            `CLOSED ALL DAY`
                          ) : (
                            `OPEN ${moment(workout.hours_of_operation.open).format('h:mm a')} - ${moment(workout.hours_of_operation.close).format('h:mm a')}`
                          )
                        ) : (
                          `${moment(workout.start_at).format('h:mm')} - ${moment(workout.end_at).format('h:mm a')}`
                        )
                      }
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: 0,
                    }}
                  >
                    {
                      isMemberSignedUp ? (
                        <View style={{ paddingRight: 10 }}>
                          <Icon style={{ width: 'auto', color: platformVariables.brandSuccess }} name="check-circle" />
                        </View>
                      ) : null
                    }
                    <View style={{ paddingRight: 0 }}>
                      {
                        workout.cancelled_at ? (
                          <View style={{ padding: 4, backgroundColor: platformVariables.brandDanger, borderRadius: 2 }}>
                            <Text style={{ color: platformVariables.brandWhite }}>CANCELLED</Text>
                          </View>
                        ) : (
                          workout.hours_of_operation ? (
                            <View style={{ padding: 4, backgroundColor: platformVariables.brandLight, borderRadius: 2 }}>
                              <Text style={{ color: platformVariables.brandGray }}>
                                {
                                  workout.hours_of_operation.open === null ? (
                                    'CLOSED'
                                  ) : (
                                    (
                                      currentTime.isAfter(moment(workout.hours_of_operation.open), 'minute') &&
                                      currentTime.isBefore(moment(workout.hours_of_operation.close), 'minute')
                                    ) ? 'OPEN' : 'CLOSED'
                                  )
                                }
                              </Text>
                            </View>
                          ) : (
                            <View style={{ padding: 4, backgroundColor: platformVariables.brandLight, borderRadius: 2 }}>
                              <Text style={{ color: platformVariables.brandGray }}>{workout.spots.length - availableSpots.length} / {workout.spots.length}</Text>
                            </View>
                          )
                        )
                      }
                    </View>
                  </View>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  flex: 1,
                  paddingTop: 12,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: platformVariables.brandGray,
                    }}
                  >
                    {workout.gym.name}
                  </Text>
                  {workout.types.map((type, index) => (
                    <View key={type.id} style={{
                      paddingRight: index === workout.types.length - 1 ? 0 : 4,
                    }}>
                      <View>
                        <Text
                          style={{
                            fontSize: 12,
                            color: platformVariables.brandGray,
                          }}
                        >
                          &nbsp;-&nbsp;{type.name}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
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
                      this.props.memberPressed(member)
                    }}
                  />
                </View>
              </View>
            </TouchableOpacity>
          )
        })}
      </View>
    )
  }
}

export class CardListPlaceholder extends React.Component {
  render() {
    const items = []
    for (let i = this.props.numItems; i > 0; i--) {
      items.push(i)
    }
    return (
      <View style={{ flex: 1 }}>
        {items.map(num => {
          return (
            <Card key={num}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 10,
                }}
              >
                <View
                  style={{
                    width: 30,
                    height: 30,
                    backgroundColor: platformVariables.brandLight,
                  }}
                />
                <View style={{
                  flex: 1,
                  paddingLeft: 10,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <View>
                    <View
                      style={{
                        paddingBottom: 2,
                      }}
                    >
                      <View
                        style={{
                          backgroundColor: platformVariables.brandLight,
                        }}
                      >
                        <Text style={{
                          fontSize: 20,
                          color: platformVariables.brandLight,
                        }}>
                          some bit of text
                        </Text>
                      </View>
                    </View>

                    <View
                      style={{
                        backgroundColor: platformVariables.brandLight,
                      }}
                    >
                      <Text
                        style={{
                          color: platformVariables.brandLight,
                        }}
                      >
                        placeholder time
                      </Text>
                    </View>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: 0,
                    }}
                  >
                    <View style={{ paddingRight: 10 }}>
                      <View style={{ padding: 4, backgroundColor: platformVariables.brandLight, borderRadius: 2 }}>
                        <Text style={{ color: platformVariables.brandLight }}>
                          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
              <CardItem
                style={{
                  backgroundColor: platformVariables.brandLight,
                  paddingTop: 0,
                  paddingBottom: 0,
                  justifyContent: 'space-between',
                }}
              >
                <View>
                  <Text style={{ color: platformVariables.brandGray }}>

                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 0,
                  }}
                >
                  <View
                    style={{
                      padding: 4,
                    }}
                  >
                    <View
                      style={{
                        padding: 4,
                      }}
                    >
                      <Text style={{
                        fontSize: 12,
                        color: platformVariables.brandLight,
                      }}>&nbsp;&nbsp;&nbsp;&nbsp;</Text>
                    </View>
                  </View>
                </View>
              </CardItem>
            </Card>
          )
        })}
      </View>
    )
  }
}

export default WorkoutCardList
