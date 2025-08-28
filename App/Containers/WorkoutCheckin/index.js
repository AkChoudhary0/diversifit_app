import React from 'react';

import CheckinViewDEFAULT from './DEFAULT'
import CheckinViewIRONTRIBE from './IRONTRIBE'

const WorkoutCheckin = (props) => {
  const {
    workout,
  } = props

  let CheckinView = null

  switch (workout.gym.view_key) {
    case 'IRONTRIBE':
      CheckinView = CheckinViewIRONTRIBE
      break
    default:
      CheckinView = CheckinViewDEFAULT
      break
  }

  return (
    <CheckinView
      {...props}
      workout={workout}
      spot={props.spot}
    />
  )
}

export default WorkoutCheckin;
