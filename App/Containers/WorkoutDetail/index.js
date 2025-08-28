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
  KeyboardAvoidingView,
  TextInput,
} from 'react-native';
import Html from 'react-native-render-html';
import Icon from 'react-native-vector-icons/FontAwesome';
import { gql } from '@apollo/client';
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';
import daysjs from 'dayjs';
import numeral from 'numeral';
import Constants from 'expo-constants'

import WorkoutSpot from '../WorkoutSpot'
import WorkoutSpotCancel from '../WorkoutSpotCancel'
import WorkoutCheckin from '../WorkoutCheckin'
import TextareaInput from '../TextareaInput'
import EditSpotScores from '../EditSpotScores'
import GymSpotsForDay from '../GymSpotsForDay'

import platformVariables from '../../native-base-theme/variables/platform'

import {
  getSpotScoreUnitDisplayText,
} from '../../helpers'

import { MemberProfilePicture } from '../../Components/MemberProfilePicture'

const styles = StyleSheet.create({
  spotItemAvatar: {
    width: 30,
    height: 30,
  }
})

const SPOT_VIEW = 'spot'
const UNSPOT_VIEW = 'unspot'
const CHECKIN_VIEW = 'checkin'



const SectionHeader = ({
  children,
}) => (
  <View
    style={{
      paddingTop: 10,
    }}
  >
    <Text
      style={{
        color: platformVariables.brandGray,
        fontSize: 16,
      }}
    >
      {children}
    </Text>
  </View>
)

const GymInfoWrapper = ({
  children,
}) => (
  <View
    style={{
      paddingBottom: 12,
    }}
  >
    {children}
  </View>
)

const GymInfoLabel = ({
  children,
}) => (
  <View
    style={{
      paddingBottom: 2,
    }}
  >
    <Text
      style={{
        color: platformVariables.brandDark,
        fontSize: 14,
      }}
    >
      {children}
    </Text>
</View>
)

const SpotButton = ({
  iconName,
  text,
  onPress,
  color,
}) => (
  <TouchableOpacity
    onPress={onPress}
    style={{
      paddingHorizontal: 10,
    }}
  >
    {
      text ? (
        <Text>{text}</Text>
      ) : (
        <Icon
          style={{
            color,
          }}
          size={24}
          name={iconName}
          solid
        />
      )
    }
  </TouchableOpacity>
)

const OpenMapsButton = ({
  children,
  onPress,
}) => (
  <TouchableOpacity
    onPress={onPress}
    style={{

    }}
  >
    {children}
  </TouchableOpacity>
)

