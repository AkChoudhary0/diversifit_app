import React from 'react'
import { Text } from 'react-native'
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  createHttpLink,
} from "@apollo/client";
import { setContext } from '@apollo/client/link/context';
import { onError } from "@apollo/client/link/error";

import UserContextProvider, { UserContext, getToken } from './Contexts/User'

import Login from './Containers/Login'
import LoggedInApp from './Containers/LoggedInApp'

function App() {
  const [client, setClient] = React.useState(null)

  async function getClient() {
    const errorLink = onError(({ networkError = {}, graphQLErrors }) => {
      console.log(networkError)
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
      uri: 'http://localhost:1337/appgql',
    })
    const link = errorLink.concat(middlewareLink.concat(httpLink))
    return new ApolloClient({
      link,
      cache: new InMemoryCache(),
    })
  }

  React.useEffect(function() {
    getClient().then((client) => setClient(client))
  }, [])

  return (
    <React.Fragment>
      {
        client === null ? (
          <Text>initializing api</Text>
        ) : (
          <ApolloProvider client={client}>
            <UserContextProvider>
              <UserContext.Consumer>
                {({current_member, requestLoginCode, loginWithCode, signIn }) => {
                  if (current_member) {
                    return <LoggedInApp />
                  }
                  return (
                    <Login
                      requestLoginCode={requestLoginCode}
                      loginWithCode={loginWithCode}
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

export default App