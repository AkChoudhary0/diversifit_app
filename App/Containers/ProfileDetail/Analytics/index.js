import React from 'react'
import { Text, ScrollView, View, ActivityIndicator, RefreshControl } from 'react-native'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../../helpers';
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

    this.state = {
      refreshing: false,
    }
  }

  render() {
    const {
      member,
    } = this.props.data

    if (!member) {
      return (
        <View
          style={{
            paddingVertical: 20,
          }}
        >
          <ActivityIndicator />
        </View>
      )
    }
    const {
      spot_stats = [],
    } = member

    // type === 'GYM'
    let sortedGymValues = null
    for (const stat of spot_stats) {
      if (stat.type === 'GYM') {
        sortedGymValues = [].concat(stat.values).sort((a, b) => a.value > b.value ? -1 : 1)
      }
    }
    let maxGymValue = sortedGymValues !== null & sortedGymValues.length > 0 ? sortedGymValues[0].value : 0

    // type === 'HOURLY'
    let sortedHourlyValues = null
    let maxHourlyValue = 0
    for (const stat of spot_stats) {
      if (stat.type === 'HOURLY') {
        sortedHourlyValues = [].concat(stat.values).sort((a, b) => {
          maxHourlyValue = Math.max(maxHourlyValue, a.value, b.value)
          return parseInt(a.label, 10) > parseInt(b.label, 10) ? 1 : -1
        })
      }
    }

    // type === 'DAILY'
    let sortedDailyValues = null
    let maxDailyValue = 0
    for (const stat of spot_stats) {
      if (stat.type === 'DAILY') {
        sortedDailyValues = [].concat(stat.values).sort((a, b) => {
          maxDailyValue = Math.max(maxDailyValue, a.value, b.value)
          return parseInt(a.label, 10) > parseInt(b.label, 10) ? 1 : -1
        })
      }
    }

    const chartBgColor = platformVariables.brandLight
    const barColor = platformVariables.brandPrimary
    const barBorderColor = platformVariables.brandWhite
    const borderColor = platformVariables.brandLight
    const textColor = platformVariables.brandGray
    return (
      <ScrollView
        style={{
          flex: 1,
        }}
        refreshControl={
          <RefreshControl
            refreshing={this.state.refreshing}
            onRefresh={() => this.props.data.refetch()}
          />
        }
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
              sortedGymValues.map((stat, index) => {
                return (
                  <View
                    key={index}
                    style={{
                      padding: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: platformVariables.brandDark,
                      }}
                    >
                      {stat.label}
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
              sortedGymValues.map((stat, index) => {
                const percentage = stat.value / maxGymValue
                return (
                  <View
                    key={index}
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
              sortedGymValues.map((stat, index) => {
                return (
                  <View
                    key={index}
                    style={{
                      padding: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: platformVariables.brandDark,
                      }}
                    >
                      {stat.value}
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
            sortedHourlyValues.map((stat, index) => {
              const percentage = stat.value / maxHourlyValue
              return (
                <View
                  key={index}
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
                          backgroundColor: percentage > 0 ? barColor : '#000000',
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
                      {stat.label === '12' ? 12 : parseInt(stat.label, 10) % 12}
                    </Text>
                  </View>
                </View>
              )
            })
          }
        </View>
        <SectionHeader
          label='Daily Attendance'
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
            sortedDailyValues.map((stat, index) => {
              const percentage = stat.value / maxDailyValue
              return (
                <View
                  key={index}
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
                          backgroundColor: percentage > 0 ? barColor : '#000000',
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
                      {moment().day(parseInt(stat.label, 10)).format('ddd')}
                    </Text>
                  </View>
                </View>
              )
            })
          }
        </View>
      </ScrollView>
    )
  }
}

export default compose(
  graphql(
    gql`
      query MemberStats($memberid: ID!) {
        member(id: $memberid) {
          id
          spot_stats {
            type values { label value }
          }
        }
      }
    `, {
      options: ({ member }) => ({
        notifyOnNetworkStatusChange: true,
        variables: {
          memberid: member.id,
        },
      })
    }
  ),
)(Analytics);
