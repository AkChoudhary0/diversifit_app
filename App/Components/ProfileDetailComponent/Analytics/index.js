import React from 'react'
import { View, Text } from 'react-native'
import moment from 'moment'

import platformVariables from '../../../native-base-theme/variables/platform'

const SectionHeader = ({
  label,
}) => (
  <View
    style={{
      padding: 10,
      borderTopColor: platformVariables.brandLight,
      borderTopWidth: 1,
      borderBottomColor: platformVariables.brandLight,
      borderBottomWidth: 1,
    }}
  >
    <Text
      style={{
        fontSize: 18,
        color: platformVariables.brandGray,
        textAlign: 'center',
      }}
    >
      {label}
    </Text>
  </View>
)

class Analytics extends React.Component {
  constructor(props) {
    super(props)
  }

  render() {
    const {
      spots = [],
    } = this.props

    if (spots.length === 0) {
      return (
        <View>
          <Text style={{ textAlign: 'center', fontStyle: 'italic' }}>No workouts</Text>
        </View>
      )
    }

    const now = moment()
    const byGym = {}
    const byHour = {}
    const byDay = {}
    // create byHour dict
    ;(() => {
      let hour = 5
      const maxHour = 19
      while (hour <= maxHour) {
        byHour[hour] = {
          spots: [],
        }
        hour++
      }
    })();
    // create byDay dict
    ;(() => {
      let day = 0
      const maxDay = 6
      while (day <= maxDay) {
        byDay[day] = {
          spots: [],
        }
        day++
      }
    })();

    let maxGymValue = 0
    let maxHourValue = 0
    let maxDayValue = 0

    for (const spot of spots) {
      const startAtMoment = moment(spot.workout.start_at)
      if (startAtMoment.isBefore(now, 'second')) {
        if (typeof byGym[spot.workout.gym.id] === 'undefined') {
          byGym[spot.workout.gym.id] = {
            gym: spot.workout.gym,
            spots: [],
          }
        }
        if (typeof byHour[startAtMoment.get('hour')] === 'undefined') {
          byHour[startAtMoment.get('hour')] = {
            spots: [],
          }
        }
        byHour[startAtMoment.get('hour')].spots.push(spot)
        byGym[spot.workout.gym.id].spots.push(spot)
        byDay[startAtMoment.day()].spots.push(spot)
        maxGymValue = Math.max(maxGymValue, byGym[spot.workout.gym.id].spots.length)
        maxHourValue = Math.max(maxHourValue, byHour[startAtMoment.get('hour')].spots.length)
        maxDayValue = Math.max(maxDayValue, byDay[startAtMoment.day()].spots.length)
      }
    }
    const gymIds = Object.keys(byGym).sort((id1, id2) => byGym[id1].spots.length > byGym[id2].spots.length ? -1 : 1)
    const hours = Object.keys(byHour)
    const days = Object.keys(byDay)
    const chartBgColor = platformVariables.brandLight
    const barColor = platformVariables.brandPrimary
    const barBorderColor = platformVariables.brandWhite
    const borderColor = platformVariables.brandLight
    const textColor = platformVariables.brandGray
    return (
      <View
        style={{
          flex: 1,
        }}
      >
        <SectionHeader
          label='Gym Attendance'
        />
        <View
          style={{
            flexDirection: 'row',
          }}
        >
          <View
            style={{
              flex: 0,
            }}
          >
            {
              gymIds.map((id) => {
                const entry = byGym[id]
                return (
                  <View
                    key={id}
                    style={{
                      padding: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: platformVariables.brandDark,
                      }}
                    >
                      {entry.gym.name}
                    </Text>
                  </View>
                )
              })
            }
          </View>
          <View
            style={{
              flex: 1,
            }}
          >
            {
              gymIds.map((id) => {
                const entry = byGym[id]
                const percentage = entry.spots.length / maxGymValue
                return (
                  <View
                    key={id}
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                    }}
                  >
                    <View
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: 0,
                        flexDirection: 'row',
                        paddingVertical: 14,
                      }}
                    >
                      <View
                        style={{
                          backgroundColor: barColor,
                          flex: percentage,
                          flexDirection: 'row',
                          borderRightWidth: 2,
                          borderRightColor: barBorderColor,
                        }}
                      ></View>
                      <View
                        style={{
                          flex: 1 - percentage,
                          backgroundColor: chartBgColor,
                        }}
                      ></View>
                    </View>
                  </View>
                )
              })
            }
          </View>
          <View>
            {
              gymIds.map((id) => {
                const entry = byGym[id]
                return (
                  <View
                    key={id}
                    style={{
                      padding: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: platformVariables.brandDark,
                      }}
                    >
                      {entry.spots.length}
                    </Text>
                  </View>
                )
              })
            }
          </View>
        </View>
        <SectionHeader
          label='Hourly Attendance'
        />
        <View
          style={{
            height: 220,
            flexDirection: 'row',
            justifyContent: 'space-around',
            paddingTop: 10,
          }}
        >
          {
            hours.length > 0 ? hours.map((hour) => {
              const entry = byHour[hour]
              const percentage = entry.spots.length / maxHourValue
              return (
                <View
                  key={hour}
                  style={{
                    flex: 1,
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      borderBottomColor: borderColor,
                      borderBottomWidth: 1,
                    }}
                  >
                    <View
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: 0,
                        paddingHorizontal: 7,
                      }}
                    >
                      <View
                        style={{
                          flex: 1 - percentage,
                          backgroundColor: chartBgColor,
                        }}
                      ></View>
                      <View
                        style={{
                          backgroundColor: percentage > 0 ? barColor : '#00000000',
                          flex: percentage,
                          flexDirection: 'row',
                          borderTopWidth: percentage < 1 ? 2 : 0,
                          borderTopColor: barBorderColor,
                        }}
                      ></View>
                    </View>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: textColor,
                        textAlign: 'center',
                      }}
                    >
                      {hour === '12' ? 12 : parseInt(hour, 10) % 12}
                    </Text>
                  </View>
                </View>
              )
            }) : (
              <Text style={{ textAlign: 'center', fontStyle: 'italic' }}>No workouts completed</Text>
            )
          }
        </View>
        <SectionHeader
          label='Daily Attendance'
        />
        <View
          style={{
            height: 200,
            flexDirection: 'row',
            justifyContent: 'space-around',
            paddingTop: 10,
          }}
        >
          {
            days.length > 0 ? days.map((day) => {
              const entry = byDay[day]
              const percentage = entry.spots.length / maxDayValue
              return (
                <View
                  key={day}
                  style={{
                    flex: 1,
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      borderBottomColor: borderColor,
                      borderBottomWidth: 1,
                    }}
                  >
                    <View
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: 0,
                        paddingHorizontal: 16,
                      }}
                    >
                      <View
                        style={{
                          flex: 1 - percentage,
                          backgroundColor: chartBgColor,
                        }}
                      ></View>
                      <View
                        style={{
                          backgroundColor: percentage > 0 ? barColor : '#00000000',
                          flex: percentage,
                          flexDirection: 'row',
                          borderTopWidth: percentage < 1 ? 2 : 0,
                          borderTopColor: barBorderColor,
                        }}
                      ></View>
                    </View>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: textColor,
                        textAlign: 'center',
                      }}
                    >
                      {moment().day(day).format('ddd')}
                    </Text>
                  </View>
                </View>
              )
            }) : (
              <Text style={{ textAlign: 'center', fontStyle: 'italic' }}>No workouts completed</Text>
            )
          }
        </View>
      </View>
    )
  }
}

export default Analytics;
