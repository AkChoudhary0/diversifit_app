import React, { Fragment } from 'react'
import { View, Text, TouchableOpacity, Image, Modal, ScrollView  } from 'react-native'
import Icon from 'react-native-vector-icons/FontAwesome';

import { colors } from '../../Constants'
import { UserContext } from '../../Contexts/User';
import { MemberProfilePicture } from '../MemberProfilePicture'

class MemberProfileList extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      showModal: false,
    }
  }
  getMemberImageStyle(member, current_member, current_member_followed_members_dict) {
    const member_is_followed_member = current_member_followed_members_dict[member.id]
    const member_is_current_member = member.id === current_member.id
    const border_width = member_is_followed_member || member_is_current_member ? 2 : 0
    const border_color = member_is_followed_member ? colors.brandPrimaryLight : (
      member_is_current_member ? colors.brandSuccess : null
    )
    return {
      borderColor: border_color,
      borderWidth: border_width,
    }
  }
  renderMembersForModal(current_member, current_member_followed_members_dict) {
    const { members } = this.props
    const members_dict = {}
    for (const member of members) {
      if (members_dict[member.id] === undefined) {
        members_dict[member.id] = member
      }
    }
    const jsx = []
    for (const member_id of Object.keys(members_dict)) {
      const member = members_dict[member_id]
      const image_style = this.getMemberImageStyle(member, current_member, current_member_followed_members_dict)
      jsx.push(
        <TouchableOpacity
          onPress={() => {
            this.setState({
              showModal: false,
            })
            if (typeof this.props.handleMemberPress === 'function') {
              this.props.handleMemberPress(member)
            }
          }}
          key={member.id}
          style={{
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'flex-start',
            alignItems: 'center',
            paddingVertical: 4,
          }}
        >
          <MemberProfilePicture member={member} />
          <View
            style={{
              paddingLeft: 10,
            }}
          >
            <Text>{member.fname} {member.lname}</Text>
          </View>
        </TouchableOpacity>
      )
    }
    return jsx
  }

  renderMembers(current_member, current_member_followed_members_dict) {
    const {
      members = [],
      limit = Infinity,
      listSize = 20,
    } = this.props
    const members_with_pictures_dict = {}
    for (const member of members) {
      if (member.picture) {
        members_with_pictures_dict[member.id] = member
      }
    }
    const jsx = []
    for (const member_id of Object.keys(members_with_pictures_dict).slice(0, limit)) {
      const member = members_with_pictures_dict[member_id]
      const image_style = this.getMemberImageStyle(member, current_member, current_member_followed_members_dict)
      jsx.push(
        <MemberProfilePicture key={member.id} member={member} size={listSize} />
      )
    }
    return jsx
  }
  render() {
    // console.log(this.props.members)
    return (
      <UserContext.Consumer>
        {({ current_member, current_member_followed_members_dict }) => {
          return (
            <Fragment>
              <TouchableOpacity
                style={{
                  paddingLeft: 10,
                  flexDirection: 'row',
                }}
                onPress={() => {
                  this.setState({ showModal: true })
                }}
              >
                {this.renderMembers(current_member, current_member_followed_members_dict)}
              </TouchableOpacity>
              <Modal
                animationType="slide"
                transparent={false}
                visible={this.state.showModal}
                onRequestClose={() => this.setState({ showModal: false })}>
                <View
                  style={{
                    marginVertical: 40,
                    marginHorizontal: 10,
                    flex: 1,
                  }}
                >
                  <ScrollView
                    style={{
                      flex: 1,
                    }}
                    contentContainerStyle={{
                      justifyContent: 'flex-start',
                      alignItems: 'flex-start',
                    }}
                  >
                    {
                      this.state.showModal ? this.renderMembersForModal(current_member, current_member_followed_members_dict) : null
                    }
                  </ScrollView>

                  <TouchableOpacity
                    onPress={() => this.setState({ showModal: false })}
                    style={{
                      padding: 10,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Text>Done</Text>
                  </TouchableOpacity>
                </View>
              </Modal>
            </Fragment>
          )
        }}
      </UserContext.Consumer>
    )
  }
}

export default MemberProfileList
