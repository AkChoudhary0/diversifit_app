// import React, { Component } from 'react'
// import { View, Text } from 'react-native';
// import codePush from 'react-native-code-push';
// import numeral from 'numeral'

// import { LoadingSplashContent } from '../../Components/LoadingSplash'

// import {
//   getOTADeploymentKey,
//   setOTADeploymentKey,
// } from '../../Util'

// import { colors } from '../../Constants'

// const DeploymentContext = React.createContext()

// const codePushOptions = {
//   checkFrequency: codePush.CheckFrequency.ON_APP_START,
//   installMode: codePush.InstallMode.IMMEDIATE,
//   // minimumBackgroundDuration: 1,
// }

// class CodePushApp extends Component {
//   constructor(props) {
//     super(props)

//     this.availableDeployments = {
//       '5_5x5UXBWvTSnPCj1SkSoh07mMIlgsl8tUXEB': {
//         label: 'Prod',
//         apiBaseUrl: 'https://diversifit.io',
//         stripePkKey: 'pk_live_G9Fi05ThVFAO0mDGtEzo5x7X',
//         configSettingPrefix: '',
//       },
//       'WGefNuW8Fs8YyavXKL-wImB9EE9ATTPGycoPL': {
//         label: 'Beta',
//         apiBaseUrl: 'https://beta.diversifit.io',
//         stripePkKey: 'pk_live_G9Fi05ThVFAO0mDGtEzo5x7X',
//         configSettingPrefix: 'BETA_',
//       },
//       'ae5F4UIdr84Y965Db9cLCYFRf4p1ywHeBy_CQ': {
//         label: 'Dev',
//         apiBaseUrl: 'https://dev.diversifit.io',
//         stripePkKey: 'pk_test_ItIaNMkwQpwVi0eXQv5oeQYH',
//         configSettingPrefix: '',
//       },
//       'iI4cIXFE0lcYBLBRuw7K3xWfIDc05sjxTeSX8': {
//         label: 'Localhost',
//         apiBaseUrl: 'http://localhost:1337',
//         stripePkKey: 'pk_test_ItIaNMkwQpwVi0eXQv5oeQYH',
//         configSettingPrefix: '',
//       },
//     }

//     this.default_env_key = '5_5x5UXBWvTSnPCj1SkSoh07mMIlgsl8tUXEB'

//     this.state = {
//       initializingMessage: `...`,
//       deploymentKey: null,
//       deploymentEnv: {
//         apiBaseUrl: '',
//       },
//     }
//   }

//   async componentDidMount () {
//     let deploymentKey = await getOTADeploymentKey()
//     if (deploymentKey === null) {
//       deploymentKey = this.default_env_key
//     }
//     this.setDeploymentKey(deploymentKey)
//   }

//   getDeploymentEnv(deploymentKey = this.state.deploymentKey) {
//     return this.availableDeployments[deploymentKey]
//   }

//   async setDeploymentKey(deploymentKey, updateDialog = false) {
//     await setOTADeploymentKey(deploymentKey)
//     this.setState({
//       deploymentKey,
//       deploymentEnv: this.getDeploymentEnv(deploymentKey),
//     }, () => {
//       this.syncDeploymentKey(deploymentKey, updateDialog)
//     })
//   }

//   async manuallySetDeploymentKey(deploymentKey) {
//     codePush.clearUpdates()
//     return this.setDeploymentKey(deploymentKey)
//   }

//   syncDeploymentKey(
//     deploymentKey = this.state.deploymentKey,
//     updateDialog = false
//   ) {
//     codePush.sync({
//       deploymentKey,
//       updateDialog,
//       installMode: codePush.InstallMode.IMMEDIATE,
//     })
//   }

//   codePushStatusDidChange(status) {
//     let initializingMessage = null
//     switch(status) {
//       case codePush.SyncStatus.CHECKING_FOR_UPDATE:
//         console.log('STATUS - Checking for updates.');
//         initializingMessage = 'checking for updates'
//         break;
//       case codePush.SyncStatus.DOWNLOADING_PACKAGE:
//         console.log('STATUS - Downloading package.');
//         initializingMessage = 'downloading package'
//         break;
//       case codePush.SyncStatus.INSTALLING_UPDATE:
//         console.log('STATUS - Installing update.');
//         initializingMessage = 'installing update'
//         break;
//       case codePush.SyncStatus.UP_TO_DATE:
//         console.log('STATUS - Up-to-date.');
//         // initializingMessage = null
//         break;
//       case codePush.SyncStatus.UPDATE_INSTALLED:
//         console.log('STATUS - Update installed.');
//         // initializingMessage = null
//         break;
//     }
//     this.setState({
//       initializingMessage,
//     })
//   }
//   codePushDownloadDidProgress(progress) {
//     console.log(progress.receivedBytes + ' of ' + progress.totalBytes + ' received.')
//     initializingMessage = `downloading update - ${numeral(progress.receivedBytes / progress.totalBytes).format('0.0%')}`
//     this.setState({
//       initializingMessage,
//     })
//   }

