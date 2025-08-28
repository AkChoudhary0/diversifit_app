import 'react-native-gesture-handler';

import React from 'react'
import { Alert, Text } from 'react-native'
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  createHttpLink,
} from "@apollo/client";
import { setContext } from '@apollo/client/link/context';
import { onError } from "@apollo/client/link/error";

import UserContextProvider, { UserContext, getToken } from './Contexts/User'
import { DeploymentContext } from './Contexts/Deployment'
import LoadingSplash from './Components/LoadingSplash'

import Login from './Containers/Login'
import LoggedInLanding from './Containers/LoggedInLanding'

function App({
  deploymentEnv,
}) {
  const [client, setClient] = React.useState(null)

  async function getClient() {
    const errorLink = onError((apollo_errors) => {
      const { networkError = {}, graphQLErrors } = apollo_errors
      if (graphQLErrors){
        graphQLErrors.map(async ({ message, locations, path }) => {
          console.log(`[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`)
          if (/Invalid `Authorization` header/ig.test(message) || /currentMember/ig.test(path)) {
            this.handleChangeLoginState(false)
          }
        })
      }

      if (networkError) console.log(`[Network error]: ${networkError}`);
    })
    const middlewareLink = setContext(async () => {
      const token = await getToken();
      return {
        headers: {
          authorization: token ? `Bearer ${token}` : null,
        }
      }
    })

    const httpLink = createHttpLink({
      uri: `${deploymentEnv.apiBaseUrl}/appgql`,
    })
    const link = errorLink.concat(middlewareLink.concat(httpLink))
    return new ApolloClient({
      link,
      cache: new InMemoryCache(),
    })
  }

  React.useEffect(function() {
    getClient().then((client) => setClient(client))
  }, [deploymentEnv])

  return (
    <React.Fragment>
      {
        client === null ? (
          <LoadingSplash />
        ) : (
          <ApolloProvider client={client}>
            <UserContextProvider>
              <UserContext.Consumer>
                {({
                  current_member,
                  requestLoginCode,
                  loginWithCode,
                  loginWithPassword,
                  signIn,
                  errors,
                }) => {
                  if (current_member) {
                    return <LoggedInLanding />
                  }
                  for (const key of Object.keys(errors)) {
                    if (errors[key]) {
                      Alert.alert(
                        errors[key].message
                      )
                    }
                  }

                  return (
                    <Login
                      requestLoginCode={requestLoginCode}
                      loginWithCode={loginWithCode}
                      loginWithPassword={loginWithPassword}
                      signIn={signIn}
                    />
                  )
                }}
              </UserContext.Consumer>
            </UserContextProvider>
          </ApolloProvider>
        )
      }
    </React.Fragment>
  )
}

function _App() {
  return (
    <DeploymentContext.Consumer>
      {({ deploymentEnv }) => {
        return (
          <App
            deploymentEnv={deploymentEnv}
          />
        )
      }}
    </DeploymentContext.Consumer>
  )
}

export default _App