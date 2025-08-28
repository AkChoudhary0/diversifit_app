import React from 'react';
import * as Notifications from 'expo-notifications'

const HOC = (Comp) => {
  return class PushNotificationWrapper extends React.Component {
    constructor(props) {
      super(props)

      this.state = {
        errorMessage: '',
        expoToken: null,
        permissionStatus: null,
      }
    }

    componentDidMount() {
      this.getStatus()
    }

    async getStatus() {
      // get permission
      const response = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
          allowAnnouncements: true,
        }
      })

      const permissionStatus = response.ios ? response.ios.status : response.status

      this.setState({
        permissionStatus,
      })

      if (permissionStatus !== 'granted' && permissionStatus !== Notifications.IosAuthorizationStatus.AUTHORIZED) {
        return
      }
      return this.getToken()
    }

    async getToken() {
      // if granted then get it
      const expoToken = await Notifications.getExpoPushTokenAsync()
      this.setState({
        expoToken,
      })
      return expoToken
    }

    async requestPermission() {
      // different from getStatus because it will ask if it doesn't have it
      const response = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
          allowAnnouncements: true,
        }
      })

      const permissionStatus = response.ios ? response.ios.status : response.status

      if (permissionStatus !== 'granted' && permissionStatus !== Notifications.IosAuthorizationStatus.AUTHORIZED) {
        return
      }
      // console.log(Object.keys(this))
      return this.getToken()
    }

    render() {
      const {
        errorMessage,
        expoToken,
        permissionStatus,
      } = this.state


      return (
        <Comp
          notificationError={errorMessage}
          notificationToken={expoToken}
          notificationPermissionStatus={permissionStatus}
          requestNotificationAccess={() => this.requestPermission()}
        />
      )
    }
  }
}

export default HOC
