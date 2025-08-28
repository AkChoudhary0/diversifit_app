import React, { Component } from 'react'
import { View, Text } from 'react-native';
import codePush from 'react-native-code-push';
import numeral from 'numeral'

import App from './App'
import {
  getOTADeploymentKey,
  setOTADeploymentKey,
} from './Util'

const OverTheAirContext = React.createContext()

const codePushOptions = {
  checkFrequency: codePush.CheckFrequency.ON_APP_START,
  installMode: codePush.InstallMode.IMMEDIATE,
  minimumBackgroundDuration: 1,
}

class CodePushApp extends Component {
  constructor(props) {
    super(props)

    this.state = {
      initializingMessage: `...`,
      deploymentKey: null,
    }
  }

  async componentDidMount () {
    const deploymentKey = await getOTADeploymentKey()
    this.setDeploymentKey(deploymentKey)
  }

  async setDeploymentKey(deploymentKey, updateDialog = false) {
    await setOTADeploymentKey(deploymentKey)
    this.setState({
      deploymentKey,
    }, () => {
      this.syncDeploymentKey(deploymentKey, updateDialog)
    })
  }

  syncDeploymentKey(
    deploymentKey = this.state.deploymentKey,
    updateDialog = false
  ) {
    codePush.sync({
      deploymentKey,
      updateDialog,
      installMode: codePush.InstallMode.IMMEDIATE,
    })
  }

  codePushStatusDidChange(status) {
    let initializingMessage = null
    switch(status) {
      case codePush.SyncStatus.CHECKING_FOR_UPDATE:
        console.log('STATUS - Checking for updates.');
        initializingMessage = 'checking for updates'
        break;
      case codePush.SyncStatus.DOWNLOADING_PACKAGE:
        console.log('STATUS - Downloading package.');
        initializingMessage = 'downloading package'
        break;
      case codePush.SyncStatus.INSTALLING_UPDATE:
        console.log('STATUS - Installing update.');
        initializingMessage = 'installing update'
        break;
      case codePush.SyncStatus.UP_TO_DATE:
        console.log('STATUS - Up-to-date.');
        // initializingMessage = null
        break;
      case codePush.SyncStatus.UPDATE_INSTALLED:
        console.log('STATUS - Update installed.');
        // initializingMessage = null
        break;
    }
    this.setState({
      initializingMessage,
    })
  }
  codePushDownloadDidProgress(progress) {
    console.log(progress.receivedBytes + ' of ' + progress.totalBytes + ' received.')
    initializingMessage = `downloading update - ${numeral(progress.receivedBytes / progress.totalBytes).format('0.0%')}`
    this.setState({
      initializingMessage,
    })
  }

  render() {
    const {
      initializingMessage,
      deploymentKey,
    } = this.state

    return (
      <View style={{ flex: 1 }}>
        {
          (typeof initializingMessage === 'string') ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Text>
                {initializingMessage}
              </Text>
            </View>
          ) : (
            <OverTheAirContext.Provider
              value={{
                setDeploymentKey: this.setDeploymentKey.bind(this),
                deploymentKey,
              }}
            >
              <App />
            </OverTheAirContext.Provider>
          )
        }
      </View>
    )
  }
}

export { OverTheAirContext }

export default codePush(codePushOptions)(CodePushApp)