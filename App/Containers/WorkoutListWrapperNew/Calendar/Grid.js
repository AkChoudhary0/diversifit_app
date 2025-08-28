import React from 'react'
import { View, Text, Dimensions, Animated, TouchableOpacity } from 'react-native'
import dayjs from 'dayjs'
import Icon from 'react-native-vector-icons/FontAwesome'

import {
  getCalendarInfoForDay,
  getDayCalendarGridCoords,
} from '../../../Util'
import { colors } from '../../../Constants'

const { width: SCREEN_WIDTH } = Dimensions.get("screen")

function Grid({
  header_row_height,
  day_row_height,
  day_row_style = {},
  header_height,
  header_style = {},
  day,
  row_height,
  onDayPress,
  cellRender,
}) {
  const { calendar_day_grid } = getCalendarInfoForDay(day)
  const [row] = getDayCalendarGridCoords(day, calendar_day_grid)

  const [scroll_to, setScrollTo] = React.useState(row * row_height)
  const [max_height, setMaxHeight] = React.useState(calendar_day_grid.length * row_height)

  const calendar_scroll = header_height.interpolate({
    inputRange: [row_height, max_height],
    outputRange: [-scroll_to, 0],
    extrapolate: 'clamp',
  })

  function calculateSetScrollTo() {
    const { calendar_day_grid } = getCalendarInfoForDay(day)
    const [row] = getDayCalendarGridCoords(day, calendar_day_grid)

    setScrollTo(row * row_height)
    setMaxHeight(calendar_day_grid.length * row_height)
  }

  React.useEffect(calculateSetScrollTo, [day, row_height])

  const row_style = {
    flexDirection: 'row',
    justifyContent: 'center',
  }
  const cell_style = {
    width: Dimensions.get('window').width / 7,
    height: row_height,
  }
  const background_color = 'white'

  return (
    <View
      style={{
        position: 'absolute',
        width: SCREEN_WIDTH,
        top: 0,
        left: 0,
        zIndex: 9998,
        backgroundColor: background_color,
      }}
    >
      <View
        style={{
          height: header_row_height,
          justifyContent: 'space-between',
          alignItems: 'center',
          flexDirection: 'row',
          paddingHorizontal: 20,
        }}
      >
        <View style={{ paddingHorizontal: 10 }}>
          <TouchableOpacity
            onPress={() => onDayPress(day.subtract(1, 'month'))}
          >
            <Icon name='chevron-left' fontSize={20} />
          </TouchableOpacity>
        </View>
        <Text>{day.format('MMMM')}</Text>
        <View style={{ paddingHorizontal: 10 }}>
          <TouchableOpacity
            onPress={() => onDayPress(day.add(1, 'month'))}
          >
            <Icon name='chevron-right' fontSize={20} />
          </TouchableOpacity>
        </View>
      </View>
      <View
        style={{
          ...row_style,
          height: day_row_height,
        }}
      >
        {
          [0,1,2,3,4,5,6].map((day_number) => (
            <View
              key={day_number}
              style={{
                ...cell_style,
                justifyContent: 'center',
                alignItems: 'center',
                height: day_row_height,
                ...day_row_style,
                height: day_row_height,
              }}
            >
              <Text>{dayjs().day(day_number).format('dd')}</Text>
            </View>
          ))
        }
      </View>
      <View>
        <Animated.View
          style={{
            height: header_height,
            position: 'absolute',
            width: SCREEN_WIDTH,
            top: 0,
            left: 0,
            zIndex: 9998,
            overflow: 'hidden',
            backgroundColor: background_color,
            borderBottomWidth: 1,
            borderBottomColor: colors.brandLight,
          }}
        >
          <Animated.View
            style={{
              height: max_height,
              position: 'absolute',
              width: SCREEN_WIDTH,
              top: calendar_scroll,
              left: 0,
              zIndex: 9999,
            }}
          >
            {
              calendar_day_grid.map((row, index) => {
                return (
                  <View
                    key={index}
                    style={{
                      ...row_style,
                    }}
                  >
                    {
                      row.map((cell) => {
                        const { day: row_day } = cell
                        const is_selected = day.isSame(row_day, 'day')
                        return (
                          <TouchableOpacity
                            key={row_day.format()}
                            style={{
                              ...cell_style,
                            }}
                            onPress={() => onDayPress(row_day)}
                          >
                            {
                              (typeof cellRender === 'function') ? (
                                cellRender(cell)
                              ) : (
                                <Text
                                  style={{
                                    color: is_selected ? 'black' : 'black',
                                  }}
                                >
                                  {row_day.date()}
                                </Text>
                              )
                            }

                          </TouchableOpacity>
                        )
                      })
                    }
                  </View>
                )
              })
            }
          </Animated.View>
        </Animated.View>
      </View>
    </View>

  )
}

export default Grid