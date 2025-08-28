import React from 'react'
import { Image, View, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl, Text } from 'react-native'
import Icon from 'react-native-vector-icons/FontAwesome'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../../helpers';
import Modal from 'react-native-modal'

import platformVariables from '../../../native-base-theme/variables/platform'

const LEVEL_CONFIGS = [
  {
    color: platformVariables.brandGray,
    label: '--',
  },
  {
    color: platformVariables.brandSuccess,
    label: 'Level 1',
  },
  {
    color: 'rgb(255, 243, 87)',
    label: 'Level 2',
  },
  {
    color: platformVariables.brandDark,
    label: 'Level 3',
  },
  {
    color: platformVariables.brandLightGray,
    label: 'Level 4',
  },
  {
    color: platformVariables.brandPrimary,
    label: 'Level 5',
  },
]

const LineBreak = ({ height = 4 }) => <View style={{ height }}></View>

class Badges extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      refreshing: false,
      showHelp: false,
      showDescription: false,
      selectedBadgeConfig: null,
    }
  }

  getCell(badge_config) {
    const {
      badges = [],
    } = this.props.data.member
    const level = badges.reduce((a, v) => {
      if (v.badge_config.id === badge_config.id) {
        return Math.max(a, v.level)
      }
      return a
    }, -1)
    return (
      <TouchableOpacity
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 10,
        }}
        onPress={() => {
          this.setState({
            showDescription: true,
            selectedBadgeConfig: badge_config,
          })
        }}
      >
        <View
          style={{
            padding: 10,
          }}
        >
          <View
            style={{
              backgroundColor: LEVEL_CONFIGS[level + 1].color,
            }}
          >
            <Image
              style={{width: 40, height: 40}}
              source={{uri: `https://storage.googleapis.com/diversifit-assets/badges/${badge_config.key}.png`}}
            />
          </View>
        </View>
        <Text
          style={{
            color: platformVariables.brandDark,
            fontSize: 14,
          }}
        >
          {badge_config.name.toUpperCase()}
        </Text>
      </TouchableOpacity>
    )
  }

  getRows() {
    const jsx = []

    const {
      member,
      badge_configs = [],
    } = this.props.data

    const {
      badges = [],
    } = member

    const sorted_badge_configs = [].concat(badge_configs).sort((a, b) => a.name.localeCompare(b.name))

    for (let i = 0; i < sorted_badge_configs.length; i += 2) {
      const badge_configOne = sorted_badge_configs[i]
      const badge_configTwo = sorted_badge_configs.length - 1 >= i + 1 ? sorted_badge_configs[i + 1] : null
      jsx.push(
        <View
          key={i}
          style={{
            flex: 1,
            flexDirection: 'row',
          }}
        >
          {this.getCell(badge_configOne)}
          {badge_configTwo ? this.getCell(badge_configTwo) : null}
        </View>
      )
    }
    return jsx
  }

  render() {
    const {
      member,
      badge_configs = [],
    } = this.props.data

    if (!member) {
      return (
        <View
          style={{
            paddingVertical: 20,
          }}
        >
          <ActivityIndicator />
        </View>
      )
    }

    const {
      badges = [],
    } = member

    return (
      <ScrollView
        style={{
          flex: 1,
          position: 'relative',
        }}
        refreshControl={
          <RefreshControl
            refreshing={this.state.refreshing}
            onRefresh={() => this.props.data.refetch()}
          />
        }
      >
        {this.getRows()}
        <TouchableOpacity
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
          }}
          onPress={() => this.setState({ showHelp: true })}
        >
          <Icon
            style={{
              fontSize: 24,
              color: platformVariables.brandLightGray
            }}
            name={'question-circle'}
          />
        </TouchableOpacity>
        <Modal isVisible={this.state.showHelp}>
          <View
            style={{
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            <ScrollView
              style={{
                padding: 10,
                backgroundColor: platformVariables.brandWhite,
                borderRadius: 2,
              }}
            >
              <Text
                style={{
                  textAlign: 'center',
                  fontSize: 20,
                }}
              >
                Welcome to your Badges!
              </Text>
              <LineBreak height={10} />
              <Text>
                You earn Badges as you do different things like go to 2 classes in a day ("Double Dip") or "bump" so many times in the Community ("Encourager")
              </Text>
              <LineBreak height={10} />
              <Text>
                As you earn Badges, you also earn Points that can be used in the store! 100 Points is worth $1
              </Text>
              <LineBreak height={10} />
              <Text>
                Each Badge has 5 levels which are represented by color
              </Text>
              <LineBreak height={10} />
              <View>
                {
                  LEVEL_CONFIGS.map((level_config) => (
                    <View
                      key={level_config.color}
                      style={{
                        flexDirection: 'row',
                        paddingVertical: 10,
                      }}
                    >
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          backgroundColor: level_config.color,
                        }}
                      ></View>
                      <View
                        style={{
                          paddingLeft: 10,
                        }}
                      >
                        <Text>
                          {level_config.label}
                        </Text>
                      </View>
                    </View>
                  ))
                }
              </View>
            </ScrollView>
            <TouchableOpacity
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
              }}
              onPress={() => this.setState({ showHelp: false })}
            >
              <Icon
                style={{
                  fontSize: 24,
                  color: platformVariables.brandDanger,
                }}
                name={'times-circle'}
              />
            </TouchableOpacity>
          </View>
        </Modal>
        <Modal isVisible={this.state.showDescription}>
          <View
            style={{
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            <ScrollView
              style={{
                padding: 10,
                backgroundColor: platformVariables.brandWhite,
                borderRadius: 2,
              }}
            >
              <LineBreak height={10} />
              <Text>
                {this.state.selectedBadgeConfig ? this.state.selectedBadgeConfig.description : null}
              </Text>
              <LineBreak height={10} />
            </ScrollView>
            <TouchableOpacity
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
              }}
              onPress={() => this.setState({ showDescription: false })}
            >
              <Icon
                style={{
                  fontSize: 24,
                  color: platformVariables.brandDanger,
                }}
                name={'times-circle'}
              />
            </TouchableOpacity>
          </View>
        </Modal>
      </ScrollView>
    )
  }
}

export default compose(
  graphql(
    gql`
      query MemberBadges($memberid: ID!) {
        member(id: $memberid) {
          id
          badges {
            id
            level
            badge_config {
              id key name description
            }
          }
        }
        badge_configs {
          id key name description
        }
      }
    `, {
      options: ({ member }) => ({
        notifyOnNetworkStatusChange: true,
        variables: {
          memberid: member.id,
        },
      })
    }
  ),
)(Badges);
