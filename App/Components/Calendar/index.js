import React from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import Icon from 'react-native-vector-icons/FontAwesome'
import moment from 'moment'


const headerRowViewStyle = {
  flexDirection: 'row',
  justifyContent: 'space-around',
}
const headerCellViewStyle = {
  padding: 16,
}
const headerRowTextStyle = {
  textAlign: 'center',
}
const rowViewStyle = {
  flexDirection: 'row',
  justifyContent: 'space-around',
}
const cellViewStyle = {
  flex: 1,
}
const cellTextStyle = {
  textAlign: 'center',
}
const cellDayViewStyle = {
  flex: 1,
  padding: 6,
}
const cellDayTextStyle = {
  textAlign: 'center',
}

class Calendar extends React.Component {
  constructor() {
    super()
  }
  renderDayNames() {
    return (
      <View style={rowViewStyle}>
        <View style={cellViewStyle}>
          <Text style={cellTextStyle}>S</Text>
        </View>
        <View style={cellViewStyle}>
          <Text style={cellTextStyle}>M</Text>
        </View>
        <View style={cellViewStyle}>
          <Text style={cellTextStyle}>T</Text>
        </View>
        <View style={cellViewStyle}>
          <Text style={cellTextStyle}>W</Text>
        </View>
        <View style={cellViewStyle}>
          <Text style={cellTextStyle}>T</Text>
        </View>
        <View style={cellViewStyle}>
          <Text style={cellTextStyle}>F</Text>
        </View>
        <View style={cellViewStyle}>
          <Text style={cellTextStyle}>S</Text>
        </View>
      </View>
    )
  }
  renderNotCurrentMonthDay(dayMoment) {
    return this.renderDay(dayMoment, {
      color: this.props.colorSecondary,
    })
  }
  renderCurrentMonthDay(dayMoment) {
    return this.renderDay(dayMoment)
  }
  renderDay(dayMoment, style = {}) {
    const nowMoment = moment()
    const isToday = dayMoment.isSame(nowMoment, 'day')
    const markers = this.props.markedDates[dayMoment.format('YYYY-MM-DD')] || []
    const isSelected = this.props.selected.isSame(dayMoment, 'day')
    return (
      <TouchableOpacity
        key={dayMoment.format('YYYY-MM-DD')}
        style={{
          ...cellDayViewStyle,
          backgroundColor: isSelected ? this.props.selectedDayBackgroundColor : this.props.dayBackgroundColor,
        }}
        onPress={() => this.props.onDayPress(dayMoment)}
      >
          <View>
            <Text
              style={{
                ...cellDayTextStyle,
                color: isSelected ? this.props.selectedDayTextColor : (isToday ? this.props.currentDayColor : this.props.colorMain),
                ...style,
              }}
            >
              {dayMoment.date()}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
            }}
          >
            {
              markers.length > 0 ? (
                markers.map((color, index) => (
                  <Text
                    key={index}
                    style={{
                      ...cellDayTextStyle,
                      ...style,
                      color: color({
                        isToday,
                        isSelected,
                      }),
                    }}
                  >
                    •
                  </Text>
                ))
              ) : (
                <Text> </Text>
              )
            }
          </View>
      </TouchableOpacity>
    )
  }
  renderDays() {
    const startOfMonthMoment = this.props.selected.clone().startOf('month')
    const endOfMonthMoment = this.props.selected.clone().endOf('month')
    const startMoment = startOfMonthMoment.clone().subtract(startOfMonthMoment.day(), 'day')
    const endMoment = endOfMonthMoment.clone().add(6 - endOfMonthMoment.day(), 'day')
    let currentRow = []
    const rows = []

    const checkAndPushRow = (cell) => {
      currentRow.push(cell)
      if (currentRow.length > 6) {
        rows.push(
          <View key={rows.length} style={rowViewStyle}>
            {currentRow}
          </View>
        )
        currentRow = []
      }
    }
    while (startMoment.isBefore(startOfMonthMoment, 'day')) {
      checkAndPushRow(this.renderNotCurrentMonthDay(startMoment.clone()))
      startMoment.add(1, 'day')
    }

    while (startMoment.isSameOrBefore(endOfMonthMoment, 'day')) {
      checkAndPushRow(this.renderCurrentMonthDay(startMoment.clone()))
      startMoment.add(1, 'day')
    }

    while (startMoment.isSameOrBefore(endMoment, 'day')) {
      checkAndPushRow(this.renderNotCurrentMonthDay(startMoment.clone()))
      startMoment.add(1, 'day')
    }


    return <View>{rows}</View>
  }
  render() {
    return (
      <View
        style={this.props.wrapperStyle || {}}
      >
        <View style={headerRowViewStyle}>
          <TouchableOpacity style={headerCellViewStyle} onPress={this.props.onPressArrowLeft}>
            <Text style={headerRowTextStyle}>
              <Icon style={{
                fontSize: 18,
                color: this.props.arrowIconColor,
              }} name="chevron-left" />
            </Text>
          </TouchableOpacity>
          <View style={headerCellViewStyle}>
            <Text style={headerRowTextStyle}>{this.props.selected.format('MMM YYYY')}</Text>
          </View>
          <TouchableOpacity style={headerCellViewStyle} onPress={this.props.onPressArrowRight}>
            <Text style={headerRowTextStyle}>
              <Icon style={{
                fontSize: 18,
                color: this.props.arrowIconColor,
              }} name="chevron-right" />
            </Text>
          </TouchableOpacity>
        </View>
        {this.renderDayNames()}
        <View>
          {this.renderDays()}
        </View>
      </View>
    )
  }
}

export default Calendar
