import React from 'react'
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5'
import moment from 'moment'
import Constants from 'expo-constants'
import { gql, useQuery, useMutation } from '@apollo/client'

import DynamicSizingImage from '../../../Components/DynamicSizingImage'

import Alert from '../../../Components/Alert'
import platformVariables from '../../../native-base-theme/variables/platform'
import colors from '../../../native-base-theme/variables/platform';

import { UserContext } from '../../../Contexts/User'
import { getMemberProfilePictureStyle } from '../../../Components/MemberProfilePicture'

function FollowUnfollowMember ({
  member,
  followMember,
}) {
  const GQL_MUTATION_FOLLOW_MEMBER = gql`
    mutation Follow ($member_id: ID!){
      followMember (
        followed_member: $member_id
      ) {
        id fname lname email
      }
    }
  `
  const GQL_MUTATION_UNFOLLOW_MEMBER = gql`
    mutation Unfollow ($member_id: ID!){
      unfollowMember (
        followed_member: $member_id
      ) {
        id fname lname email
      }
    }
  `
  const GQL_QUERY_MEMBER_FOLLOWED_MEMBERS = gql`
    query GetMemberFollowedMembers ($member_id: ID!) {
      member (
        id: $member_id
      ) {
        id followed_members { id fname lname }
      }
    }
  `
  const [_followMember] = useMutation(GQL_MUTATION_FOLLOW_MEMBER);
  const [_unfollowMember] = useMutation(GQL_MUTATION_UNFOLLOW_MEMBER);

  const [update_in_progress, setUpdateInProgress] = React.useState(false)

  const { data, loading, refetch, error } = useQuery(
    GQL_QUERY_MEMBER_FOLLOWED_MEMBERS,
    {
      variables: {
        member_id: member.id,
      },
      fetchPolicy: 'network-only',
    }
  )

  if (loading) return null

  const {
    followed_members = [],
  } = data.member

  const member_already_follows_followed_member = followed_members.find((member) => member.id === followMember.id) !== undefined

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <TouchableOpacity
        onPress={async () => {
          setUpdateInProgress(true)
          if (member_already_follows_followed_member) {
            await _unfollowMember({ variables: { member_id: followMember.id } })
          }
          else {
            await _followMember({ variables: { member_id: followMember.id } })
          }
          await refetch()
          setUpdateInProgress(false)
        }}
        style={{
          paddingVertical: 4,
          paddingHorizontal: 20,
          borderRadius: 4,
          borderColor: colors.brandLightGray,
          borderWidth: 1,
          backgroundColor: colors.brandWhite,
        }}
        disabled={update_in_progress}
      >
        <Text>{member_already_follows_followed_member ? 'Unfollow' : 'Follow'}{update_in_progress ? 'ing' : null}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => {
          alert('Following someone will show the days they are signed up for class on your calendar\n\nFuture features will alert you when they have signed up for a class')
        }}
        style={{
          paddingVertical: 4,
          paddingHorizontal: 8,
          backgroundColor: colors.brandWhite,
        }}
      >
        <Icon name='question-circle' size={20} color={colors.brandLightGray} />
      </TouchableOpacity>
    </View>
  )
}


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

  getImage(onPress, {
    current_member,
    current_member_followed_members_dict,
    no_border = false,
  }) {
    const {
      member,
    } = this.props

    const image_style = getMemberProfilePictureStyle({
      member,
      current_member,
      current_member_followed_members_dict,
    })

    if (no_border === true) {
      image_style.borderColor = null
      image_style.borderWidth = 0
    }

    if (member.picture) {
      return <DynamicSizingImage
        imageUrl={member.picture}
        imageStyle={{
          borderRadius: 2,
          ...image_style,
        }}
        onPress={onPress}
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
      <View
        style={{
          justifyContent:'center',
          alignItems:'center',
          flex: 1,
          borderRadius: 2,
        }}
      >
        {this.getImage(() => this.props.picturePressed(), {
          current_member,
          current_member_followed_members_dict,
          no_border: true,
        })}
      </View>
    ) : (
      <View
        style={{
          justifyContent:'center',
          alignItems:'center',
          flex: 1,
          borderRadius: 2,
        }}
      >
        {this.getImage(() => this.toggleProfilePictureExpanded(), {
          current_member,
          current_member_followed_members_dict,
          no_border: true,
        })}
      </View>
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
              <View>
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
              {/*
                isCurrentMember ? null : (
                  <View style={{ paddingTop: 10 }}>
                    <FollowUnfollowMember
                      member={currentMember}
                      followMember={member}
                    />
                  </View>
                )
                */}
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
                  paddingVertical: Constants.statusBarHeight,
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
                  {this.getImage(() => this.toggleProfilePictureExpanded(), {
                    current_member,
                    current_member_followed_members_dict,
                    no_border: true,
                  })}
                </View>
                <TouchableOpacity
                  onPress={() => this.toggleProfilePictureExpanded()}
                  style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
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
