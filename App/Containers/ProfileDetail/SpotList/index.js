import React from 'react';
import { Image, FlatList, View, TouchableOpacity, ActivityIndicator, Platform, Text } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5'
import moment from 'moment';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../../helpers';

import platformVariables from '../../../native-base-theme/variables/platform'

class SpotList extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      refreshing: false,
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
      spots = [],
    } = member
    if (spots.length === 0) {
      return (
        <FlatList
          refreshing={this.props.data.networkStatus === 4}
          onRefresh={() => this.props.data.refetch()}
          data={[]}
          renderItem={({spot}) => <View></View>}
          ListEmptyComponent={(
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
                No workouts
              </Text>
            </View>
          )}
        />
      )
    }

    const sortedSpots = ([].concat(spots)).sort((a, b) => {
      return moment(a.workout.start_at).isAfter(moment(b.workout.start_at)) ? -1 : 1
    })

    return (
      <View
        style={{
          flex: 1,
        }}
      >
        <FlatList
          style={{
            flex: 1,
          }}
          removeClippedSubviews
          refreshing={this.props.data.networkStatus === 4}
          onRefresh={() => this.props.data.refetch()}
          data={sortedSpots}
          keyExtractor={(spot) => spot.id}
          ListFooterComponent={() => {
            if (this.props.data.loading) {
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
            return null
          }}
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
                    <View
                      style={{
                        flexDirection: 'row',
                      }}
                    >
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
                      <View
                        style={{
                          flexDirection: 'row',
                        }}
                      >
                        {
                          item.note && item.note.content && item.note.content.length > 0 ? (
                            <Icon regular name="sticky-note" style={{fontSize: 22, color: platformVariables.brandGray}} />
                          ) : null
                        }
                        {
                          item.scores && item.scores.length > 0 ? (
                            <View style={{ marginLeft: 8, padding: 2, borderRadius: 2, backgroundColor: platformVariables.brandGray, justifyContent: 'center' }}>
                              <Text style={{
                                fontSize: 16,
                                color: platformVariables.brandWhite,
                                textAlign: 'center',
                                fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
                              }}>
                                01
                              </Text>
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
                    alignItems: 'flex-end',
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
                </View>
              </TouchableOpacity>
            )
          }}
          onEndReachedThreshold={.5}
          onEndReached={() => {
            this.props.data.fetchMore({
              variables: { offset: spots.length + 1 },
              updateQuery: (previousResult, { fetchMoreResult }) => {
                // Don't do anything if there weren't any new items
                if (!fetchMoreResult || fetchMoreResult.member.spots.length === 0) {
                  return previousResult;
                }
                const existingIds = previousResult.member.spots.map((spot => spot.id))
                const newSpots = fetchMoreResult.member.spots.filter((spot) => existingIds.indexOf(spot.id) === -1)
                return {
                  member: {
                    ...previousResult.member,
                    spots: previousResult.member.spots.concat(newSpots),
                  },
                }
              },
            });
          }}
        />
      </View>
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

const PAGE_SIZE = 20

export default compose(
  graphql(
    gql`
      query MemberSpotFeed($memberid: ID!, $pageSize: Int!, $offset: Int!) {
        member(id: $memberid) {
          id
          spots(limit: $pageSize, offset: $offset) {
            id
            workout {
            id name start_at end_at cancelled_at gym {
                id name image
              } types { id name }
            }
            note {
              id content
            }
            scores {
              id
            }
          }
        }
      }
    `, {
      options: ({ member }) => ({
        notifyOnNetworkStatusChange: true,
        variables: {
          offset: 0,
          pageSize: PAGE_SIZE,
          memberid: member.id,
        },
      })
    }
  ),
)(SpotList);
