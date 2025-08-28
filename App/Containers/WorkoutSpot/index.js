import React from 'react';

import SpotViewDEFAULT from './DEFAULT'
import SpotViewIRONTRIBE from './IRONTRIBE'

const WorkoutSpot = (props) => {
  const {
    workout,
  } = props

  let SpotView = null

  switch (workout.gym.view_key) {
    case 'IRONTRIBE':
      SpotView = SpotViewIRONTRIBE
      break
    default:
      SpotView = SpotViewDEFAULT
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

export default WorkoutSpot;
