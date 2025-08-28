import React from 'react'
import { ScrollView, RefreshControl } from 'react-native'
import moment from 'moment-timezone'

import CardList, { CardListPlaceholder } from './CardList'

import platformVariables from '../../native-base-theme/variables/platform'

class WorkoutCardList extends React.Component {
  getHoursOfOperationSlots() {
    const {
      gyms,
      date,
    } = this.props
    const slots = []
    for (const gym of gyms) {
      if (gym.show_hours_of_operation) {
        // get start middle and end
        const hours = gym.hours_of_operation[date.format('dddd').toLowerCase()].split('-')
        let gym_slots = {} // each key will have a slot
        let open = null
        let close = null
        // '00:00-00:00' means it's closed
        if (
          hours[0] === '00:00' &&
          hours[1] === '00:00'
        ) {
          gym_slots.open = moment.tz(gym.timezone)
            .set('date', date.get('date'))
            .set('hour', 9)
            .set('minute', 0)
            .startOf('minute')
        }
        else {
          // set to date of the local moment()
          open = moment.tz(gym.timezone)
            .set('date', date.get('date'))
            .set('hour', parseInt(hours[0].split(':')[0], 10))
            .set('minute', parseInt(hours[0].split(':')[1], 10))
            .startOf('minute')
          close = open.clone()
            .set('hour', parseInt(hours[1].split(':')[0], 10))
            .set('minute', parseInt(hours[1].split(':')[1], 10))
          const middle = close.clone()
            .set('hour', Math.ceil((close.get('hour') + open.get('hour')) / 2))

          gym_slots.open = open
          gym_slots.close = close
        }

        for (const slot of Object.keys(gym_slots)) {
          slots.push({
            cancelled_at: null,
            hours_of_operation: {
              open,
              close,
            },
            end_at: close ? close.format() : null,
            gym: gym,
            id: `${gym.id}:${slot}`,
            name: gym.name,
            spots: [],
            start_at: gym_slots[slot].format(),
            types: [],
            writeup: '',
          })
        }
      }
    }
    return slots
  }
  render() {
    const {
      member,
      workouts,
    } = this.props
    const {
      selectedGyms,
      selectedWorkoutTypes
    } = this.props
    const filteredWorkouts = [].concat(workouts || []).filter(workout => {
      let passesGymFilter = (selectedGyms.length === 0)
      if (!passesGymFilter && selectedGyms.find(gym => gym.id === workout.gym.id) !== undefined) {
        passesGymFilter = true
      }

      let passesTypeFilter = (selectedWorkoutTypes.length === 0)
      if (!passesTypeFilter && selectedWorkoutTypes.find(type => workout.types.map(t => t.id).indexOf(type.id) > -1) !== undefined) {
        passesTypeFilter = true
      }

      return passesGymFilter && passesTypeFilter
    })

    const hoursOfOperationSlots = this.getHoursOfOperationSlots()

    return (
      <CardList
        member={member}
        hoursOfOperationSlots={hoursOfOperationSlots}
        workouts={filteredWorkouts}
        workoutPressed={this.props.workoutPressed}
        memberPressed={this.props.memberPressed}
        workoutHoursOfOperationPressed={this.props.workoutHoursOfOperationPressed}
      />
    )
  }
}

export default WorkoutCardList
export { CardListPlaceholder as WorkoutCardListPlaceholder }
