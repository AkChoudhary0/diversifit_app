import React from 'react'
import {
  View,
  Text,
  ImageBackground,
  Dimensions,
  TouchableOpacity,
  Animated,
  Modal,
  Linking,
} from 'react-native'

import image from '../../Assets/cole.jpeg'

import TextInput from '../../Components/TextInput'
import DynamicSizingImage from '../../Components/DynamicSizingImage'
import SetDeployment from '../../Containers/SetDeployment';

import {
  colors,
} from '../../Constants'
import Constants from 'expo-constants'
import { DeploymentContext } from '../../Contexts/Deployment'

const SUBMIT_STATUS_ENUM = {
  WAITING: 'WAITING',
  SUBMITTING: 'SUBMITTING',
  SUBMITTED: 'SUBMITTED',
}

function Login({
  requestLoginCode,
  loginWithCode,
  loginWithPassword,
  signIn,
}) {
  const [showNewHereModal, setShowNewHereModal] = React.useState(false)
  const [showDeploymentModal, setShowDeploymentModal] = React.useState(false)

  const [email, setEmail] = React.useState(false ? 'steven@diversifit.ios' : '')
  const [prev_email, setPrevEmail] = React.useState(email)

  const [is_admin_email, setIsAdminEmail] = React.useState(email === 'steven@diversifit.io')
  const [password, setPassword] = React.useState('')

  const [email_submitting_status, setEmailSubmittingState] = React.useState(SUBMIT_STATUS_ENUM.WAITING)
  const email_fade_ref = React.useRef(new Animated.Value(0)).current

  const [code, setCode] = React.useState('')
  const [prev_code, setPrevCode] = React.useState(code)
  const [code_submitting_status, setCodeSubmittingState] = React.useState(SUBMIT_STATUS_ENUM.WAITING)
  const code_fade_ref = React.useRef(new Animated.Value(0)).current

  async function handleEmailSubmit() {
    setEmailSubmittingState(SUBMIT_STATUS_ENUM.SUBMITTING)
    const success = await requestLoginCode(email)
    if (success) {
      setEmailSubmittingState(SUBMIT_STATUS_ENUM.SUBMITTED)
    }
    else {
      setEmailSubmittingState(SUBMIT_STATUS_ENUM.WAITING)
    }
  }

  async function handleAdminPasswordSubmit() {
    setEmailSubmittingState(SUBMIT_STATUS_ENUM.SUBMITTING)
    const { token } = await loginWithPassword(email, password)
    await signIn(token)
  }

  async function handleCodeSubmit() {
    setCodeSubmittingState(SUBMIT_STATUS_ENUM.SUBMITTING)
    const { token } = await loginWithCode(email, code)
    await signIn(token)
  }

  function fadeIn(ref) {
    Animated.timing(
      ref,
      {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }
    ).start();
  }

  function fadeOut(ref) {
    Animated.timing(
      ref,
      {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }
    ).start();
  }

  React.useEffect(function() {
    if (email.length > 0 && prev_email.length === 0) {
      fadeIn(email_fade_ref)
    }
    if (email.length === 0 && prev_email.length > 0) {
      fadeOut(email_fade_ref)
    }
    setPrevEmail(email)
    setIsAdminEmail(email === 'steven@diversifit.io')
  }, [email])

  React.useEffect(function() {
    if (code.length > 0 && prev_code.length === 0) {
      fadeIn(code_fade_ref)
    }
    if (code.length === 0 && prev_code.length > 0) {
      fadeOut(code_fade_ref)
    }
    setPrevCode(code)
  }, [code])

  React.useEffect(function() {
    if (email.length > 0) {
      fadeIn(email_fade_ref)
    }
    if (code.length > 0) {
      fadeIn(code_fade_ref)
    }
    setPrevCode(code)
  }, [])

  const newHereModalSectionStyle = {
    paddingBottom: 10,
  }
  return (
    <DeploymentContext.Consumer>
      {({ deploymentEnv, manuallySetDeploymentKey, availableDeployments, deploymentKey }) => (
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <ImageBackground
            source={image}
            style={{
              height: Dimensions.get('window').height,
              width: Dimensions.get('window').width,
            }}
          >
            <View
              style={{
                flex: 1,
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {
                  (
                    email_submitting_status === SUBMIT_STATUS_ENUM.WAITING
                    || email_submitting_status === SUBMIT_STATUS_ENUM.SUBMITTING
                  ) ? (
                    <React.Fragment>
                      <TextInput
                        onChangeText={setEmail}
                        value={email}
                        autoCapitalize='none'
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 1)',
                          width: Dimensions.get('window').width - 40,
                          borderRadius: 4,
                          textAlign: 'center',
                          fontSize: 20,
                          height: 34,
                          color: colors.brandPrimary,
                        }}
                        placeholder='enter your email'
                        placeholderTextColor={colors.brandGray}
                        onSubmitEditing={() => {
                          if (!is_admin_email) {
                            handleEmailSubmit()
                          }
                        }}
                        disabled={email_submitting_status === SUBMIT_STATUS_ENUM.SUBMITTING}
                      />
                      {
                        is_admin_email ? (
                          <TextInput
                            onChangeText={setPassword}
                            value={password}
                            autoCapitalize='none'
                            style={{
                              backgroundColor: 'rgba(255, 255, 255, 1)',
                              width: Dimensions.get('window').width - 40,
                              borderRadius: 4,
                              textAlign: 'center',
                              fontSize: 20,
                              height: 34,
                              color: colors.brandPrimary,
                              marginTop: 10,
                            }}
                            secureTextEntry={true}
                            placeholder='enter your password'
                            placeholderTextColor={colors.brandGray}
                            onSubmitEditing={handleAdminPasswordSubmit}
                            disabled={email_submitting_status === SUBMIT_STATUS_ENUM.SUBMITTING}
                          />
                        ) : null
                      }
                      <Animated.View
                        style={{
                          marginTop: 10,
                          opacity: email_fade_ref,
                        }}
                      >
                        {
                          is_admin_email ? (
                            <TouchableOpacity
                              onPress={handleAdminPasswordSubmit}
                              style={{
                                backgroundColor: colors.brandSuccess,
                                width: Dimensions.get('window').width - 40,
                                borderRadius: 4,
                                textAlign: 'center',
                                fontSize: 20,
                                height: 34,
                                justifyContent: 'center',
                                alignItems: 'center',
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 20,
                                  color: colors.brandWhite,
                                }}
                              >
                                login with password
                              </Text>
                            </TouchableOpacity>
                          ) : (
                            <TouchableOpacity
                              onPress={handleEmailSubmit}
                              style={{
                                backgroundColor: colors.brandPrimary,
                                width: Dimensions.get('window').width - 40,
                                borderRadius: 4,
                                textAlign: 'center',
                                fontSize: 20,
                                height: 34,
                                justifyContent: 'center',
                                alignItems: 'center',
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 20,
                                  color: colors.brandWhite,
                                }}
                              >
                                submit email
                              </Text>
                            </TouchableOpacity>
                          )
                        }

                      </Animated.View>
                    </React.Fragment>
                  ) : (
                    <React.Fragment>
                      <TextInput
                        onChangeText={setCode}
                        value={code}
                        autoCapitalize='none'
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 1)',
                          width: Dimensions.get('window').width - 40,
                          borderRadius: 4,
                          textAlign: 'center',
                          fontSize: 20,
                          height: 34,
                          color: colors.brandPrimary,
                        }}
                        placeholder='enter your code'
                        placeholderTextColor={colors.brandGray}
                        onSubmitEditing={handleCodeSubmit}
                        disabled={code_submitting_status === 'SUBMITTING'}
                      />
                      <Animated.View
                        style={{
                          marginTop: 10,
                          opacity: code_fade_ref,
                        }}
                      >
                        <TouchableOpacity
                          onPress={handleCodeSubmit}
                          style={{
                            backgroundColor: colors.brandPrimary,
                            width: Dimensions.get('window').width - 40,
                            borderRadius: 4,
                            textAlign: 'center',
                            fontSize: 20,
                            height: 34,
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 20,
                              color: colors.brandWhite,
                            }}
                          >
                            submit code
                          </Text>
                        </TouchableOpacity>
                      </Animated.View>
                    </React.Fragment>
                  )
                }

              </View>

              <View
                style={{
                  paddingBottom: Constants.statusBarHeight,
                  alignItems: 'center',
                }}
              >
                <TouchableOpacity
                  style={{
                    padding: 10,
                    backgroundColor: colors.brandPrimary,
                    borderRadius: 4,
                  }}
                  onPress={() => setShowNewHereModal(true)}
                >
                  <Text
                    style={{
                      color: colors.brandLight,
                      fontSize: 16,
                    }}
                  >
                      new here?
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    marginTop: 20,
                    width: Dimensions.get('window').width * .4,
                    height: 50,
                  }}
                >
                  <DynamicSizingImage
                    imageUrl='https://storage.googleapis.com/diversifit-assets/logo-full-dark.png'
                    onPress={() => setShowDeploymentModal(true)}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </ImageBackground>
          {/*NEW HERE MODAL*/}
          <Modal
            visible={showNewHereModal}
            animationType='slide'
            presentationStyle='pageSheet'
            onRequestClose={() => setShowNewHereModal(false)}
          >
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
                  <Text style={{ fontSize: 24, fontWeight: '800' }}>
                    👋 Welcome to the diversiFIT members' app
                  </Text>
                </View>

                <View style={newHereModalSectionStyle}>
                  <Text style={{ fontSize: 16 }}>
                    To signup for a membership or to learn more, visit our website
                  </Text>
                </View>

                <View style={newHereModalSectionStyle}>
                  <TouchableOpacity
                    onPress={() => Linking.openURL(deploymentEnv.apiBaseUrl)}
                  >
                    <Text
                      style={{
                        fontSize: 20,
                        color: colors.brandPrimary,
                      }}
                    >
                      {deploymentEnv.apiBaseUrl}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View>
                <TouchableOpacity
                  onPress={() => setShowNewHereModal(false)}
                >
                  <Text style={{ textAlign: 'center' }}>Close</Text>
                </TouchableOpacity>
              </View>

            </View>
          </Modal>
          {/*DEPLOYMENT MODAL*/}
          <Modal
            visible={showDeploymentModal}
            animationType='slide'
            presentationStyle='pageSheet'
            onRequestClose={() => setShowDeploymentModal(false)}
          >
            <SetDeployment
              onRequestClose={() => setShowDeploymentModal(false)}
            />
          </Modal>
        </View>
      )}
    </DeploymentContext.Consumer>
  )
}

export default Login