import React from 'react'
import { Alert, Text } from 'react-native'

import {
  useQuery,
  useMutation,
  gql
} from "@apollo/client";

import {
  getToken,
  signIn,
  signOut,
} from '../../Util'
import SetDeployment from '../../Containers/SetDeployment';
import LoadingSplash from '../../Components/LoadingSplash';

const UserContext = React.createContext(null)

const GQL_REQUEST_LOGIN_CODE = gql`
  mutation RequestLoginCode($email: String!) {
    requestLoginCode(email: $email)
  }
`;
const GQL_LOGIN_WITH_CODE = gql`
  mutation LoginWithCode($email: String!, $code: String!) {
    loginWithCode(email: $email, login_code: $code) {
      token member { id fname lname email }
    }
  }
`;
const GQL_LOGIN_WITH_PASSWORD = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token member { id fname lname email }
    }
  }
`;
const GQL_QUERY_CURRENT_MEMBER = gql`
  query CurrentMember {
    currentMember {
      id
      fname
      lname
      email
      market
      {
        id
        name
      }
      login_enabled
      booking_enabled
      info_required_to_book
      #followed_members {
      #  id fname lname email
      #}
    }
  }
`;


function UserContextProvider({children}) {
  const [_requestLoginCode, { error: request_login_code_error }] = useMutation(GQL_REQUEST_LOGIN_CODE);
  const [_loginWithCode, { error: login_code_error }] = useMutation(GQL_LOGIN_WITH_CODE);
  const [_loginWithPassword, { error: login_password_error } ] = useMutation(GQL_LOGIN_WITH_PASSWORD);

  const { loading, error, data, refetch: refetchCurrentMember } = useQuery(GQL_QUERY_CURRENT_MEMBER);

  async function requestLoginCode(email) {
    const { data } = await _requestLoginCode({
      variables: { email },
    })

    return data.requestLoginCode
  }

  async function loginWithCode(email, code) {
    const { data } = await _loginWithCode({
      variables: {
        email,
        code,
      },
    })
    return data.loginWithCode
  }

  async function loginWithPassword(email, password) {
    const { data } = await _loginWithPassword({
      variables: {
        email,
        password,
      },
    })
    return data.login
  }

  async function _signOut() {
    await signOut()
    refetchCurrentMember()
  }
  async function _signIn(token) {
    await signIn(token)
    refetchCurrentMember()
  }

  if (loading) return (<LoadingSplash />)

  if (error) {
    // alert(error)
    // return (
    //   <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    //     <Text>{error.message}</Text>
    //     <Text>test</Text>
    //     <SetDeployment />
    //   </View>
    // )
    Alert.alert(error.message)
    return (
      <UserContext.Provider value={null}>
        <SetDeployment />
      </UserContext.Provider>
    )
  }

  const { currentMember: current_member } = data

  const current_member_followed_members_dict = {}

  if (Array.isArray(current_member?.followed_members)) {
    for (const followed_member of current_member.followed_members) {
      current_member_followed_members_dict[followed_member.id] = followed_member
    }
  }

  return (
    <UserContext.Provider
      value={{
        loginWithPassword: loginWithPassword,
        requestLoginCode: requestLoginCode,
        loginWithCode: loginWithCode,
        refetchCurrentMember: refetchCurrentMember,
        signIn: _signIn,
        signOut: _signOut,
        current_member,
        current_member_followed_members_dict,
        errors: {
          request_login_code_error,
          login_code_error,
          login_password_error,
        },
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export { getToken }
export { UserContext }

export default UserContextProvider