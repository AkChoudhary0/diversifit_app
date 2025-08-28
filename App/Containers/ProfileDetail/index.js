import React from 'react';
import { View } from 'react-native';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';



import { ProfileDetailComponentPlaceholder } from '../../Components/ProfileDetailComponent'

import ProfileHeader from './ProfileHeader'
import SpotList from './SpotList'
import Analytics from './Analytics'
import Badges from './Badges'

import platformVariables from '../../native-base-theme/variables/platform'

class ProfileDetail extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      refreshing: false,
      view: 'SpotList',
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

  getContent() {
    if (this.state.view === 'Analytics') {
      return Analytics
    }
    else if (this.state.view === 'Badges') {
      return Badges
    }

    return SpotList
  }

  render() {
    const {
      currentMember,
      member,
    } = this.props.data

    if (!currentMember || !member) {
      return <ProfileDetailComponentPlaceholder />
    }

    const {
      view,
    } = this.state

    const APP_SHOW_BADGES = true
    const Content = this.getContent()

    return (
      <View
        style={{
          flex: 1,
          backgroundColor: platformVariables.brandWhite,
        }}
      >
        <ProfileHeader
          view={view}
          setView={(viewKey) => this.setState({ view: viewKey })}
          member={member}
          currentMember={currentMember}
          show_badges={APP_SHOW_BADGES}
          picturePressed={this.props.picturePressed}
          spotPressed={this.props.spotPressed}
        />
        <Content
          currentMember={currentMember}
          member={member}
          spotPressed={this.props.spotPressed}
          picturePressed={this.props.picturePressed}
        />
      </View>
    );
  }
}

export default graphql(
  gql`
    query GetProfileDetail($memberid: ID!) {
      currentMember {
        id
        payment_status
        booking_enabled
      }
      member(id: $memberid) {
        id
        fname
        lname
        picture
        joined_at
        num_classes
        streak
        points
      }
    }
  `, {
    options: (props) => ({
      variables: {
        memberid: props.member.id
      }
    })
  }
)(ProfileDetail);
