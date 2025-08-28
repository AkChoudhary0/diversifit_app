import React from 'react';
import { View, ScrollView, Platform, Text } from 'react-native';
import { Button, Item, Label } from 'native-base';
import * as Calendar from 'expo-calendar'
import PickerModal from '../../Components/Picker'
import {
  getUseCalendar,
  getCalendarId,
  setUseCalendar,
  setCalendarId,
} from '../../Util'

import platformVariables from '../../native-base-theme/variables/platform'

const SectionLabel = (props) => (
  <View
    style={{
      paddingTop: 30,
      paddingBottom: 0,
      paddingHorizontal: 14,
    }}
  >
    <Text
      style={{
        fontWeight: "800",
        fontSize: 20,
      }}
    >
      {props.children}
    </Text>
  </View>
)

class ProfileCalendar extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      errorMessage: '',
      permissionStatus: null,
      calendars: null,
      useCalendar: null,
      calendarId: null,
      updating: false,
    }

    this.getStatus(props)
  }

  async getStatus(props = this.props) {
    const useCalendar = await getUseCalendar()
    const calendarId = await getCalendarId()
    const { status: permissionStatus } = await Calendar.requestCalendarPermissionsAsync()

    this.setState({
      permissionStatus,
      useCalendar,
      calendarId,
    })

    if (permissionStatus !== 'granted') {
      return
    }

    const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT)

    this.setState({
      calendars,
    })
  }

  requestPermission () {
    this.getStatus()
  }

  setCalendarId(calendarId) {
    return setCalendarId(calendarId).then(() => {
      this.setState({
        calendarId,
      })
    })
  }

  setUseCalendar(useCalendar) {
    return setUseCalendar(useCalendar).then(() => {
      this.setState({
        useCalendar,
      })
    })
  }

  render() {
    const {
      calendars,
      permissionStatus,
      errorMessage,
      updating,
    } = this.state

    let Content = <Text>Profile Calendar</Text>

    if (permissionStatus !== 'granted') {
      Content = (
        <Button block onPress={() => this.requestPermission()}>
          <Text>Allow Access to Calendar</Text>
        </Button>
      )
    }
    else if (calendars) {
      Content = (
        <View>
          <Item stackedLabel>
            <Label>Use Calendar</Label>
            <PickerModal
              value={this.state.useCalendar}
              options={[
                { label: 'Yes', value: true },
                { label: 'No', value: false },
              ]}
              placeholder="Yes/No"
              triggerTextStyle={{ fontSize: 16 }}
              onSelectValue={(value) => this.setUseCalendar(value)}
            />
          </Item>
          <Item stackedLabel>
            <Label>Calendar</Label>
            <PickerModal
              value={this.state.calendarId}
              options={calendars.map((calendar) => ({
                label: calendar.title,
                value: calendar.id,
              }))}
              placeholder="Calendar"
              triggerTextStyle={{ fontSize: 16 }}
              onSelectValue={(value) => this.setCalendarId(value)}
            />
          </Item>
        </View>
      )
    }

    return (
      <ScrollView
        style={{
          padding: 10,
        }}
      >
        {Content}
        {
          errorMessage.length > 0 ? (
            <Text>{errorMessage}</Text>
          ) : null
        }
      </ScrollView>
    )
  }
}

export default ProfileCalendar;