//   render() {
//     const {
//       children,
//     } = this.props
//     const {
//       initializingMessage,
//       deploymentKey,
//       deploymentEnv,
//     } = this.state

//     return (
//       <DeploymentContext.Provider
//         value={{
//           setDeploymentKey: this.setDeploymentKey.bind(this),
//           manuallySetDeploymentKey: this.manuallySetDeploymentKey.bind(this),
//           deploymentKey,
//           deploymentEnv,
//           syncDeploymentKey: this.syncDeploymentKey.bind(this),
//           availableDeployments: this.availableDeployments,
//         }}
//       >
//         {
//           (typeof initializingMessage === 'string') ? (
//             <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.brandWhite }}>
//               <LoadingSplashContent />
//               <Text style={{ color: colors.brandLightGray }}>
//                 {initializingMessage}
//               </Text>
//             </View>
//           ) : (
//             children
//           )
//         }
//       </DeploymentContext.Provider>
//     )
//   }
// }


// const DeploymentApp = codePush(codePushOptions)(CodePushApp)

// export {
//   DeploymentContext,
//   DeploymentApp,
// }

import React, { Component } from 'react'
import { View, Text } from 'react-native'
import numeral from 'numeral'

import { LoadingSplashContent } from '../../Components/LoadingSplash'
import { getOTADeploymentKey, setOTADeploymentKey } from '../../Util'
import { colors } from '../../Constants'

const DeploymentContext = React.createContext()

class DeploymentAppComponent extends Component {
  constructor(props) {
    super(props)

    this.availableDeployments = {
      '5_5x5UXBWvTSnPCj1SkSoh07mMIlgsl8tUXEB': {
        label: 'Prod',
        apiBaseUrl: 'https://diversifit.io',
        stripePkKey: 'pk_live_G9Fi05ThVFAO0mDGtEzo5x7X',
        configSettingPrefix: '',
      },
      'WGefNuW8Fs8YyavXKL-wImB9EE9ATTPGycoPL': {
        label: 'Beta',
        apiBaseUrl: 'https://beta.diversifit.io',
        stripePkKey: 'pk_live_G9Fi05ThVFAO0mDGtEzo5x7X',
        configSettingPrefix: 'BETA_',
      },
      'ae5F4UIdr84Y965Db9cLCYFRf4p1ywHeBy_CQ': {
        label: 'Dev',
        apiBaseUrl: 'https://dev.diversifit.io',
        stripePkKey: 'pk_test_ItIaNMkwQpwVi0eXQv5oeQYH',
        configSettingPrefix: '',
      },
      'iI4cIXFE0lcYBLBRuw7K3xWfIDc05sjxTeSX8': {
        label: 'Localhost',
        apiBaseUrl: 'http://localhost:1337',
        stripePkKey: 'pk_test_ItIaNMkwQpwVi0eXQv5oeQYH',
        configSettingPrefix: '',
      },
    }

    this.default_env_key = '5_5x5UXBWvTSnPCj1SkSoh07mMIlgsl8tUXEB'

    this.state = {
      initializingMessage: `...`,
      deploymentKey: null,
      deploymentEnv: {
        apiBaseUrl: '',
      },
    }
  }

  async componentDidMount() {
    let deploymentKey = await getOTADeploymentKey()
    if (deploymentKey === null) {
      deploymentKey = this.default_env_key
    }
    this.setDeploymentKey(deploymentKey)
  }

  getDeploymentEnv(deploymentKey = this.state.deploymentKey) {
    return this.availableDeployments[deploymentKey]
  }

  async setDeploymentKey(deploymentKey) {
    await setOTADeploymentKey(deploymentKey)
    this.setState({
      deploymentKey,
      deploymentEnv: this.getDeploymentEnv(deploymentKey),
      initializingMessage: null,
    })
  }

  async manuallySetDeploymentKey(deploymentKey) {
    return this.setDeploymentKey(deploymentKey)
  }

  render() {
    const { children } = this.props
    const { initializingMessage, deploymentKey, deploymentEnv } = this.state

    return (
      <DeploymentContext.Provider
        value={{
          setDeploymentKey: this.setDeploymentKey.bind(this),
          manuallySetDeploymentKey: this.manuallySetDeploymentKey.bind(this),
          deploymentKey,
          deploymentEnv,
          availableDeployments: this.availableDeployments,
        }}
      >
        {typeof initializingMessage === 'string' ? (
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: colors.brandWhite,
            }}
          >
            <LoadingSplashContent />
            <Text style={{ color: colors.brandLightGray }}>
              {initializingMessage}
            </Text>
          </View>
        ) : (
          children
        )}
      </DeploymentContext.Provider>
    )
  }
}

export { DeploymentContext, DeploymentAppComponent as DeploymentApp }
