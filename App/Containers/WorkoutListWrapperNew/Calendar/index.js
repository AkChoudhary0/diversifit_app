import React, { Component } from 'react';
import {
  Text,
  View,
} from 'react-native';

import Grid from './Grid';

function Calendar ({
  day,
  header_row_height,
  day_row_height,
  header_height,
  row_height,
  onDayPress,
  cellRender,
}) {
  return (
    <Grid
      header_row_height={header_row_height}
      day_row_height={day_row_height}
      header_height={header_height}
      day={day}
      row_height={row_height}
      onDayPress={onDayPress}
      cellRender={cellRender}
    />
  );
}
export default Calendar
