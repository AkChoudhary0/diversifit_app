import React from 'react';
import { Text, View, TouchableOpacity, Image, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5'
import moment from 'moment';
import Menu from '../../Containers/Menu'
import DynamicSizingImage from '../../Components/DynamicSizingImage'
import MemberProfileList from '../../Components/MemberProfileList'
import { MemberProfilePicture } from '../../Components/MemberProfilePicture'

import platformVariables from '../../native-base-theme/variables/platform'

const IMAGE_SIZE = 50

const BumpButton = ({
  onPress,
  post,
}) => (
  <View
    style={{ flex: 0, flexDirection: 'row' }}
  >
    <TouchableOpacity
      style={{ paddingVertical: 10, flexDirection: 'row' }}
      onPress={onPress}
    >
      <Icon
        style={{
          width: 'auto',
          fontSize: 20,
          color: platformVariables.brandPrimary,
        }}
        name="hand-rock"
      />
      {
        post && post.reactions ? (
          <Text style={{ color: platformVariables.brandGray }}>
            &nbsp;{post.reactions.length}&nbsp;Bump{post.reactions.length !== 1 ? 's' : ''}
          </Text>
        ) : null
      }
    </TouchableOpacity>
  </View>
)

const PostActionButton = ({
  onPress,
  post,
}) => (
  <TouchableOpacity
    onPress={onPress}
    style={{
      flex: 0,
      paddingLeft: 10,
    }}
  >
    <Icon
      style={{
        color: platformVariables.brandLightGray,
        fontSize: 24,
      }}
      type="FontAwesome"
      name="ellipsis-v"
    />
  </TouchableOpacity>
)

class SocialPostItem extends React.Component {
  lastMediaTap = null
  constructor() {
    super()

    this.state = {
      comment: '',
      posting: false,
      showMenu: false,
      editPost: null,
      editPostText: '',
      editingPost: false,
    }
  }
  renderMemberImage(member, size = IMAGE_SIZE) {
    return (
      <MemberProfilePicture member={member} size={size} />
    )
  }

  renderHeartIcon(post) {
    const {
      currentMember = {},
    } = this.props
    const currentMemberLikes = post.reactions.reduce((a, v) => a || v.member.id === currentMember.id, false)
    return (
      <Icon
        style={{
          color: currentMemberLikes ? platformVariables.brandDanger : platformVariables.brandLightGray,
          fontSize: 24,
        }}
        type="FontAwesome"
        name={currentMemberLikes ? 'heart' : 'heart-o'}
      />
    )
  }

  postTimeFormat(time) {
    const minutesAgo = moment().diff(moment(time), 'minutes')

    if (minutesAgo < 60) {
      return `${minutesAgo}m`
    }
    else if (minutesAgo < 1440) {
      return `${Math.round(minutesAgo / 60)}h`
    }

    return moment(time).format('MMMM D')
  }

  handleInputChange(key, value) {
    this.setState({
      [key]: value,
    })
  }

  handlePostPress() {
    if (this.state.comment.trim().length === 0) {
      return
    }
    this.setState({
      posting: true,
    })
    this.props.requestPostComment(this.state.comment).then(() => {
      this.setState({
        comment: '',
        posting: false,
      })
    })
  }

  handleSaveEditPost() {
    this.props.requestSavePost(this.state.editPost, this.state.editPostText).then(() => {
      this.setState({
        editPost: null,
        editPostText: '',
        editingPost: false,
      })
    })
  }

  deleteEditPost() {
    const post = {...this.state.editPost}
    this.setState({
      editPost: null,
      editPostText: '',
      editingPost: false,
      showMenu: false,
    }, () => this.props.requestDeletePost(post))
  }

  handleHeartPress(post) {
    this.props.requestLikePost(post)
  }

  handleMediaTap(post) {
    const now = Date.now();
    const DOUBLE_PRESS_DELAY = 300;
    if (this.lastMediaTap && (now - this.lastMediaTap) < DOUBLE_PRESS_DELAY) {
      this.props.requestLikePost(post)
    } else {
      this.lastMediaTap = now;
    }
  }

  renderChildPosts(post) {
    const {
      currentMember,
    } = this.props
    const posts = []
    const CHILD_POST_LIMIT = isNaN(this.props.childPostLimit) ? 2 : this.props.childPostLimit

    const orderedChildPosts = [].concat(post.child_posts).filter((social_post) => !social_post.archived).sort((a, b) => {
      return moment(a.created_at).isAfter(moment(b.created_at)) ? 1 : -1
    })

    for (let i = orderedChildPosts.length - 1; i >= 0; i -= 1) {
      if (orderedChildPosts.length - i > CHILD_POST_LIMIT) {
        break
      }
      const child_post = orderedChildPosts[i]
      const isCurrentMembersPost = child_post.member.id === currentMember.id

      posts.unshift(
        <View
          key={child_post.id}
          style={{
            flexDirection: 'row',
            padding: 10,
            paddingLeft: 28,
          }}
        >
          <TouchableOpacity
            style={{
              paddingRight: 10,
            }}
            onPress={() => this.props.handleMemberPress(child_post.member)}
          >
            {this.renderMemberImage(child_post.member, 32)}
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                }}
              >
                <TouchableOpacity
                  onPress={() => this.props.handleMemberPress(child_post.member)}
                >
                  <Text
                    style={{
                      fontWeight: 'bold',
                    }}
                  >
                    {child_post.member.fname} {child_post.member.lname}
                  </Text>
                </TouchableOpacity>
                <View style={{ paddingHorizontal: 4 }}>
                  <Text style={{ color: platformVariables.brandGray }}>&middot;</Text>
                </View>
                <View>
                  <Text style={{ color: platformVariables.brandGray }}>
                    {this.postTimeFormat(child_post.created_at)}
                  </Text>
                </View>
              </View>
              {
                isCurrentMembersPost ? (
                  <PostActionButton
                    onPress={() => this.showMenuForPost(child_post)}
                    post={child_post}
                  />
                ) : null
              }
            </View>
            <View>
              {
                (
                  this.state.editingPost &&
                  this.state.editPost &&
                  this.state.editPost.id === child_post.id
                ) ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'flex-end',
                    }}
                  >
                    <View
                      style={{
                        flex: 1,
                        paddingVertical: 10,
                      }}
                    >
                      <TextInput
                        placeholder="Write a comment"
                        onChangeText={value => this.handleInputChange('editPostText', value)}
                        keyboardType="default"
                        autoCapitalize="none"
                        autoCorrect
                        style={{
                          borderTopWidth: 0,
                          borderBottomWidth: 1,
                        }}
                        underlineColorAndroid="transparent"
                        multiline
                        value={this.state.editPostText}
                      />
                    </View>
                    <TouchableOpacity
                      style={{
                        padding: 10,
                      }}
                      onPress={() => this.handleSaveEditPost()}
                    >
                      <Text
                        style={{
                          color: this.state.editPostText.trim().length > 0 ? platformVariables.brandPrimary : platformVariables.brandGray
                        }}
                      >
                        save
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <Text selectable={true}>{child_post.text}</Text>
                )
              }
            </View>
            <View
              style={{
                flex: 1,
                flexDirection: 'row',
                justifyContent: 'flex-start',
                alignItems: 'center',
                padding: 10,
              }}
            >
              <BumpButton onPress={() => this.handleHeartPress(child_post)} post={child_post} />
              <MemberProfileList
                members={child_post.reactions.map((reaction) => reaction.member)}
                handleMemberPress={(member) => this.props.handleMemberPress(member)}
              />
            </View>
          </View>
        </View>
      )
    }
    const notShowingCount = orderedChildPosts.length - CHILD_POST_LIMIT
    if (notShowingCount > 0) {
      posts.unshift(
        <TouchableOpacity
          key="MORE_COUNT"
          style={{
            paddingLeft: 70,
          }}
          onPress={this.props.handleMoreCommentsPress}
        >
          <Text style={{ color: platformVariables.brandGray }}>-- {notShowingCount} more comment{notShowingCount > 1 ? 's' : ''} --</Text>
        </TouchableOpacity>
      )
    }

    return posts
  }

  showMenuForPost(post) {
    this.setState({
      showMenu: true,
      editPost: post,
      editPostText: post.text,
    })
  }

  render() {
    const {
      post,
      currentMember,
    } = this.props

    if (!post) {
      return null
    }

    const {
      member,
    } = post

    const isCurrentMembersPost = post.member.id === currentMember.id

    return (
      <View
        style={{
          backgroundColor: platformVariables.brandWhite,
        }}
      >
        <View>
          <View
            style={{
              padding: 10,
              flex: 1,
              flexDirection: 'row',
              borderBottomWidth: 0,
              borderBottomColor: platformVariables.brandLight,
              borderTopWidth: 1,
              borderTopColor: platformVariables.brandLight,
            }}
          >
            <TouchableOpacity
              style={{
                paddingRight: 10,
              }}
              onPress={() => this.props.handleMemberPress(member)}
            >
              {this.renderMemberImage(post.member)}
            </TouchableOpacity>
            <View
              style={{
                flex: 1,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                }}
              >
                <TouchableOpacity
                  onPress={() => this.props.handleMemberPress(member)}
                >
                  <Text
                    style={{
                      fontWeight: 'bold',
                    }}
                  >
                    {member.fname} {member.lname}
                  </Text>
                </TouchableOpacity>
                <View style={{ paddingHorizontal: 4 }}>
                  <Text style={{ color: platformVariables.brandGray }}>&middot;</Text>
                </View>
                <View>
                  <Text style={{ color: platformVariables.brandGray }}>
                    {this.postTimeFormat(post.created_at)}
                  </Text>
                </View>
              </View>
              {
                isCurrentMembersPost ? (
                  <PostActionButton
                    onPress={() => this.showMenuForPost(post)}
                    post={post}
                  />
                ) : null
              }
            </View>
          </View>

          {
            post.media && post.media.length > 0 ? (
              <DynamicSizingImage
                imageUrl={post.media[0]}
                onPress={() => {
                  this.handleMediaTap(post)
                }}
              />
            ) : null
          }

          <View
            style={{
              padding: 10,
            }}
          >
            {
              (
                this.state.editingPost &&
                this.state.editPost &&
                this.state.editPost.id === post.id
              ) ? (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                    }}
                  >
                    <TextInput
                      placeholder="Write a comment"
                      onChangeText={value => this.handleInputChange('editPostText', value)}
                      keyboardType="default"
                      autoCapitalize="none"
                      autoCorrect
                      style={{
                        borderTopWidth: 0,
                        borderBottomWidth: 1,
                      }}
                      underlineColorAndroid="transparent"
                      multiline
                      value={this.state.editPostText}
                    />
                  </View>
                  <TouchableOpacity
                    style={{
                      padding: 10,
                    }}
                    onPress={() => this.handleSaveEditPost()}
                  >
                    <Text
                      style={{
                        color: this.state.editPostText.trim().length > 0 ? platformVariables.brandPrimary : platformVariables.brandGray
                      }}
                    >
                      save
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <Text selectable={true}>{post.text}</Text>
              )
            }
          </View>
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              justifyContent: 'flex-start',
              alignItems: 'center',
              padding: 10,
            }}
          >
            <BumpButton onPress={() => this.handleHeartPress(post)} post={post} />
            <MemberProfileList
              members={post.reactions.map((reaction) => reaction.member)}
              handleMemberPress={(member) => this.props.handleMemberPress(member)}
            />
          </View>
        </View>
        <View
          style={{
            backgroundColor: platformVariables.brandWhite,
          }}
        >
          {this.renderChildPosts(post)}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              backgroundColor: platformVariables.brandWhite,
            }}
          >
            <View
              style={{
                flex: 1,
                padding: 10,
                paddingRight: 0,
                flexDirection: 'row',
              }}
            >
              <View
                style={{
                  flex: 0,
                  paddingRight: 4,
                }}
              >
                {this.renderMemberImage(currentMember, 24)}
              </View>
              <View
                style={{
                  flex: 1,
                }}
              >
                <TextInput
                  placeholder="Write a comment"
                  onChangeText={value => this.handleInputChange('comment', value)}
                  keyboardType="default"
                  autoCapitalize="none"
                  autoCorrect
                  style={{
                    borderTopWidth: 0,
                    borderBottomWidth: 0,
                  }}
                  underlineColorAndroid="transparent"
                  multiline
                  value={this.state.comment}
                />
              </View>
            </View>
            <TouchableOpacity
              style={{
                padding: 10,
              }}
              onPress={() => this.handlePostPress()}
            >
              <Text
                style={{
                  color: this.state.comment.trim().length > 0 ? platformVariables.brandPrimary : platformVariables.brandGray
                }}
              >
                post
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <Menu
          isVisible={this.state.showMenu}
          buttons={[
            { label: 'Edit', onPress: () => {
              this.setState({
                showMenu: false,
                editingPost: true,
              });
            } },
            { label: 'Delete', textColor: platformVariables.brandDanger, onPress: () => this.deleteEditPost() },
            { label: 'Cancel', textColor: platformVariables.brandGray, onPress: () => this.setState({ showMenu: false }) },
          ]}
        />
      </View>
    )
  }
}


export default SocialPostItem
