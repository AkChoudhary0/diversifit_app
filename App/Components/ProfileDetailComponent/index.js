import React from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome'

import ProfileHeader from './ProfileHeader'
import SpotList, { SpotListPlaceholder } from './SpotList'
import Analytics from './Analytics'
import Badges from './Badges'

import platformVariables from '../../native-base-theme/variables/platform'
import colors from '../../native-base-theme/variables/platform';

class ProfileDetailComponent extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      view: 'SpotList',
    }
  }

  getContent() {
    if (this.state.view === 'Analytics') {
      return (
        <Analytics
          spotPressed={this.props.spotPressed}
          spots={[]}
        />
      )
    }
    else if (this.state.view === 'Badges') {
      return (
        <Badges
          badges={this.props.member.badges}
          badge_configs={this.props.badge_configs}
        />
      )
    }

    return (
      <SpotList
        spotPressed={this.props.spotPressed}
        spots={[]}
      />
    )
  }

  render() {
    const {
      currentMember,
      member,
      picturePressed,
    } = this.props
    const {
      view,
    } = this.state
    console.log({
      num_classes: member.num_classes,
      streak: member.streak,
    })
    const isCurrentMember = (currentMember.id === member.id)

    return (
      <ScrollView
        style={{
          flex: 1,
        }}
      >
        <ProfileHeader
          view={view}
          setView={(viewKey) => this.setState({ view: viewKey })}
          picturePressed={picturePressed}
          member={member}
          currentMember={currentMember}
          show_badges={true}
        />
        {this.getContent()}
      </ScrollView>
    );
  }
}

export class ProfileDetailComponentPlaceholder extends React.Component {
  constructor(props) {
    super(props)
  }

  render() {
    const IMAGE = <Icon
      style={{
        width: 150,
        height: 150,
        borderRadius: 75,
        color: platformVariables.brandLight,
        textAlign: 'center',
        fontSize: 150,
      }}
      name="user"
    />

    return (
      <View style={{
        flex: 1,
        backgroundColor: colors.brandWhite,
      }}>
        <View
          style={{
            justifyContent:'center',
            alignItems:'center',
            paddingTop: 10,
          }}
        >
          {IMAGE}
        </View>
        <View
          style={{
            paddingTop: 10,
            paddingBottom: 20,
            alignItems: 'center',
          }}
        >
          <View
            style={{
              paddingBottom: 2,
            }}
          >
            <View
              style={{
                backgroundColor: platformVariables.brandLight,
              }}
            >
              <Text
                style={{
                  fontSize: 30,
                  textAlign: 'center',
                  fontStyle: 'italic',
                }}
              >
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
              </Text>
            </View>
          </View>
          <View
            style={{
              flex: 0,
              paddingBottom: 2,
              backgroundColor: platformVariables.brandLight,
            }}
          >
            <Text
              style={{
                textAlign: 'center',
                color: platformVariables.brandGray,
              }}
            >
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            </Text>
          </View>
        </View>
        <SpotListPlaceholder numItems={4}/>
      </View>
    );
  }
}

export default ProfileDetailComponent;
