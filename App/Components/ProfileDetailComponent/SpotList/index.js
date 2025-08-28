import React from 'react';
import { Image, FlatList, View, TouchableOpacity, Text } from 'react-native';
import moment from 'moment';

import platformVariables from '../../../native-base-theme/variables/platform'

class SpotList extends React.Component {
  constructor(props) {
    super(props);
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

    const sortedSpots = ([].concat(spots)).sort((a, b) => {
      return moment(a.workout.start_at).isAfter(moment(b.workout.start_at)) ? -1 : 1
    })
    return (
      <FlatList
        data={sortedSpots}
        keyExtractor={(item) => item.id}
        renderItem={({item}) => {
          const workoutDate = moment(item.workout.start_at)
          const workoutEndDate = moment(item.workout.end_at)
          return (
            <TouchableOpacity
              key={item.workout.id}
              onPress={() => this.props.spotPressed(item)}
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
                  source={{uri: item.workout.gym.image}}
                />
                <View style={{
                  flex: 1,
                  paddingLeft: 10,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <View>
                    <Text style={{
                      fontSize: 20,
                    }}>
                      {item.workout.name}
                    </Text>
                    <Text style={{
                      color: platformVariables.brandGray,
                    }}>
                      {moment(item.workout.start_at).format('ddd, MMM D')}
                    </Text>
                    <Text style={{
                      color: platformVariables.brandGray,
                    }}>
                      {moment(item.workout.start_at).format('h:mm')} - {moment(item.workout.end_at).format('h:mm a')}
                    </Text>
                  </View>
                  <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 0,
                  }}>
                    <View style={{ paddingRight: 0 }}>
                      {
                        item.workout.cancelled_at ? (
                          <View style={{ padding: 4, backgroundColor: platformVariables.brandDanger, borderRadius: 2 }}>
                            <Text style={{ color: platformVariables.brandWhite }}>CANCELLED</Text>
                          </View>
                        ) : null
                      }
                    </View>
                  </View>
                </View>
              </View>
              <View
                style={{
                  // backgroundColor: platformVariables.brandLight,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingTop: 12,
                }}
              >
                <View>
                  <Text
                    style={{
                      color: platformVariables.brandGray,
                      fontSize: 12,
                    }}
                  >
                    {item.workout.gym.name}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                  }}
                >
                  {item.workout.types.map((type, index) => (
                    <View key={type.id} style={{
                      paddingRight: index === item.workout.types.length - 1 ? 0 : 4,
                    }}>
                      <Text
                        style={{
                          color: platformVariables.brandGray,
                          fontSize: 12,
                        }}
                      >
                        {type.name}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </TouchableOpacity>
          )
        }}
      />
    );
  }
}

export class SpotListPlaceholder extends React.Component {
  render() {
    const items = []
    for (let i = this.props.numItems; i > 0; i--) {
      items.push(i)
    }
    return (
      <View style={{ flex: 1 }}>
        {items.map(num => {
          return (
            <View
              key={num}
              style={{
                padding: 10,
                alignItems: 'flex-start',
                backgroundColor: platformVariables.brandWhite,
                marginHorizontal: 4,
                marginBottom: 10,
              }}
            >
              <View
                style={{
                  paddingBottom: 10,
                }}
              >
                <View
                  style={{
                    backgroundColor: platformVariables.brandLight,
                  }}
                >
                  <Text>
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                  </Text>
                </View>
              </View>
              <View
                style={{
                  paddingBottom: 10,
                }}
              >
                <View
                  style={{
                    backgroundColor: platformVariables.brandLight,
                  }}
                >
                  <Text>
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                  </Text>
                </View>
              </View>
            </View>
          )
        }
      )}
      </View>
    )
  }
}

export default SpotList;
