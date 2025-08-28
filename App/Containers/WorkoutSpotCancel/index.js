import React from 'react';

import SpotCancelViewDEFAULT from './DEFAULT'
import SpotCancelViewIRONTRIBE from './IRONTRIBE'

const WorkoutSpotCancel = (props) => {
  const {
    workout,
  } = props

  let SpotView = null

  switch (workout.gym.view_key) {
    case 'IRONTRIBE':
      SpotView = SpotCancelViewIRONTRIBE
      break
    default:
      SpotView = SpotCancelViewDEFAULT
      break
  }

  return (
    <SpotView
      {...props}
      workout={workout}
      spot={props.spot}
    />
  )
}

export default WorkoutSpotCancel;
