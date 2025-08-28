import AsyncStorage from '@react-native-async-storage/async-storage';
import numeral from 'numeral'

const AUTH_TOKEN = 'AUTH_TOKEN';
const CALENDAR_ID = 'CALENDAR_ID';
const USE_CALENDAR = 'USE_CALENDAR';
const WORKOUT_CALENDAR_DICT = 'WORKOUT_CALENDAR_DICT';
const OTA_DEPLOYMENT_KEY = 'OTA_DEPLOYMENT_KEY';

let token = null;
let calendarId = null;
let useCalendar = null;

export const getToken = async () => {
  if (token) {
    return Promise.resolve(token);
  }

  return AsyncStorage.getItem(AUTH_TOKEN);
};

export const signIn = async (newToken) => {
  token = newToken;
  return AsyncStorage.setItem(AUTH_TOKEN, newToken);
};

export const signOut = async () => {
  token = undefined;
  return AsyncStorage.removeItem(AUTH_TOKEN);
};

// calendar
export const getCalendarId = async () => {
  if (calendarId) {
    return Promise.resolve(calendarId);
  }
  return AsyncStorage.getItem(CALENDAR_ID);
};
export const setCalendarId = async (newCalendarId) => {
  calendarId = newCalendarId;
  return AsyncStorage.setItem(CALENDAR_ID, newCalendarId);
}
export const unsetCalendarId = async () => {
  calendarId = null;
  return AsyncStorage.removeItem(CALENDAR_ID);
}
export const getUseCalendar = async () => {
  if (useCalendar !== null) {
    return Promise.resolve(useCalendar);
  }
  const value = await AsyncStorage.getItem(USE_CALENDAR);
  return JSON.parse(value)
};
export const setUseCalendar = async (yes_no) => {
  useCalendar = yes_no;
  return AsyncStorage.setItem(USE_CALENDAR, JSON.stringify(yes_no));
}
export const unsetUseCalendar = async () => {
  useCalendar = null;
  return AsyncStorage.removeItem(USE_CALENDAR);
}
export const mapWorkoutIdToCalendarEventId = async (workoutId, eventId, purgeDate) => {
  const dict = await getWorkoutIdToCalendarEventIdDict()
  dict[workoutId] = {
    eventId,
    purgeDate,
  }
  await setWorkoutIdToCalendarEventIdDict(dict)
  return dict
}
export const setWorkoutIdToCalendarEventIdDict = async (dict) => {
  await AsyncStorage.setItem(WORKOUT_CALENDAR_DICT, JSON.stringify(dict))
  return dict
}
export const getWorkoutIdToCalendarEventIdDict = async () => {
  const dictString = await AsyncStorage.getItem(WORKOUT_CALENDAR_DICT)
  if (!dictString) {
    return {}
  }
  return JSON.parse(dictString)
}

export const setOTADeploymentKey = async (deploymentKey) => {
  await AsyncStorage.setItem(OTA_DEPLOYMENT_KEY, deploymentKey)
  return deploymentKey
}

export const getOTADeploymentKey = async () => {
  const storageValue = AsyncStorage.getItem(OTA_DEPLOYMENT_KEY)
  if (!storageValue) {
    return 'm8M-NALAL73vtvgEstrQ38rNashh6GjU8SuGk' // pAoKs0wdTydmLnKzbwvMLSpKP9gGAGUq3seqK
  }
  return storageValue
}

export const getQueryParameter = (name, url) => {
    if (!url) return ''
    name = name.replace(/[\[\]]/g, "\\$&");
    var regex = new RegExp("[?&]" + name + "(=([^&#]*)|&|#|$)"),
        results = regex.exec(url);
    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, " "));
}

export const toCurrency = (value) => numeral(value).format('$0,0.00')


const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
export const Base64 = {
  btoa: (input = '')  => {
    let str = input;
    let output = '';

    for (let block = 0, charCode, i = 0, map = chars;
    str.charAt(i | 0) || (map = '=', i % 1);
    output += map.charAt(63 & block >> 8 - i % 1 * 8)) {

      charCode = str.charCodeAt(i += 3/4);

      if (charCode > 0xFF) {
        throw new Error("'btoa' failed: The string to be encoded contains characters outside of the Latin1 range.");
      }

      block = block << 8 | charCode;
    }

    return output;
  },

  atob: (input = '') => {
    let str = input.replace(/=+$/, '');
    let output = '';

    if (str.length % 4 == 1) {
      throw new Error("'atob' failed: The string to be decoded is not correctly encoded.");
    }
    for (let bc = 0, bs = 0, buffer, i = 0;
      buffer = str.charAt(i++);

      ~buffer && (bs = bc % 4 ? bs * 64 + buffer : buffer,
        bc++ % 4) ? output += String.fromCharCode(255 & bs >> (-2 * bc & 6)) : 0
    ) {
      buffer = chars.indexOf(buffer);
    }

    return output;
  }
};

// date utils

export const getCalendarInfoForDay = (day) => {
  const day_start_of_month = day.date(1)
  const day_end_of_month = day.date(day.daysInMonth())

  const calendar_day_grid = [[]]

  const day_calendar_start = day_start_of_month.subtract(
    day_start_of_month.day(), 'day'
  )
  const day_calendar_end = day_end_of_month.add(
    6 - day_end_of_month.day(), 'day'
  )

  let current_day = day_calendar_start
  while (current_day <= day_calendar_end) {
    if (calendar_day_grid[calendar_day_grid.length - 1].length === 7) {
      calendar_day_grid.push([])
    }
    calendar_day_grid[calendar_day_grid.length - 1].push({
      day: current_day,
    })
    current_day = current_day.add(1, 'day')
  }

  return {
    day,
    day_start_of_month,
    day_end_of_month,
    day_calendar_start,
    day_calendar_end,
    calendar_day_grid,
  }
}

export const getDayCalendarGridCoords = (day, calendar_day_grid) => {
  for (let row = 0; row < calendar_day_grid.length; row += 1) {
    for (let col = 0; col < calendar_day_grid[row].length; col += 1) {
      if (calendar_day_grid[row][col].day.isSame(day, 'day')) {
        return [row, col]
      }
    }
  }
  return [-1, -1]
}











