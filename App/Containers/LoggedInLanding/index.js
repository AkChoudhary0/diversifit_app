import React from 'react'
import { Alert, Text } from 'react-native'
import { gql } from "@apollo/client";
import * as Notifications from 'expo-notifications'

import LoadingSplash from '../../Components/LoadingSplash'
import LoginDisabled from './LoginDisabled'
import LoggedInNavigation from './LoggedInNavigation'
import { DeploymentContext } from '../../Contexts/Deployment';
import { NavigationContext } from '@react-navigation/native'

import {
  useQuery,
} from "@apollo/client";
import { UserContext } from '../../Contexts/User';


class LoggedInLanding extends React.Component {
  constructor(props) {
    super(props)

    this.notification = null
    this.navigatorRefSet = false
  }

  componentDidMount() {
    this.notificationSubscription = Notifications.addNotificationReceivedListener(
      this.setNotification
    )
  }

  setNotification = (notification) => {
    this.notification = notification
    if (this.navigatorRefSet) {
      this.handleNotification()
    }
  }

  routeNotificationPath = (path) => {
    const split = path.split('/')
    const root = split[1]
    if (root === 'profile') {
      return {
        routeName: 'Profile',
        params: {},
      }
    }
    else if (root === 'workouts') {
      if (split.length > 2) {
        const workout_id = split[2]
        return {
          routeName: 'WorkoutDetail',
          params: {
            workout_id,
          },
        }
      }
      return {
        routeName: 'WorkoutListWrapper',
        params: {},
      }
    }
    else if (root === 'feed') {
      if (split.length > 2) {
        const social_post_id = split[2]
        return {
          routeName: 'SocialPostDetail',
          params: {
            social_post_id,
          },
        }
      }
      return {
        routeName: 'diversiFIT',
        params: {},
      }
    }
    else if (root === 'store') {
      if (split.length > 2) {
        const store_item_id = split[2]
        return {
          routeName: 'StoreItemDetail',
          params: {
            store_item_id,
          },
        }
      }
      return {
        routeName: 'Store',
        params: {},
      }
    }
    return {}
  }

  handleNotification = () => {
    try {
      if (this.notification !== null) {
        const {
          origin, // selected or received
          data,
        } = this.notification

        if (origin === 'selected') {
          const {
            routeName,
            params,
          } = this.routeNotificationPath(data.path)

          if (routeName) {
            this.props.navigation.navigate(routeName, params)
          }
        }
        this.notification = null
      }
    }
    catch (err) {}
  }

  render() {
    const {
      currentMember,
      showAppStore,
      signOut,
    } = this.props

    if (!currentMember) {
      return <LoadingSplash />
    }

    if (!currentMember.login_enabled) {
      <LoginDisabled
        signOut={signOut}
      />
    }

    const {
      configuration_settings,
    } = this.props

    if (!configuration_settings) {
      return <LoadingSplash />
    }

    return (
      <LoggedInNavigation
        showAppStore={showAppStore}
      />
    )
  }
}

function __LoggedInLanding({
  deploymentEnv,
}) {
  const navigation = React.useContext(NavigationContext)
  const APP_SHOW_STORE_KEY = `${deploymentEnv.configSettingPrefix}APP_SHOW_STORE`
  const {
    loading,
    error,
    data = {},
    refetch,
  } = useQuery(
    gql`
      query GetLoggedInLanding {
        configuration_settings(keys: ["${APP_SHOW_STORE_KEY}"]) {
          id key value
        }
      }
    `
  )

  if (loading) return (<LoadingSplash />)
  if (error) return (<Text>{error.message}</Text>)

  const {
    configuration_settings,
  } = data

  const APP_SHOW_STORE = configuration_settings.find((configuration_setting) => configuration_setting.key === APP_SHOW_STORE_KEY)
  const showAppStore = APP_SHOW_STORE && APP_SHOW_STORE.value

  return (
    <UserContext.Consumer>
      {({ current_member, signOut }) => (
        <LoggedInLanding
          navigation={navigation}
          deploymentEnv={deploymentEnv}
          configuration_settings={configuration_settings}
          currentMember={current_member}
          showAppStore={showAppStore}
          signOut={signOut}
        />
      )}
    </UserContext.Consumer>
  )
}

function _LoggedInLanding(props) {
  return (
    <DeploymentContext.Consumer>
      {({ deploymentEnv }) => (
        <__LoggedInLanding
          deploymentEnv={deploymentEnv}
        />
      )}
    </DeploymentContext.Consumer>
  )
}

export default _LoggedInLanding
