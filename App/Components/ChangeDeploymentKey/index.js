import React from 'react'
import { View, Text, TouchableOpacity } from 'react-native';

import { DeploymentContext } from '../../Contexts/Deployment'

function ChangeDeployment () {
  return (
    <DeploymentContext.Consumer>
      {({ deploymentKey, manuallySetDeploymentKey }) => (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Text>OTA - {deploymentKey}</Text>
          <TouchableOpacity onPress={() => manuallySetDeploymentKey('m8M-NALAL73vtvgEstrQ38rNashh6GjU8SuGk')}>
            <Text>Production</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => manuallySetDeploymentKey('pAoKs0wdTydmLnKzbwvMLSpKP9gGAGUq3seqK')}>
            <Text>Staging</Text>
          </TouchableOpacity>
        </View>
      )}
    </DeploymentContext.Consumer>
  )
}

export default ChangeDeployment