import React from 'react';
import { Text, KeyboardAvoidingView, View, TouchableOpacity, FlatList } from 'react-native';
import { Button } from 'native-base';
import Icon from 'react-native-vector-icons/FontAwesome'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';
import moment from 'moment';

import platformVariables from '../../native-base-theme/variables/platform'

import SocialPostItem from '../SocialPostItem'
import PickerModal from '../../Components/Picker'
import LoadingSplash from '../../Components/LoadingSplash'
import colors from '../../native-base-theme/variables/platform';

import { MarketModal } from '../../Containers/MarketModal'

class SocialPostList extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      refreshing: false,
      show_market_modal: false,
    }

    this.scrollRef = null
  }

  navigateToCreateSocialPost() {
    this.props.navigation.navigate('SocialPostCreate', {
      market: this.props.selectedMarket,
    })
  }

  navigateToSocialPostDetail(socialPostId) {
    this.props.navigation.navigate('SocialPostDetail', {
      social_post_id: socialPostId,
    })
  }

  navigateToProfileDetail(member) {
    this.props.navigation.navigate('WorkoutProfileScreen', { member })
  }

  navigateToDirectory() {
    this.props.navigation.navigate('MemberDirectory')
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
        market: this.props.selectedMarket,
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

  getHeader() {
    const {
      markets = [],
    } = this.props.data

    const {
      selectedMarket, // string
    } = this.props

    const selectedMarketNameId = markets.find((market) => market.id === selectedMarket)
    return (
      <View
        style={{
          zIndex: 1,
          elevation: 4,
        }}
      >
        <View
          style={{
            backgroundColor: platformVariables.brandPrimary,
            padding: 10,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: platformVariables.brandWhite,
            }}
          >
            Community
          </Text>
          <TouchableOpacity
            onPress={() => this.navigateToDirectory()}
          >
            <Icon style={{
              width: 'auto',
              fontSize: 24,
              color: platformVariables.brandLight
            }} name="search" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={() => {
            this.setState({
              show_market_modal: true,
            })
          }}
          style={{
            backgroundColor: platformVariables.brandGray,
            paddingHorizontal: 10,
            paddingVertical: 4,
          }}
        >
          <Text
            style={{
              textAlign: 'center',
              color: platformVariables.brandLight,
            }}
          >
            <Icon style={{
              width: 'auto',
              fontSize: 20,
              color: platformVariables.brandLight
            }} name="map-marker" />
            &nbsp;{selectedMarketNameId ? selectedMarketNameId.name : 'Market'}
          </Text>
        </TouchableOpacity>

        <MarketModal
          visible={this.state.show_market_modal}
          onClose={() => this.setState({ show_market_modal: false })}
          onMarketSelected={(market) => {
            this.props.marketPress(market.id)
            this.setState({ show_market_modal: false })
          }}
          selectedMarket={{ id: this.props.selectedMarket }}
        />
      </View>
    )
  }

  render() {
    const {
      social_posts = [],
      currentMember,
    } = this.props.data

    if (!currentMember) {
      return <LoadingSplash />
    }

    if (social_posts.length === 0) {
      return (
        <View style={{
          flex: 1,
          backgroundColor: platformVariables.brandLight,
        }}>
        {this.getHeader()}
          <FlatList
            refreshing={this.props.data.networkStatus === 4}
            onRefresh={() => this.props.data.refetch()}
            data={[]}
            renderItem={({post}) => <View></View>}
            ListEmptyComponent={(
              <View
                style={{
                  padding: 10,
                }}
              >
                <Text
                  style={{
                    textAlign: 'center',
                    fontStyle: 'italic',
                  }}
                >
                  No posts in this market
                </Text>
              </View>
            )}
          />
          <Button
            style={{
              position: 'absolute',
              bottom: 20,
              right: 20,
              height: 60,
              width: 60,
              borderRadius: 30,
              padding: 0,
              margin: 0,
              justifyContent: 'center',
              shadowOpacity: 0.75,
              shadowRadius: 5,
              shadowColor: platformVariables.brandGray,
              shadowOffset: { height: 0, width: 0 },
              elevation: 4,
            }}
            success
            onPress={() => this.navigateToCreateSocialPost()}
          >
            <Text
              style={{
                fontSize: 20,
              }}
            >
              +
            </Text>
          </Button>
        </View>
      )
    }

    const ordered_social_posts = [].concat(social_posts).filter((social_post) => !social_post.archived).sort((a, b) => {
      return moment(a.created_at).isAfter(moment(b.created_at)) ? -1 : 1
    })

    return (
      <View
        style={{
          flex: 1,
          display: 'flex',
        }}
      >
        {this.getHeader()}
        <KeyboardAvoidingView
          style={{
            flex: 1,
            backgroundColor: platformVariables.brandLight,
          }}
          behavior="padding"
          enabled
        >
          <FlatList
            style={{
              flex: 1,
            }}
            removeClippedSubviews
            refreshing={this.props.data.networkStatus === 4}
            onRefresh={() => this.props.data.refetch()}
            data={ordered_social_posts}
            keyExtractor={(post) => post.id}
            renderItem={({item}) => (
              <SocialPostItem
                requestLikePost={(post) => this.handleLikePostRequest(post)}
                requestSavePost={(post, text) => this.handleSavePostRequest(post, text)}
                requestDeletePost={(post) => this.handleDeletePostRequest(post)}
                requestPostComment={(comment) => this.handlePostCommentRequest(comment, item)}
                post={item}
                handleMoreCommentsPress={() => this.navigateToSocialPostDetail(item.id)}
                handleMemberPress={(member) => this.navigateToProfileDetail(member)}
                currentMember={currentMember}
                card
              />
            )}
            onEndReachedThreshold={.5}
            onEndReached={() => {
              this.props.data.fetchMore({
                variables: { offset: social_posts.length + 1 },
                updateQuery: (previousResult, { fetchMoreResult }) => {
                  // Don't do anything if there weren't any new items
                  if (!fetchMoreResult || fetchMoreResult.social_posts.length === 0) {
                    return previousResult;
                  }
                  const existingIds = previousResult.social_posts.map((post => post.id))
                  const newPosts = fetchMoreResult.social_posts.filter((post) => existingIds.indexOf(post.id) === -1)
                  return {
                    // Append the new social_posts results to the old one
                    social_posts: previousResult.social_posts.concat(newPosts),
                    currentMember: previousResult.currentMember
                  };
                },
              });
            }}
          />
          <TouchableOpacity
            style={{
              position: 'absolute',
              bottom: 20,
              right: 20,
              height: 60,
              width: 60,
              borderRadius: 30,
              padding: 0,
              margin: 0,
              justifyContent: 'center',
              alignItems: 'center',
              shadowOpacity: 0.75,
              shadowRadius: 5,
              shadowColor: platformVariables.brandGray,
              shadowOffset: { height: 0, width: 0 },
              elevation: 4,
              backgroundColor: colors.brandSuccess,
            }}
            onPress={() => this.navigateToCreateSocialPost()}
          >
            <Icon
              style={{
                fontSize: 20,
                color: colors.brandWhite,
              }}
              name='plus'
            />
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </View>
    )
  }
}

const PAGE_SIZE = 10

export default compose(
  graphql(
    gql`
      query Feed($pageSize: Int!, $offset: Int!, $market: ID) {
        social_posts (limit: $pageSize, offset: $offset, market: $market) {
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
        currentMember {
          id picture
        }
        markets {
          id name
        }
      }
    `, {
      options: ({ selectedMarket }) => ({
        notifyOnNetworkStatusChange: true,
        variables: {
          offset: 0,
          pageSize: PAGE_SIZE,
          market: selectedMarket,
        },
      })
    }
  ),
  graphql(
    gql`
      mutation CreateSocialPostComment($parent_post: ID!, $text: String!, $market: ID) {
        createSocialPost (
          parent_post: $parent_post,
          text: $text,
          market: $market,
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
)(SocialPostList);
