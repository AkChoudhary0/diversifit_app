import React from 'react';
import { KeyboardAvoidingView, ScrollView, RefreshControl } from 'react-native';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';

import SocialPostItem from '../SocialPostItem'

class SocialPostDetail extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      refreshing: false,
    }

    this.scrollRef = null
  }

  navigateToCreateSocialPost() {
    this.props.navigation.navigate('SocialPostCreate')
  }

  navigateToProfileDetail(member) {
    this.props.navigation.navigate('WorkoutProfileScreen', { member })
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

  handlePostCommentRequest(comment, post) {
    return this.props.createSocialPostComment({
      variables: {
        parent_post: post.id,
        text: comment,
      }
    }).then((response) => {
      // console.log(response)
    })
  }

  handleLikePostRequest(post) {
    return this.props.createSocialPostReaction({
      variables: {
        social_post: post.id,
        reaction: 'like',
      }
    }).then((response) => {
      // console.log(response)
    })
  }

  handleSavePostRequest(post, text) {
    return this.props.updatePostText({
      variables: {
        social_post_id: post.id,
        text,
      }
    }).then((response) => {
      // console.log(response)
    })
  }

  handleDeletePostRequest(post) {
    return this.props.removeSocialPost({
      variables: {
        social_post_id: post.id,
      }
    }).then((response) => {
      // console.log(response)
    })
  }

  render() {
    const {
      social_post,
      currentMember,
    } = this.props.data

    return (
      <KeyboardAvoidingView
        style={{
          flex: 1,
        }}
        behavior='padding'
        keyboardVerticalOffset={150}
        enabled
      >
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={this.state.refreshing}
              onRefresh={() => this.refetchData()}
            />
          }
        >
          <SocialPostItem
            requestLikePost={(post) => this.handleLikePostRequest(post)}
            requestSavePost={(post, text) => this.handleSavePostRequest(post, text)}
            requestDeletePost={(post) => this.handleDeletePostRequest(post)}
            requestPostComment={(comment) => this.handlePostCommentRequest(comment, social_post)}
            post={social_post}
            childPostLimit={Infinity}
            currentMember={currentMember}
            handleMemberPress={(member) => this.navigateToProfileDetail(member)}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }
}

export default compose(
  graphql(
    gql`
      query SocialPostDetail ($socialPostId: ID!) {
        currentMember {
          id picture
        }
        social_post (id: $socialPostId) {
          id
          text
          media
          member {
            id fname lname picture
          }
          reactions {
            id reaction member { id fname lname picture }
          }
          created_at
          updated_at
          archived
          # keep child_posts same as above
          child_posts {
            id
            text
            member {
              id fname lname picture
            }
            reactions {
              id reaction member { id fname lname picture }
            }
            created_at
            updated_at
            archived
          }
        }
      }
    `, {
      options: (props) => ({
        notifyOnNetworkStatusChange: true,
        variables: {
          socialPostId: props.route.params.social_post_id,
        },
      }),
    }
  ),
  graphql(
    gql`
      mutation CreateSocialPostComment($parent_post: ID!, $text: String!) {
        createSocialPost (
          parent_post: $parent_post,
          text: $text,
        ) {
          id
          text
          media
          member {
            id fname lname picture
          }
          reactions {
            id reaction member { id fname lname }
          }
          created_at
          updated_at
          archived
          # keep child_posts same as above
          child_posts {
            id
            text
            member {
              id fname lname picture
            }
            reactions {
              id reaction member { id fname lname }
            }
            created_at
            updated_at
            archived
          }
        }
      }
    `, {
      name: 'createSocialPostComment',
    }
  ),
  graphql(
    gql`
      mutation CreateSocialPostReaction($social_post: ID!, $reaction: ReactionEnum!) {
        createSocialPostReaction (
          social_post: $social_post,
          reaction: $reaction,
        ) {
          id
          text
          media
          member {
            id fname lname picture
          }
          reactions {
            id reaction member { id fname lname }
          }
          created_at
          updated_at
          archived
          # keep child_posts same as above
          child_posts {
            id
            text
            member {
              id fname lname picture
            }
            reactions {
              id reaction member { id fname lname }
            }
            created_at
            updated_at
            archived
          }
        }
      }
    `, {
      name: 'createSocialPostReaction',
    }
  ),
  graphql(
    gql`
      mutation UpdatePostText ($social_post_id: ID!, $text: String!) {
        updatePostText (
          id: $social_post_id,
          text: $text,
        ) {
          id
          text
          media
          member {
            id fname lname picture
          }
          reactions {
            id reaction member { id fname lname }
          }
          created_at
          updated_at
          archived
          # keep child_posts same as above
          child_posts {
            id
            text
            member {
              id fname lname picture
            }
            reactions {
              id reaction member { id fname lname }
            }
            created_at
            updated_at
            archived
          }
        }
      }
    `, {
      name: 'updatePostText',
    }
  ),
  graphql(
    gql`
      mutation RemoveSocialPost ($social_post_id: ID!) {
        removeSocialPost (
          id: $social_post_id,
        ) {
          id
          text
          media
          member {
            id fname lname picture
          }
          reactions {
            id reaction member { id fname lname }
          }
          created_at
          updated_at
          archived
          # keep child_posts same as above
          child_posts {
            id
            text
            member {
              id fname lname picture
            }
            reactions {
              id reaction member { id fname lname }
            }
            created_at
            updated_at
            archived
          }
        }
      }
    `, {
      name: 'removeSocialPost',
    }
  ),
)(SocialPostDetail);
