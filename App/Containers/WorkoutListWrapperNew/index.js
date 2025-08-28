import React, { Component } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
  Modal,
  Alert,
} from 'react-native';
// import { Constants } from 'expo-constants'
import {
  useQuery,
  useMutation,
  gql,
} from "@apollo/client";
import { NavigationContext } from '@react-navigation/native'
import * as Notifications from 'expo-notifications'

import dayjs from 'dayjs';
import { Constants } from 'react-native-unimodules'

import Calendar from './Calendar';
import { UserContext } from '../../Contexts/User';

import WorkoutList from '../../Components/WorkoutList'
import WorkoutDetail from '../WorkoutDetail'

import { getCalendarInfoForDay } from '../../Util'
import { colors } from '../../Constants';

import Icon from 'react-native-vector-icons/FontAwesome';

import { MarketModal } from '../MarketModal'

const GQL_QUERY_CALENDAR_DATA = gql`
  query GetCalendarData (
    $market_id: ID!,
    $calendarStartDate: DateTime!,
    $calendarEndDate: DateTime!,
  ) {
    currentMember {
      id
      spots(startDate: $calendarStartDate, endDate: $calendarEndDate) {
        id workout { id start_at }
      }
      followed_member_spots(startDate: $calendarStartDate, endDate: $calendarEndDate) {
        id workout { id start_at }
      }
    }

    gyms(market: $market_id) {
      id
      image
      name
      view_key
      timezone
      show_hours_of_operation
      hours_of_operation {
        sunday monday tuesday wednesday thursday friday saturday
      }
    }

    workout_types {
      id
      name
    }

    markets {
      id name
    }
  }
`

const GQL_QUERY_GET_LIST_DATA = gql`
  query GetWorkoutListData (
    $market_id: ID!,
    $startDate: DateTime!,
    $endDate: DateTime!,
  ) {
    workouts(startDate: $startDate, endDate: $endDate, market: $market_id) {
      id
      gym {
        id
        image
        name
      }
      spots {
        id
        member {
          id
          fname
          lname
          picture
        }
        scores {
          id value unit
        }
        reserved_at
        checkin_at
      }
      name
      writeup
      # teacher {
      #   id fname lname
      # }
      types {
        id name
      }
      start_at
      end_at
      cancelled_at
    }
  }
`;

function DayMarketWorkoutList ({
  scroll_y,
  refetchParent,
  day,
  market,
  onMemberPress,
  onWorkoutPress,
  onWorkoutScoresPress,
}) {
  const {
    loading,
    error,
    data = {},
    refetch,
  } = useQuery(
    GQL_QUERY_GET_LIST_DATA,
    {
      variables: {
        market_id: market.id,
        startDate: day.startOf('day').toISOString(),
        endDate: day.endOf('day').toISOString(),
      },
    }
  )

  if (error) return (<Text>{error.message}</Text>)

  const {
    workouts,
  } = data

  return (
    <Animated.ScrollView
      contentContainerStyle={{
        backgroundColor: colors.brandLight,
        paddingBottom: Constants.statusBarHeight,
      }}
      onScroll={
        Animated.event(
          [
            {
              nativeEvent: {
                contentOffset: {
                  y: scroll_y,
                }
              }
            }
          ],
          { useNativeDriver: false }
        )
      }
      scrollEventThrottle={16}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={() => {
            refetch()
            refetchParent()
          }}
        />
      }
    >
      {
        loading ? null : (
          <WorkoutList
            workouts={workouts}
            onMemberPress={onMemberPress}
            onWorkoutPress={onWorkoutPress}
            onWorkoutScoresPress={onWorkoutScoresPress}
          />
        )
      }
    </Animated.ScrollView>
  )
}

