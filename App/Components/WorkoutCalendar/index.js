import React, {Component} from 'react'
import {
  Text,
  ScrollView,
  View
} from 'react-native'
import moment from 'moment'

import Calendar from '../Calendar'

import platformVariables from '../../native-base-theme/variables/platform'

const _format = 'YYYY-MM-DD'

class WorkoutCalendar extends Component {
  constructor(props) {
    super(props)

    this.state = {
      selected: props.selected.clone(),
    }

    this.onDayPress = this.onDayPress.bind(this);
    this.onPressLeft = this.onPressLeft.bind(this);
    this.onPressRight = this.onPressRight.bind(this);
  }

  componentWillReceiveProps(nextProps) {
    this.setState({
      selected: nextProps.selected.clone(),
    })
  }

  onPressLeft(percent, _, forceUpdate) {
    if (percent < 100) {
      let newState = {
        selected: this.state.selected.clone().subtract(7, 'days'),
      }

      if (this.props.selected !== null) {
        newState.selected = this.props.selected.clone().subtract(7, 'days')
      }

      this.setState(newState, () => {
        this.sendDayPressAsMoment(newState.selected.clone(), forceUpdate)
      })
    }
    else {
      let newState = {
        selected: this.state.selected.clone().subtract(1, 'months'),
      }

      if (this.props.selected !== null) {
        newState.selected = this.props.selected.clone().subtract(1, 'months')
      }

      this.setState(newState, () => {
        this.sendDayPressAsMoment(newState.selected.clone(), forceUpdate)
      })
    }
  }
  onPressRight(percent, _, forceUpdate) {
    if (percent < 100) {
      let newState = {
        selected: this.state.selected.clone().add(7, 'days'),
      }

      if (this.props.selected !== null) {
        newState.selected = this.props.selected.clone().add(7, 'days')
      }

      this.setState(newState, () => {
        this.sendDayPressAsMoment(newState.selected.clone(), forceUpdate)
      })
    }
    else {
      let newState = {
        selected: this.state.selected.clone().add(1, 'months'),
      }

      if (this.props.selected !== null) {
        newState.selected = this.props.selected.clone().add(1, 'months')
      }

      this.setState(newState, () => {
        this.sendDayPressAsMoment(newState.selected.clone(), forceUpdate)
      })
    }
  }

  onDayPress(dayMoment, forceUpdate = () => {}) {
    this.sendDayPressAsMoment(dayMoment, forceUpdate)
  }

  sendDayPressAsMoment(dateMoment, forceUpdate){
    this.props.dayPress(dateMoment, forceUpdate);
  }

  render() {
    return (
      <Calendar
        selected={this.state.selected}
        markedDates={this.props.markedDates}
        onDayPress={this.onDayPress}
        onPressArrowLeft={this.onPressLeft}
        onPressArrowRight={this.onPressRight}
        colorSecondary={platformVariables.brandGray}
        colorMain={platformVariables.brandDark}
        currentDayColor={platformVariables.brandPrimary}
        selectedDayBackgroundColor={platformVariables.brandPrimary}
        selectedDayTextColor={platformVariables.brandWhite}
        dayBackgroundColor={'transparent'}
        arrowIconColor={platformVariables.brandPrimary}
        wrapperStyle={{
          backgroundColor: platformVariables.brandWhite,
          shadowOpacity: 0.75,
          shadowRadius: 5,
          shadowColor: platformVariables.brandGray,
          shadowOffset: { height: 0, width: 0 },
          elevation: 4,
        }}
      />
    );
  }
}

export default WorkoutCalendar
