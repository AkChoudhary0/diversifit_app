import React from 'react';
import {
  ScrollView,
  Modal,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  TextInput,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { gql } from '@apollo/client';
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';
import moment from 'moment'

import platformVariables from '../../native-base-theme/variables/platform'

import PickerModal from '../../Components/Picker'

import {
  SPOT_SCORE_UNITS,
  getSpotScoreUnitDisplayText,
} from '../../helpers'

class EditSpotScores extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      currentValue: '',
      currentUnit: 'other',
      savingScore: false,
      removingScore: false,
      showAddNewScore: false,
    }
  }

  componentWillMount() {
    if (this.props.data.loading === false) {
      this.props.data.refetch()
    }
  }

  refetchData() {
    this.setState({
      refreshing: true,
    })
    this.props.data.refetch().then(() => {
      this.setState({
        refreshing: false,
      })
    })
  }

  addCurrentScore() {
    const {
      currentValue,
      currentUnit,
    } = this.state

    const {
      spot_id,
    } = this.props

    return this.props.addSpotScore({
      variables: {
        spot_id,
        value: currentValue,
        unit: currentUnit,
      },
    })
  }

  removeSpotScore(spot_score_id) {
    this.props.removeSpotScore({
      variables: {
        spot_id: this.props.spot_id,
        spot_score_id,
      },
    })
  }

  render() {
    const {
      spot,
    } = this.props.data

    if (!spot) {
      return (
        <View
          style={{
            paddingTop: 50,
          }}
        >
          <ActivityIndicator size='large' />
        </View>
      )
    }

    const {
      currentValue,
      currentUnit,
      showAddNewScore,
    } = this.state

    return (
      <View
        style={{
          flex: 1,
          paddingHorizontal: 4,
          backgroundColor: platformVariables.brandWhite,
          justifyContent: 'space-between',
        }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={10}
        enabled
      >
        <ScrollView
          style={{
            flex: 1,
          }}
        >
          <View
            style={{
              paddingVertical: 10,
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontStyle: 'italic',
                textAlign: 'center',
              }}
            >
              SCORES
            </Text>
          </View>

          <Modal
            animationType='slide'
            presentationStyle='pageSheet'
            visible={showAddNewScore}
            onRequestClose={() => {
              this.setState({
                showAddNewScore: false,
              })
            }}
            onDismiss={() => {
              this.setState({
                showAddNewScore: false,
              })
            }}
            onShow={() => {
              this.addScoreInputRef.focus()
            }}
          >
            <KeyboardAvoidingView
              style={{
                flex: 1,
                justifyContent: 'space-between'
              }}
            >
              <View
                style={{
                  padding: 10,
                }}
              >
                <View>
                  <Text style={{ fontWeight:'800' }}>Enter Score</Text>
                </View>
                <TextInput
                  onChangeText={(value) => this.setState({ currentValue: value })}
                  style={{
                    height: 40,
                    padding: 10,
                    backgroundColor: platformVariables.brandWhite,
                  }}
                  placeholder='100'
                  value={currentValue}
                  keyboardType='numeric'
                  ref={(ref) => this.addScoreInputRef = ref}
                />
                <View>
                  <Text style={{ fontWeight:'800' }}>Select Units</Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    alignItems: 'flex-start',
                  }}
                >
                  {
                    SPOT_SCORE_UNITS.map((spot_score_unit) => {
                      const isSelected = spot_score_unit.value === currentUnit
                      return (
                        <View
                          key={spot_score_unit.value}
                          style={{
                            padding: 2,
                          }}
                        >
                          <TouchableOpacity
                            onPress={() => {
                              this.setState({ currentUnit: spot_score_unit.value })
                            }}
                            style={{
                              padding: 8,
                              backgroundColor: isSelected ? platformVariables.brandPrimary : platformVariables.brandWhite,
                            }}
                          >
                            <Text
                              style={{
                                color: isSelected ? platformVariables.brandWhite : platformVariables.brandDark,
                              }}
                            >
                              {spot_score_unit.label}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )
                    })
                  }
                </View>
                <View
                  style={{
                    paddingTop: 20,
                  }}
                >
                  <TouchableOpacity
                    onPress={() => {
                      this.addCurrentScore()
                        .catch((error) => {
                          this.setState({
                            addScoreErrorMessage: error.addScoreErrorMessage,
                          })
                        })
                        .finally(() => {
                          this.setState({
                            addScoreErrorMessage: null,
                            showAddNewScore: false,
                          })
                        })
                    }}
                    disabled={currentUnit.length === 0 || currentValue.length === 0}
                    style={{
                      backgroundColor: platformVariables.brandSuccess,
                      padding: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: platformVariables.brandWhite,
                        textAlign: 'center',
                      }}
                    >
                      ADD
                    </Text>
                  </TouchableOpacity>
                </View>

                <View
                  style={{
                    paddingTop: 10,
                  }}
                >
                  <TouchableOpacity
                    onPress={() => {
                      this.setState({ showAddNewScore: false })
                    }}
                    style={{
                      backgroundColor: platformVariables.brandWhite,
                      padding: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: platformVariables.brandDanger,
                        textAlign: 'center',
                      }}
                    >
                      CANCEL
                    </Text>
                  </TouchableOpacity>
                </View>

              </View>
            </KeyboardAvoidingView>
          </Modal>


          <View>
            {
              spot.scores.length > 0 ? (
                [].concat(spot.scores).sort((a, b) => {
                  return moment(a.created_at).isAfter(moment(b.created_at)) ? 1 : -1
                }).map((score) => (
                  <View
                    key={score.id}
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingVertical: 5,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingHorizontal: 10,
                      }}
                    >
                      <TouchableOpacity
                        key={score.id}
                        onPress={() => this.removeSpotScore(score.id)}
                        style={{
                          paddingRight: 10,
                        }}
                      >
                        <Icon
                          name='minus-square'
                          style={{
                            color: platformVariables.brandDanger,
                          }}
                          size={24}
                          solid
                        />
                      </TouchableOpacity>
                      <View>
                        <Text>{score.value} {getSpotScoreUnitDisplayText(score.unit)}</Text>
                      </View>
                    </View>
                  </View>
                ))
              ) : (
                <View>
                  <Text>No scores added yet</Text>
                </View>
              )
            }
          </View>
        </ScrollView>
        <View
          style={{
            padding: 6,
          }}
        >
          <TouchableOpacity
            onPress={() => this.setState({ showAddNewScore: true })}
            style={{
              backgroundColor: platformVariables.brandSuccess,
              padding: 10,
            }}
          >
            <Text
              style={{
                color: platformVariables.brandWhite,
                textAlign: 'center',
              }}
            >
              ADD SCORE
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
}

export default compose(
  graphql(
    gql`
      query GetSpotDetailForWorkoutScore ($spot_id: ID!) {
        currentMember {
          id
        }
        spot (
          id: $spot_id
        ) {
          id
          scores {
            id value unit created_at
          }
        }
      }
    `, {
      options: (props) => {
        return {
          variables: {
            spot_id: props.spot_id,
          },
        }
      }
    }
  ),
  graphql(
    gql`
      mutation AddSpotScore (
        $spot_id: ID
        $value: String
        $unit: SpotScoreUnitEnum
      ) {
        addSpotScore (
          spot_id: $spot_id
          value: $value
          unit: $unit
        ) {
          id scores {
            id value unit created_at
          }
        }
      }
    `, {
      name: 'addSpotScore',
    }
  ),
  graphql(
    gql`
      mutation RemoveSpotScore (
        $spot_id: ID
        $spot_score_id: ID
      ) {
        removeSpotScore (
          spot_id: $spot_id
          spot_score_id: $spot_score_id
        ) {
          id scores {
            id value unit created_at
          }
        }
      }
    `, {
      name: 'removeSpotScore',
    }
  ),
)(EditSpotScores);
