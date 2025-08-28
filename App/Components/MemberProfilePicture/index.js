import React, { Fragment } from 'react'
import { View, Image } from 'react-native'
import Icon from 'react-native-vector-icons/FontAwesome';

import { colors } from '../../Constants'
import { UserContext } from '../../Contexts/User';

function getMemberProfilePictureStyle ({
  member,
  current_member,
  current_member_followed_members_dict,
}) {
  const member_is_followed_member = current_member_followed_members_dict[member.id]
  const member_is_current_member = member.id === current_member.id
  // const border_width = member_is_followed_member || member_is_current_member ? 2 : 0
  // const border_color = member_is_followed_member ? colors.brandPrimaryLight : (
  //   member_is_current_member ? colors.brandSuccess : null
  // )
  return {
    // borderColor: border_color,
    // borderWidth: border_width,
  }
}

function MemberProfilePicture ({
  member,
  size = 50,
  round = true,
}) {
  return (
    <UserContext.Consumer>
      {({ current_member, current_member_followed_members_dict }) => {
        const image_style = getMemberProfilePictureStyle({
          member,
          current_member,
          current_member_followed_members_dict,
        })
        return (
          <Fragment>
            {
              member.picture ? (
                <Image
                  style={{
                    width: size,
                    height: size,
                    borderRadius: round ? size / 2 : null,
                    ...image_style,
                  }}
                  source={{ uri: member.picture }}
                />
              ) : (
                <View
                  style={{
                    width: size,
                    height: size,
                    borderRadius: round ? size / 2 : null,
                    ...image_style,
                    overflow: 'hidden',
                  }}
                >
                  <Icon
                    style={{
                      color: colors.brandGray,
                      textAlign: 'center',
                      fontSize: size,
                    }}
                    name="user"
                  />
                </View>
              )
            }
          </Fragment>
        )
      }}
    </UserContext.Consumer>
  )
}

export {
  MemberProfilePicture,
  getMemberProfilePictureStyle,
}