class WorkoutDetail extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      savingNote: false,
      refreshing: false,
      selectedSpot: null,
      modalVisible: false,
      editScoreModalVisible: false,
      modalView: SPOT_VIEW,
    }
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

  setModalVisible(visible) {
    this.setState({
      modalVisible: visible
    })
    this.props.data.refetch()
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
          ]} name='user' />
      }
      text = <Text>{spot.member.fname} {spot.member.lname}</Text>
    }

    const scoreTextString = [].concat(spot.scores).sort((a, b) => {
      const a_created_dayjs = daysjs(a.created_at)
      const b_created_dayjs = daysjs(b.created_at)
      return a_created_dayjs > b_created_dayjs ? 1 : -1
    }).reduce((a, score) => {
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

  canScheduleWorkout() {
    const {
      workout,
      currentMember,
    } = this.props.data
    if (!workout) {
      return 'Workout not found'
    }
    const alreadyReserved = (workout.spots || []).reduce((acc, spot) => (
      (spot.member && spot.member.id === currentMember.id) || acc
    ), false)
    if (alreadyReserved) {
      return 'You have already reserved a spot for this class'
    }

    const now = daysjs()
    const workoutDate = daysjs(workout.start_at)
    const hasAlreadyStarted = workoutDate.isBefore(now)
    const isDiversiFITWorkout = /diversiFIT/.test(workout.gym.name)
    const isTooFarOut = workoutDate.isAfter(now.add(2, 'week'), 'day')

    if (!isDiversiFITWorkout) {
      if (hasAlreadyStarted) {
        return 'This workout has already started'
      }
      if (isTooFarOut) {
        return 'You may only reserve spots 2 weeks out'
      }
    }

    return true
  }

  async handleSpotPress(spot) {
    const onSpotPress = this.props.onSpotPress ?
      this.props.onSpotPress
    : () => Promise.resolve()

    const stopSpotIfCannotSchedule = (next) => {
      const canScheduleWorkout = this.canScheduleWorkout()
      if (canScheduleWorkout !== true) {
        Alert.alert(
          'You cannot reserve this spot',
          canScheduleWorkout,
          [
            {
              text: 'OK',
              onPress: () => console.log('OK Pressed'),
            },
          ],
          { cancelable: true }
        )
      }
      else {
        next()
      }
    }

    this.setState({
      selectedSpot: spot,
      modalView: SPOT_VIEW,
    }, () => {
      if (spot.reserved_at === null) {
        stopSpotIfCannotSchedule(() => this.setModalVisible(true))
      }
      else {
        this.props.navigation.navigate('WorkoutProfileScreen', { member: spot.member })
      }
      onSpotPress()
    })
  }

  canCancelWorkout() {
    const {
      workout,
      currentMember,
    } = this.props.data
    if (!workout) {
      return 'Workout not found'
    }

    const now = daysjs()
    const workoutDate = daysjs(workout.start_at)
    const hasAlreadyStarted = workoutDate.isBefore(now)
    const isDiversiFITWorkout = /diversiFIT/.test(workout.gym.name)

    if (!isDiversiFITWorkout) {
      if (hasAlreadyStarted) {
        return 'This workout has already started'
      }
    }

    return true
  }

  handleSpotCancelPress(spot) {
    const stopCancelIfCannotCancel = (next) => {
      const canCancelWorkout = this.canCancelWorkout()
      if (canCancelWorkout !== true) {
        Alert.alert(
          'You cannot cancel',
          canCancelWorkout,
          [
            {
              text: 'OK',
              onPress: () => console.log('OK Pressed'),
            },
          ],
          { cancelable: true }
        )
      }
      else {
        next()
      }
    }
    this.setState({
      selectedSpot: spot,
      modalView: UNSPOT_VIEW,
    }, () => {
      stopCancelIfCannotCancel(() => this.setModalVisible(true))
    })
  }

  canCheckinWorkout() {
    const {
      workout,
    } = this.props.data
    if (!workout) {
      return 'Workout not found'
    }

    const now = daysjs()
    const workoutDate = daysjs(workout.start_at)
    // const workoutEndDate = daysjs(workout.end_at)
    const windowNotOpen = workoutDate.diff(now, 'minutes') > 30
    // const windowClosed = now.diff(workoutEndDate, 'minutes') > 30
    if (windowNotOpen) {
      return 'You can only checkin for workouts 30 minutes before'
    }

    return true
  }

  handleCheckinPress(spot) {
    const stopCheckinIfCannotCheckin = (next) => {
      const canCheckinWorkout = this.canCheckinWorkout()
      if (canCheckinWorkout !== true) {
        Alert.alert(
          'You cannot checkin',
          canCheckinWorkout,
          [
            {
              text: 'OK',
              onPress: () => console.log('OK Pressed'),
            },
          ],
          { cancelable: true }
        )
      }
      else {
        next()
      }
    }
    this.setState({
      selectedSpot: spot,
      modalView: CHECKIN_VIEW,
    }, () => {
      stopCheckinIfCannotCheckin(() => this.setModalVisible(true))
    })
  }

  openMaps () {
    const {
      street1,
      street2,
      city,
      state,
      zip,
      lat,
      lng,
    } = this.props.data.workout.gym.location
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' })
    const latLng = `${lat},${lng}`
    const label = `${street1}${street2 ? `, ${street2}` : ''}, ${city}, ${state} ${zip}`

    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`,
    })

    Linking.openURL(url)
  }

  filterSpotsWithoutScores(spot) {
    if (this.props.prioritizeScoresEntered) {
      return spot.member && spot.scores
    }
    return true
  }

  render() {
    const {
      workout,
      currentMember,
    } = this.props.data

    if (!workout) {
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
      showDescription = true,
      showSpots = true,
      showOthersWhoWent = true,
      showNotes = true,
      showGymInfo = true,
      prioritizeScoresEntered = false,
    } = this.props

    const {
      gym,
    } = workout

    const cancelViolationWindowMinutes = gym.cancel_violation_window === null ? 480 : gym.cancel_violation_window

    const {
      street1,
      street2,
      city,
      state,
      zip,
      lat,
      lng,
    } = gym.location

    let memberSpot = null
    for (const spot of workout.spots) {
      const isCurrentMembersSpot = (
        spot.member &&
        (spot.member.id === currentMember.id)
      )

      if (isCurrentMembersSpot) {
        memberSpot = spot
      }
    }

    const workoutDate = daysjs(workout.start_at)
    const now = daysjs()

    return (
      <KeyboardAvoidingView
        style={{
          flex: 1,
          paddingHorizontal: 4,
          backgroundColor: platformVariables.brandLight,
        }}
        behavior='padding'
        keyboardVerticalOffset={10}
        enabled
      >
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={this.state.refreshing}
              onRefresh={() => this.refetchData()}
            />
          }
        >
          {
            workout.cancelled_at ? (
              <View
                style={{
                  marginVertical: 10,
                  padding: 10,
                  backgroundColor: platformVariables.brandDanger,
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    textAlign: 'center',
                    color: platformVariables.brandWhite,
                  }}
                >
                  CANCELLED
                </Text>
              </View>
            ) : null
          }
          {
            showDescription ? (
              <React.Fragment>
                <SectionHeader>
                  DESCRIPTION
                </SectionHeader>
                <View
                  style={{
                    paddingTop: 10,
                  }}
                >
                  <View
                    style={{
                      flex: 0,
                      backgroundColor: platformVariables.brandWhite,
                      padding: 10,
                    }}
                  >
                    <Html
                      contentWidth={Dimensions.get('window').width}
                      source={{ html: workout.writeup || '<div>No description</div>'}}
                    />
                  </View>
                </View>
              </React.Fragment>
            ) : null
          }
          {
            showSpots ? (
              <React.Fragment>
                <SectionHeader>
                  {prioritizeScoresEntered ? 'SCORES' : 'SPOTS'}
                </SectionHeader>
                <View
                  style={{
                    paddingTop: 10,
                  }}
                >
                  {
                    workout.spots.length === 0 ? (
                      <View
                        style={{
                          flex: 1,
                          paddingTop: 10,
                          paddingBottom: 10,
                        }}
                      >
                        <Text>No Spots Available</Text>
                      </View>
                    ) : null
                  }
                  {workout.spots
                    .filter(this.filterSpotsWithoutScores.bind(this))
                    .map((spot, index) => {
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
                          borderBottomWidth: index < workout.spots.length - 1 ? 1 : 0,
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          backgroundColor: platformVariables.brandWhite,
                        }}
                        onPress={async () => {
                          this.handleSpotPress(spot)
                        }}
                      >
                        {this.getSpotItem(spot)}
                        {
                          isCurrentMembersSpot ? (
                            <View
                              style={{
                                flexDirection: 'row',
                              }}
                            >
                              {
                                now > workoutDate ? (
                                  <TouchableOpacity
                                    onPress={() => this.setState({ editScoreModalVisible: true })}
                                    style={{
                                      backgroundColor: platformVariables.brandInfo,
                                      padding: 4,
                                      borderRadius: 2,
                                    }}
                                  >
                                    <Text
                                      style={{
                                        color: platformVariables.brandWhite,
                                      }}
                                    >
                                      {spot.scores.length > 0 ? 'Edit' : 'Add'} Score
                                    </Text>
                                  </TouchableOpacity>
                                ) : (
                                  <React.Fragment>
                                    <SpotButton
                                      color={platformVariables.brandDanger}
                                      iconName='minus-square'
                                      onPress={() => this.handleSpotCancelPress(spot)}
                                    />
                                    <SpotButton
                                      color={spot.checkin_at ? platformVariables.brandSuccess : platformVariables.brandLightGray}
                                      iconName='check-circle'
                                      onPress={() => {
                                        if (spot.checkin_at) {
                                          alert('Thanks for checking in!')
                                          return
                                        }
                                        this.handleCheckinPress(spot)
                                      }}
                                    />
                                  </React.Fragment>
                                )
                              }

                            </View>
                          ) : null
                        }
                      </TouchableOpacity>
                    )
                  })}
                </View>
              </React.Fragment>
            ) : null
          }
          {
            showOthersWhoWent ? (
              <React.Fragment>
                <SectionHeader>
                  OTHERS {workoutDate.startOf('day') >= now.startOf('day') ? 'GOING' : 'WHO WENT'} {workoutDate.startOf('day') === now.startOf('day') ? 'TODAY' : workoutDate.format('ddd, MMM Do').toUpperCase()}
                </SectionHeader>
                <View
                  style={{
                    paddingTop: 10,
                  }}
                >
                  <GymSpotsForDay
                    gym_id={gym.id}
                    date={workout.start_at}
                    hideWorkoutId={workout.id}
                    hideUnbooked
                    spotPressed={async (spot) => {
                      this.handleSpotPress(spot)
                    }}
                    prioritizeScoresEntered={prioritizeScoresEntered}
                  />
                </View>
              </React.Fragment>
            ) : null
          }
          {
            (memberSpot && showNotes) ? (
              <React.Fragment>
                <SectionHeader>
                  NOTES
                </SectionHeader>
                <View
                  style={{
                    paddingTop: 10,
                  }}
                >
                  {
                    memberSpot ? (
                      <View>
                        <TextareaInput
                          key={memberSpot.id}
                          disabled={this.state.savingNote}
                          defaultValue={memberSpot.note ? memberSpot.note.content : ''}
                          saveText={this.state.savingNote ? (
                            <ActivityIndicator size='small' />
                          ) : null}
                          save={(value) => {
                            this.setState({
                              savingNote: true,
                            }, () => {
                              this.props.updateSpotNote({
                                variables: {
                                  spot_id: memberSpot.id,
                                  content: value,
                                },
                              }).then(() => {
                                this.setState({
                                  savingNote: false,
                                })
                              })
                            })
                          }}
                          textInputProps={{
                            placeholder: '150lbs. for 6',
                            style: {
                              borderTopWidth: 0,
                              borderBottomWidth: 0,
                              fontSize: 16,
                              height: 150,
                              textAlignVertical: 'top',
                            },
                            multiline: true,
                          }}
                        />
                      </View>
                    ) : null
                  }
                </View>
              </React.Fragment>
            ) : null
          }
          {
            showGymInfo ? (
              <View
                style={{
                  paddingTop: 10,
                  marginTop: 20,
                  borderTopWidth: 1,
                  borderTopColor: platformVariables.brandLightGray,
                }}
              >
                <SectionHeader>
                  GYM INFO
                </SectionHeader>
                <View
                  style={{
                    paddingTop: 10,
                  }}
                >
                  <GymInfoWrapper>
                    <GymInfoLabel>CANCEL VIOLATION WINDOW</GymInfoLabel>
                    <Text>
                      {
                        cancelViolationWindowMinutes > 0 ? (
                          `${numeral(cancelViolationWindowMinutes / 60).format('0')} hours`
                        ) : 'None'
                      }
                    </Text>
                  </GymInfoWrapper>
                  {
                    this.props.data.workout.gym.location ? (
                      <GymInfoWrapper>
                        <GymInfoLabel>LOCATION</GymInfoLabel>
                        <OpenMapsButton onPress={() => this.openMaps()}>
                          <Text
                            style={{
                              color: platformVariables.brandInfo,
                            }}
                          >
                            {`${street1}${street2 ? `, ${street2}` : ''}, ${city}, ${state} ${zip}`}
                          </Text>
                        </OpenMapsButton>
                      </GymInfoWrapper>
                    ) : null
                  }
                </View>
              </View>
            ) : null
          }
          {/* Modal */}
          <Modal
            animationType='slide'
            transparent={false}
            visible={this.state.modalVisible}
            onRequestClose={() => {
              this.setModalVisible(false);
            }}
          >
            <View
              style={{
                marginTop: 22,
                flex: 1,
              }}
            >
              <View style={{ flex: 1 }}>
                {
                  this.state.modalView === SPOT_VIEW ? (
                    <WorkoutSpot
                      workout={workout}
                      spot={this.state.selectedSpot}
                      requestClose={() => this.setModalVisible(false)}
                    />
                  ) : null
                }
                {
                  this.state.modalView === UNSPOT_VIEW ? (
                    <WorkoutSpotCancel
                      workout={workout}
                      spot={this.state.selectedSpot}
                      requestClose={() => this.setModalVisible(false)}
                    />
                  ) : null
                }
                {
                  this.state.modalView === CHECKIN_VIEW ? (
                    <WorkoutCheckin
                      workout={workout}
                      spot={this.state.selectedSpot}
                      requestClose={() => this.setModalVisible(false)}
                    />
                  ) : null
                }
              </View>
            </View>
          </Modal>
          {
            /* Score Modal */
            memberSpot ? (
              <Modal
                animationType='slide'
                transparent={false}
                visible={this.state.editScoreModalVisible}
                onRequestClose={() => {
                  this.setState({ editScoreModalVisible: false })
                }}
              >
                <View
                  style={{
                    paddingVertical: Constants.statusBarHeight,
                    flex: 1,
                  }}
                >
                  <EditSpotScores spot_id={memberSpot.id} />
                  <View
                    style={{
                      padding: 10,
                    }}
                  >
                    <TouchableOpacity
                      onPress={() => this.setState({ editScoreModalVisible: false })}
                      style={{
                        backgroundColor: platformVariables.brandPrimary,
                        padding: 10,
                      }}
                    >
                      <Text
                        style={{
                          color: platformVariables.brandWhite,
                          textAlign: 'center',
                        }}
                      >
                        DONE
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Modal>
            ) : null
          }
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }
}

export default compose(
  graphql(
    gql`
      query GetWorkoutDetailData($workoutid: ID!) {
        currentMember {
          id fname
        }
        workout(id: $workoutid) {
          id
          gym {
            id
            name
            view_key
            cancel_violation_window
            location {
              street1
              street2
              city
              state
              zip
              lat
              lng
            }
          }
          name
          writeup
          # teacher {
          #   id fname lname
          # }
          start_at
          end_at
          cancelled_at
          spots {
            id member {
              id fname lname picture
            } reserved_at checkin_at
            note {
              id content
            }
            scores {
              id value unit created_at
            }
          }
        }
      }
    `, {
      options: (props) => ({
        variables: {
          workoutid: props.workout_id
        }
      })
    }
  ),
  graphql(
    gql`
      mutation UpdateSpotNote(
        $spot_id: ID
        $content: String
      ) {
        updateSpotNote(
          spot_id: $spot_id
          content: $content
        ) {
          id note {
            id content
          }
        }
      }
    `, {
      name: 'updateSpotNote',
    }
  ),
)(WorkoutDetail);
