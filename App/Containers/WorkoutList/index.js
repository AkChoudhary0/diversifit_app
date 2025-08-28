import React from 'react';
import { Text, ScrollView, View, TouchableOpacity, Modal, RefreshControl } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import moment from 'moment';

import platformVariables from '../../native-base-theme/variables/platform'

import WorkoutCalendar from '../../Components/WorkoutCalendar'
import WorkoutCardList, { WorkoutCardListPlaceholder } from '../../Components/WorkoutCardList'
import PickerModal from '../../Components/Picker'

class WorkoutList extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      refreshing: false,
      selectedGyms: [],
      selectedWorkoutTypes: [],
      modalVisible: false,
    }
  }


  setModalVisible(visible) {
    this.setState({modalVisible: visible});
  }

  navigateToWorkout(workout) {
    this.props.navigation.navigate('WorkoutDetail', { workout_id: workout.id })
  }

  navigateToMember(member) {
    this.props.navigation.navigate('WorkoutProfileScreen', { member })
  }

  navigateToWorkoutHoursOfOperation(gym) {
    this.props.navigation.navigate('WorkoutHoursOfOperationDetail', { gym })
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
      selectedGyms,
      selectedWorkoutTypes,
    } = this.state
    const filterExists = (selectedGyms.length > 0 || selectedWorkoutTypes.length > 0)

    const markedDates = {}

    const {
      gyms,
      workout_types,
      currentMember,
      workouts,
      markets = [],
    } = this.props.data

    const {
      selectedDay, // moment
      selectedMarket, // string
    } = this.props

    const selectedMarketNameId = markets.find((market) => market.id === selectedMarket)

    let WORKOUT_LIST = <WorkoutCardListPlaceholder numItems={2} />
    if (
      !this.props.data.loading &&
      currentMember &&
      workouts &&
      workout_types &&
      gyms
    ) {
      WORKOUT_LIST = (
        <WorkoutCardList
          date={selectedDay}
          member={currentMember}
          gyms={gyms}
          workouts={workouts}
          selectedGyms={selectedGyms}
          selectedWorkoutTypes={selectedWorkoutTypes}
          workoutPressed={(workout) => this.navigateToWorkout(workout)}
          memberPressed={(member) => this.navigateToMember(member)}
          workoutHoursOfOperationPressed={(gym) => this.navigateToWorkoutHoursOfOperation(gym)}
          refetchData={() => this.refetchData()}
          refreshing={this.state.refreshing}
        />
      )
    }
    const spots = currentMember ? currentMember.spots : []
    spots.forEach((spot) => {
      if (!markedDates[moment(spot.workout.start_at).format('YYYY-MM-DD')]) {
        markedDates[moment(spot.workout.start_at).format('YYYY-MM-DD')] = []
      }
      markedDates[moment(spot.workout.start_at).format('YYYY-MM-DD')].push(
        ({ isSelected }) => isSelected ? platformVariables.brandWhite : platformVariables.brandPrimary
      )
    })

    return (
      <View style={{ flex: 1, backgroundColor: platformVariables.brandLight }}>
        <View style={{
          flex: 0,
          zIndex: 2,
        }}>
          <WorkoutCalendar
            markedDates={markedDates}
            calendarStyle={{}}
            calendarTheme={{
              selectedDayBackgroundColor: platformVariables.brandPrimary,
              arrowColor: platformVariables.brandPrimary,
            }}
            selected={selectedDay}
            dayPress={this.props.dayPress}
          />
        </View>

        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={this.state.refreshing}
              onRefresh={() => this.refetchData()}
            />
          }
          style={{
            flex: 1,
            zIndex: 0,
          }}
        >
          <View
            style={{
              flex: 0,
              padding: 4,
              flexDirection: 'row',
              justifyContent: 'space-between'
            }}
          >
            {
              markets.length > 1 ? (
                <PickerModal
                  value={this.props.market}
                  options={markets.map((market) => ({
                    label: market.name,
                    value: market.id,
                  }))}
                  placeholder='Market'
                  containerStyle={{
                    padding: 10,
                  }}
                  onSelectValue={value => this.props.marketPress(value)}
                >
                  <Text
                    style={{
                      textAlign: 'left',
                      color: filterExists ? platformVariables.brandPrimary : platformVariables.brandGray,
                    }}
                  >
                    <Icon style={{
                      width: 'auto',
                      fontSize: 20,
                      color: filterExists ? platformVariables.brandPrimary : platformVariables.brandGray
                    }} name="map-marker" />
                    &nbsp;{selectedMarketNameId ? selectedMarketNameId.name : 'Market'}
                  </Text>
                </PickerModal>
              ) : null
            }
            <TouchableOpacity
              onPress={() => {
                this.setModalVisible(true);
              }}>
              <View style={{
                padding: 10,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
                <Text
                  style={{
                    textAlign: 'right',
                    color: filterExists ? platformVariables.brandPrimary : platformVariables.brandGray,
                  }}
                >
                  <Icon style={{
                    width: 'auto',
                    fontSize: 20,
                    color: filterExists ? platformVariables.brandPrimary : platformVariables.brandGray
                  }} name="filter" />
                    &nbsp;Filter
                </Text>
              </View>
            </TouchableOpacity>
          </View>
          {WORKOUT_LIST}
        </ScrollView>
        {/* Filter Modal */}
        <Modal
          animationType="slide"
          transparent={false}
          visible={this.state.modalVisible}
          onRequestClose={() => {
            this.setModalVisible(false);
          }}>
          <View style={{ marginTop: 22, flex: 1 }}>
            <View style={{ flex: 1 }}>
              {/* Gyms */}
              <View>
                <View
                  style={{
                    padding: 4,
                  }}
                >
                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: 20 }}>Gyms</Text>
                    <TouchableOpacity
                      onPress={() => {
                        this.setState({ selectedGyms: [] })
                      }}>
                      <View style={{ padding: 4 }}>
                        <Text style={{ color: platformVariables.brandGray }}>clear</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  {(gyms || []).map(gym => (
                      <View
                        key={gym.id}
                        style={{
                          padding: 4,
                        }}
                      >
                        <TouchableOpacity
                          onPress={() => {
                            const index = selectedGyms.indexOf(gym)
                            if (index > -1) {
                              selectedGyms.splice(index, 1)
                            }
                            else {
                              selectedGyms.push(gym)
                            }
                            this.setState({ selectedGyms: [...selectedGyms] })
                          }}>
                        <View style={{
                          padding: 8,
                          backgroundColor: selectedGyms.indexOf(gym) > -1 ? platformVariables.brandPrimary : platformVariables.brandLight,
                        }}>
                          <Text style={{
                            color: selectedGyms.indexOf(gym) > -1 ? platformVariables.brandWhite : platformVariables.brandGray
                          }}>
                            {gym.name}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
              {/* Types */}
              <View>
                <View
                  style={{
                    padding: 4,
                  }}
                >
                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: 20 }}>Workout Types</Text>
                    <TouchableOpacity
                      onPress={() => {
                        this.setState({ selectedWorkoutTypes: [] })
                      }}>
                      <View style={{ padding: 4 }}>
                        <Text style={{ color: platformVariables.brandGray }}>clear</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  {(workout_types || []).map(workoutType => (
                      <View
                        key={workoutType.id}
                        style={{
                          padding: 4,
                        }}
                      >
                        <TouchableOpacity
                          onPress={() => {
                            const index = selectedWorkoutTypes.indexOf(workoutType)
                            if (index > -1) {
                              selectedWorkoutTypes.splice(index, 1)
                            }
                            else {
                              selectedWorkoutTypes.push(workoutType)
                            }
                            this.setState({ selectedWorkoutTypes: [...selectedWorkoutTypes] })
                          }}>
                        <View style={{
                          padding: 8,
                          backgroundColor: selectedWorkoutTypes.indexOf(workoutType) > -1 ? platformVariables.brandPrimary : platformVariables.brandLight,
                        }}>
                          <Text style={{
                            color: selectedWorkoutTypes.indexOf(workoutType) > -1 ? platformVariables.brandWhite : platformVariables.brandGray
                          }}>
                            {workoutType.name}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => {
                this.setModalVisible(!this.state.modalVisible);
              }}>
              <Text>Done</Text>
            </TouchableOpacity>
          </View>
        </Modal>

      </View>
    );
  }
}

export default graphql(
  gql`
    query GetWorkoutListData (
      $startDate: DateTime!,
      $endDate: DateTime!,
      $calendarStartDate: DateTime!,
      $calendarEndDate: DateTime!,
      $market: ID!
    ) {
      currentMember {
        id
        spots(startDate: $calendarStartDate, endDate: $calendarEndDate) {
          id workout { id start_at }
        }
      }
      workouts(startDate: $startDate, endDate: $endDate, market: $market) {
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
      workout_types {
        id
        name
      }
      gyms(market: $market) {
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
      markets {
        id name
      }
    }
  `, {
    options: ({ selectedDay, selectedMarket }) => {
      return {
        variables: {
          startDate: selectedDay.startOf('day').toISOString(),
          endDate: selectedDay.endOf('day').toISOString(),
          calendarStartDate: selectedDay.clone().startOf('month').toISOString(),
          calendarEndDate: selectedDay.clone().endOf('month').toISOString(),
          market: selectedMarket,
        },
      }
    },
  }
)(WorkoutList);
