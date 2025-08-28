import React from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { DeploymentContext } from '../../Contexts/Deployment'

import Constants from 'expo-constants'
import { colors } from '../../Constants'

function SetDeployment ({
  onRequestClose = () => {},
}) {
  const newHereModalSectionStyle = {
    paddingBottom: 10,
  }
  return (
    <DeploymentContext.Consumer>
      {({
        deploymentEnv,
        manuallySetDeploymentKey,
        availableDeployments,
        deploymentKey,
        syncDeploymentKey,
      }) => {
        return (
          <View
              style={{
                flex: 1,
                paddingHorizontal: 8,
                paddingVertical: Constants.statusBarHeight,
                justifyContent: 'space-between',
              }}
            >
              <View>
                <View style={newHereModalSectionStyle}>
                  <Text style={{ fontSize: 24, fontWeight: '800', textAlign: 'center' }}>
                    ⚠️ Proceed with caution ⚠️
                  </Text>
                </View>
                <View style={newHereModalSectionStyle}>
                  <Text style={{ fontSize: 24, fontWeight: '800' }}>
                    If you aren't sure you should be seeing this, you probably shouldn't be
                  </Text>
                </View>
                <View style={newHereModalSectionStyle}>
                  <Text style={{ fontSize: 18 }}>
                    Select Deployment (current: {deploymentKey})
                  </Text>
                  {
                    Object.keys(availableDeployments).map((_deploymentKey) => {
                      const deployment = availableDeployments[_deploymentKey]
                      return (
                        <TouchableOpacity
                          key={_deploymentKey}
                          onPress={() => manuallySetDeploymentKey(_deploymentKey)}
                          style={{
                            padding: 10,
                            marginTop: 10,
                            backgroundColor: _deploymentKey === deploymentKey ? colors.brandPrimary : colors.brandWhite,
                          }}
                        >
                          <Text>{deployment.label}</Text>
                        </TouchableOpacity>
                      )
                    })
                  }
                </View>
                <View style={newHereModalSectionStyle}>
                  <Text>CURRENT DEPLOYMENT</Text>
                  <Text>{JSON.stringify(deploymentEnv, null, ' ')}</Text>
                </View>
                <View>
                  <TouchableOpacity onPress={() => syncDeploymentKey(deploymentKey, true)}>
                    <Text>Force Sync ({deploymentKey})</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View>
                <TouchableOpacity
                  onPress={() => onRequestClose()}
                >
                  <Text style={{ textAlign: 'center' }}>Close</Text>
                </TouchableOpacity>
              </View>

            </View>
        )
      }}
    </DeploymentContext.Consumer>
  )
}


export default SetDeployment