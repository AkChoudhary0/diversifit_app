import React from 'react'
import { View, Text } from 'react-native'

import ProfileDetail from '../ProfileDetail'

class WorkoutProfileScreen extends React.Component {
  constructor(props) {
    super(props);
  }

  spotPressed(spot) {
    if (
      this.props.navigation &&
      this.props.navigation.navigate
    ) {
      this.props.navigation.navigate('WorkoutDetail', { workout_id: spot.workout.id })
    }
  }

  render() {
    console.log(this.props)
    if (
      !this.props.navigation ||
      !this.props.member ||
      !this.props.member.id
    ) {
      return (
        <View>
          <Text>Member not found...</Text>
        </View>
      )
    }

    return (
      <ProfileDetail
        spotPressed={(spot) => this.spotPressed(spot)}
        member={this.props.member}
      />
    )
  }
}

export default WorkoutProfileScreen;