function App ({
  current_member,
}) {
  const navigation = React.useContext(NavigationContext)
  const [day, setDay] = React.useState(dayjs())
  const [market, setMarket] = React.useState(current_member?.market)
  const [view_scores_workout, setViewScoresWorkout] = React.useState(null)
  const [show_market_modal, setShowMarketModal] = React.useState(false)
  const { calendar_day_grid, day_calendar_start, day_calendar_end } = getCalendarInfoForDay(day)

  const row_height = (Dimensions.get('screen').width / 7) * .8
  const header_row_height = 30
  const day_row_height = 30
  const calendar_max_height = calendar_day_grid.length * row_height;
  const calendar_min_height = row_height;

  const scroll_y = new Animated.Value(0)

  const header_height = scroll_y.interpolate({
    inputRange: [0, calendar_max_height - calendar_min_height],
    outputRange: [calendar_max_height, calendar_min_height],
    extrapolate: 'clamp',
  })

  function getScrollviewPaddingTop(day) {
    const { calendar_day_grid } = getCalendarInfoForDay(day)
    const calendar_max_height = calendar_day_grid.length * row_height;
    return calendar_max_height + header_row_height + day_row_height
  }

  const [scrollview_padding_top, setScrollviewPaddingTop] = React.useState(getScrollviewPaddingTop(day))

  React.useEffect(function() {
    setScrollviewPaddingTop(getScrollviewPaddingTop(day))
  })

  React.useEffect(() => {
    refetch();
    const willFocusSubscription = navigation.addListener('focus', () => {
      refetch();
    });

    return willFocusSubscription;
  }, []);

  React.useEffect(() => {
    Notifications.getPermissionsAsync().then((settings) => {
      console.log(Notifications.IosAuthorizationStatus)
      // alert(`${settings.status} IOS: ${settings?.ios.status}`)
      const has_been_prompted_for_notifications = (
        settings.status !== 'undetermined'
        && (
          !settings.ios
          || settings?.ios.status !== Notifications.IosAuthorizationStatus.NOT_DETERMINED
        )
      )
      if (!has_been_prompted_for_notifications) {
        Alert.alert(
          'Please allow notifications',
          'Go to Profile > Settings > Push Notifications',
          [
            {
              text: "OK",
              onPress: () => {
                navigation.getParent().navigate(
                  'Profile',
                  {
                    screen: 'ProfileSettings',
                  }
                )
              }
            }
          ]
        )
      }
    })
  }, []);

  function toggleShowMarketModal() {
    setShowMarketModal(!show_market_modal)
  }

  const {
    loading,
    error,
    data = {},
    refetch,
  } = useQuery(
    GQL_QUERY_CALENDAR_DATA,
    {
      variables: {
        market_id: market.id,
        calendarStartDate: day_calendar_start.toISOString(),
        calendarEndDate: day_calendar_end.toISOString(),
      },
      fetchPolicy: 'network-only',
    }
  )

  if (error) {
    return (
      <View style={{ justifyContent: 'center', alignItems: 'center', flex: 1 }}>
        <Text>{error.message}</Text>
        <Text>Check your internet connection</Text>
        <Text>Close app and restart</Text>
      </View>
    )
  }

  const {
    currentMember,
  } = data

  return (
    <View
      style={{
        flex: 1,
        paddingTop: Constants.statusBarHeight,
        backgroundColor: colors.brandWhite,
      }}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: colors.brandLight,
        }}
      >
        <Calendar
          header_row_height={header_row_height}
          day_row_height={day_row_height}
          header_height={header_height}
          day={day}
          row_height={row_height}
          onDayPress={setDay}
          cellRender={(cell) => {
            const { day: row_day } = cell
            const day_is_selected = day.isSame(row_day, 'day')
            const member_day_spots = loading ? [] : currentMember.spots.filter((spot) => {
              const spot_day = dayjs(spot.workout.start_at)
              return spot_day.isSame(row_day, 'day')
            })
            const followed_member_day_spots = loading ? [] : currentMember.followed_member_spots.filter((spot) => {
              const spot_day = dayjs(spot.workout.start_at)
              return spot_day.isSame(row_day, 'day')
            })
            return (
              <View
                style={{
                  flex: 1,
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  borderBottomWidth: 2,
                  borderBottomColor: day_is_selected ? colors.brandDark : 'transparent',
                }}
              >
                <View
                  style={{
                    flex: 0,
                  }}
                >
                  <Text
                    style={{
                      color: day_is_selected ? 'black' : 'black',
                    }}
                  >
                    {row_day.date()}
                  </Text>
                </View>
                <View
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'flex-end',
                    justifyContent: 'flex-start',
                    padding: 0,
                  }}
                >
                  <Text
                    style={{
                      color: colors.brandSuccess,
                      fontSize: 15,
                      fontWeight: '800',
                    }}
                  >
                    {
                      member_day_spots.length > 0 ? '.' : null
                    }
                  </Text>
                  <Text
                    style={{
                      color: colors.brandPrimaryLight,
                      fontSize: 15,
                      fontWeight: '800',
                    }}
                  >
                    {
                      followed_member_day_spots.length > 0 ? (
                        followed_member_day_spots.map(() => '').join('')
                      ) : null
                    }
                  </Text>
                </View>
              </View>
            )
          }}
        />
        <Animated.View
          style={{
            height: header_height,
            marginTop: header_row_height + day_row_height,
          }}
        >
        </Animated.View>
        {
          loading ? null : (
            <View
              style={{
                backgroundColor: colors.brandWhite,
                flexDirection: 'row',
                borderBottomWidth: 1,
                borderBottomColor: colors.brandLight,
              }}
            >
              <TouchableOpacity
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 6,
                }}
                onPress={() => toggleShowMarketModal()}
              >
                <View
                  style={{
                    paddingRight: 4,
                  }}
                >
                  <Icon name='map-marker' size={20} color={colors.brandGray} />
                </View>
                <Text
                  style={{
                    color: colors.brandGray,
                  }}
                >
                  {market.name}
                </Text>
              </TouchableOpacity>
            </View>
          )
        }
        <DayMarketWorkoutList
          scroll_y={scroll_y}
          refetchParent={refetch}
          day={day}
          market={market}
          onMemberPress={(member) => navigation.navigate('WorkoutProfileScreen', { member })}
          onWorkoutPress={(workout) => navigation.navigate('WorkoutDetail', { workout_id: workout.id })}
          onWorkoutScoresPress={(workout) => setViewScoresWorkout(workout)}
        />
        {/*SCORES MODAL*/}
        <Modal
          visible={view_scores_workout !== null}
          animationType='slide'
          presentationStyle='pageSheet'
          onRequestClose={() => {
            setViewScoresWorkout(null);
          }}
        >
          <View
            style={{
              paddingBottom: Constants.statusBarHeight,
              flex: 1,
              justifyContent: 'space-between',
              backgroundColor: colors.brandLight,
            }}
          >
            {
              view_scores_workout !== null ? (
                <WorkoutDetail
                  onSpotPress={async () => {
                    setViewScoresWorkout(null)
                  }}
                  navigation={navigation}
                  workout_id={view_scores_workout.id}
                  showDescription={false}
                  showNotes={false}
                  showGymInfo={false}
                  prioritizeScoresEntered={true}
                />
              ) : null
            }
            <TouchableOpacity
              onPress={() => setViewScoresWorkout(null)}
              style={{
                backgroundColor: colors.brandPrimary,
                padding: 10,
              }}
            >
              <Text
                style={{
                  color: colors.brandWhite,
                  textAlign: 'center',
                }}
              >
                CLOSE
              </Text>
            </TouchableOpacity>
          </View>
        </Modal>
        <MarketModal
          visible={show_market_modal}
          onClose={() => setShowMarketModal(false)}
          onMarketSelected={(market) => {
            setMarket(market)
            setShowMarketModal(false)
          }}
          selectedMarket={market}
        />
      </View>
    </View>
  );
}
export default () => {
  return (
    <UserContext.Consumer>
      {({ current_member }) => (
        <App
          current_member={current_member}
        />
      )}
    </UserContext.Consumer>
  )
}
