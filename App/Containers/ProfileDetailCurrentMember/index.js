import React from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import Icon from 'react-native-vector-icons/FontAwesome'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';

import platformVariables from '../../native-base-theme/variables/platform'

import ProfileDetail from '../ProfileDetail'
import ImageSelector from '../ImageSelector'
import colors from '../../native-base-theme/variables/platform';

class ProfileDetailCurrentMember extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      pictureSaving: false,
      modalVisible: false,
    }
  }

  spotPressed(spot) {
    if (
      this.props.navigation &&
      this.props.navigation.navigate
    ) {
      this.props.navigation.navigate('WorkoutDetail', { workout_id: spot.workout.id })
    }
  }

  setModalVisible(visible) {
    this.setState({ modalVisible: visible })
  }

  picturePressed() {
    this.setModalVisible(true)
  }

  pictureSelected(data) {
    const base64DataUri = `data:image/jpg;base64,${data.base64}`
    this.setState({
      modalVisible: false,
    })
    this.props.updateMemberPicture({
      variables: {
        base64_data_uri: base64DataUri,
      }
    })
  }

  render() {
    const {
      currentMember,
    } = this.props.data

    if (!currentMember) {
      return (
        <View>
          <Text>Loading...</Text>
        </View>
      )
    }

    return (
      <View
        style={{
          flex: 1,
        }}
      >
        <View
          style={{
            flexDirection:'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: platformVariables.brandPrimary,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 1.5,
            elevation: 3,
            flex: 0,
          }}
        >
          <View
            style={{
              padding: 10,
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: 'bold',
                color: platformVariables.brandWhite,
              }}
            >
              Profile
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => this.props.navigation.navigate('ProfileSettings')}
            style={{
              padding: 8,
            }}
          >
            <Icon name='cog' style={{ fontSize: 20, color: colors.brandWhite }} />
          </TouchableOpacity>
        </View>
        <ProfileDetail
          spotPressed={(spot) => this.spotPressed(spot)}
          member={currentMember}
          picturePressed={this.picturePressed.bind(this)}
        />
        <ImageSelector
          imageConfig={{
            allowsEditing: true,
            aspect: '1:1',
            base64: true,
            quality: 1,
            mediaTypes: 'Images',
          }}
          isVisible={this.state.modalVisible}
          pictureSelected={this.pictureSelected.bind(this)}
          cancel={() => this.setModalVisible(false)}
        />
      </View>
    )
  }
}

export default compose(
  graphql(
    gql`
      query GetProfileDetailCurrentMember {
        currentMember {
          id
        }
      }
    `
  ),
  graphql(
    gql`
      mutation UpdateMemberPicture($base64_data_uri: String!) {
        updateMemberPicture(base64_data_uri: $base64_data_uri) {
          id picture
        }
      }
    `, {
      name: 'updateMemberPicture',
    }
  ),
)(ProfileDetailCurrentMember);
