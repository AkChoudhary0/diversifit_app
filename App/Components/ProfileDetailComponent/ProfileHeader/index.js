import React from 'react'
import { View, Text, Image, TouchableOpacity, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome'
import moment from 'moment'

import DynamicSizingImage from '../../DynamicSizingImage'
import { getMemberProfilePictureStyle } from '../../MemberProfilePicture'

import Alert from '../../Alert'
import platformVariables from '../../../native-base-theme/variables/platform'
import { UserContext } from '../../../Contexts/User';

export default class ProfileHeader extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      profilePictureExpanded: false,
    }
  }

  toggleProfilePictureExpanded() {
    this.setState({
      profilePictureExpanded: !this.state.profilePictureExpanded,
    })
  }

  getImage({
    current_member,
    current_member_followed_members_dict,
  }) {
    const {
      member,
    } = this.props

    const image_style = getMemberProfilePictureStyle({
      member,
      current_member,
      current_member_followed_members_dict,
    })

    if (member.picture) {
      return <DynamicSizingImage
        imageUrl={member.picture}
        imageStyle={{
          borderRadius: 2,
          ...image_style,
        }}
      />
    }
    return <Icon
      style={{
        width: 100,
        height: 100,
        borderRadius: 2,
        ...image_style,
        color: platformVariables.brandGray,
        textAlign: 'center',
        fontSize: 100,
      }}
      name="user"
    />
  }

  getProfilePicture({
    current_member,
    current_member_followed_members_dict,
  }) {
    return typeof this.props.picturePressed === 'function' ? (
      <TouchableOpacity
        onPress={() => this.props.picturePressed()}
        style={{
          justifyContent:'center',
          alignItems:'center',
          flex: 1,
          borderRadius: 2,
        }}
      >
        {
          this.getImage({
            current_member,
            current_member_followed_members_dict,
          })
        }
      </TouchableOpacity>
    ) : (
      <TouchableOpacity
        onPress={() => this.toggleProfilePictureExpanded()}
        style={{
          justifyContent:'center',
          alignItems:'center',
          flex: 1,
          borderRadius: 2,
        }}
      >
        {
          this.getImage({
            current_member,
            current_member_followed_members_dict,
          })
        }
      </TouchableOpacity>
    )
  }


  getSummaryStats() {
    const Cell = ({
      children
    }) => (
      <View style={{
        padding: 10,
      }}>
        {children}
      </View>
    )

    const Value = ({
      children
    }) => (
      <Text style={{
        textAlign: 'center',
        fontSize: 20,
        fontWeight: 'bold',
      }}>
        {children}
      </Text>
    )

    const Label = ({
      children
    }) => (
      <Text style={{
        textAlign: 'center',
        color: platformVariables.brandGray,
      }}>
        {children}
      </Text>
    )

    return (
      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          justifyContent: 'space-around',
          alignItems: 'center',
        }}
      >
        <Cell>
          <Value>{this.props.member.num_classes}</Value>
          <Label>Class{this.props.member.num_classes === 1 ? '' : 'es'}</Label>
        </Cell>
        <Cell>
          <Value>{this.props.member.streak}</Value>
          <Label>Streak</Label>
        </Cell>
        {
          this.props.show_badges ? (
            <Cell>
              <Value>{this.props.member.points}</Value>
              <Label>Points</Label>
            </Cell>
          ) : null
        }
      </View>
    )
  }

  getContentNavbar() {
    const NavButton = ({
      viewKey,
      icon,
    }) => (
      <TouchableOpacity
        onPress={() => this.props.setView(viewKey)}
        style={{
          paddingVertical: 8,
          paddingHorizontal: 8,
        }}
      >
        <Text>
          <Icon
            style={{
              fontSize: 24,
              color: this.props.view === viewKey ? platformVariables.brandPrimary : platformVariables.brandGray
            }}
            name={icon}
          />
        </Text>
      </TouchableOpacity>
    )
    return (
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-around',
          alignItems: 'center',
          borderTopColor: platformVariables.brandLight,
          borderTopWidth: 1,
          borderBottomColor: platformVariables.brandLight,
          borderBottomWidth: 1,
        }}
      >
        <NavButton
          viewKey='SpotList'
          icon='calendar'
        />
        <NavButton
          viewKey='Analytics'
          icon='chart-area'
        />
        {
          this.props.show_badges ? (
            <NavButton
              viewKey='Badges'
              icon='medal'
            />
          ) : null
        }
      </View>
    )
  }
  render() {
    const {
       currentMember,
       member,
     } = this.props
    const isCurrentMember = (currentMember.id === member.id)

    return (
      <UserContext.Consumer>
        {({ current_member, current_member_followed_members_dict }) => (
          <View>
            {
              isCurrentMember && currentMember.payment_status === 'past_due' ? (
                <Alert
                  backgroundColor={platformVariables.brandDanger}
                >
                  <Text
                    style={{
                      fontSize: 20,
                      textAlign: 'center',
                      fontStyle: 'italic',
                      color: platformVariables.brandLight,
                    }}
                  >
                    Your Payment is Past Due
                  </Text>
                  <Text
                    style={{
                      fontSize: 16,
                      textAlign: 'center',
                      color: platformVariables.brandLight,
                    }}
                  >
                    Please update your payment method in your profile settings or you will no longer be able to book classes
                  </Text>
                </Alert>
              ) : null
            }
            {
              isCurrentMember && currentMember.payment_status === 'unpaid' ? (
                <Alert
                  backgroundColor={platformVariables.brandDanger}
                >
                  <Text
                    style={{
                      fontSize: 20,
                      textAlign: 'center',
                      color: platformVariables.brandLight,
                    }}
                  >
                    Your Membership is Unpaid
                  </Text>
                  {
                    !currentMember.booking_enabled ? (
                      <Text
                        style={{
                          fontSize: 16,
                          textAlign: 'center',
                          fontStyle: 'italic',
                          color: platformVariables.brandLight,
                        }}
                      >
                        Please contact us at support@diversifit.io to request your membership be reactivated
                      </Text>
                    ) : null
                  }
                </Alert>
              ) : null
            }
            { /* Profile Picture and Summary Stats */ }
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  padding: 10,
                  flex: .3,
                }}
              >
                {this.getProfilePicture({
                  current_member,
                  current_member_followed_members_dict,
                })}
              </View>
              <View
                style={{
                  padding: 10,
                  paddingVertical: 30,
                  flex: .7,
                }}
              >
                {this.getSummaryStats()}
              </View>
            </View>
            <View
              style={{
                padding: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 24,
                }}
              >
                {member.fname} {member.lname}
              </Text>
              <Text
                style={{
                  textAlign: 'left',
                  color: platformVariables.brandGray,
                }}
              >
                Member Since // {moment(member.joined_at).format('MMMM D, YYYY')}
              </Text>
            </View>
            {this.getContentNavbar()}

            {/* Filter Modal */}
            <Modal
              animationType="slide"
              transparent={false}
              visible={this.state.profilePictureExpanded}
              onRequestClose={() => this.toggleProfilePictureExpanded()}>
              <View
                style={{
                  marginVertical: 22,
                  flex: 1,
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
                    this.getImage({
                      current_member,
                      current_member_followed_members_dict,
                    })
                  }
                </View>
                <TouchableOpacity
                  style={{
                    alignItems: 'center',
                    padding: 10,
                  }}
                  onPress={() => this.toggleProfilePictureExpanded()}
                >
                  <Text>Done</Text>
                </TouchableOpacity>
              </View>
            </Modal>
          </View>
        )}
      </UserContext.Consumer>
    )
  }
}
