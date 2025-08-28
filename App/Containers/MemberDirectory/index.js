import React from 'react'
import { FlatList, View, TouchableOpacity, Text, Image, TextInput } from 'react-native'
import Icon from 'react-native-vector-icons/FontAwesome'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';

import platformVariables from '../../native-base-theme/variables/platform'

import LoadingSplash from '../../Components/LoadingSplash'
import { MemberProfilePicture } from '../../Components/MemberProfilePicture'

class MemberDirectory extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      search: '',
    }
  }

  navigateToProfileDetail(member) {
    this.props.navigation.navigate('WorkoutProfileScreen', { member })
  }

  handleInputChange(key, value) {
    this.setState({
      [key]: value,
    })
  }

  render() {
    const {
      members,
    } = this.props.data

    if (!members) {
      return <LoadingSplash />
    }

    const filteredMembers = this.state.search.length > 0 ? members.filter((member) => {
      const regex = new RegExp(this.state.search, 'ig')
      return (
        regex.test(member.fname) ||
        regex.test(member.lname) ||
        regex.test(member.email) ||
        regex.test(`${member.fname} ${member.lname}`)
      )
    }) : members

    return (
      <View
        style={{
          flex: 1,
        }}
      >
        <View
          style={{
            flex: 0,
            backgroundColor: platformVariables.brandPrimary,
          }}
        >
          <TextInput
            placeholder="Search for members"
            onChangeText={value => this.handleInputChange('search', value)}
            keyboardType="default"
            autoCapitalize="none"
            style={{
              borderTopWidth: 0,
              borderBottomWidth: 1,
              borderBottomColor: platformVariables.brandLight,
              padding: 10,
              color: platformVariables.brandWhite,
            }}
            placeholderTextColor={platformVariables.brandLight}
            selectionColor={platformVariables.brandLight}
            underlineColorAndroid="transparent"
            value={this.state.search}
          />
        </View>
        <FlatList
          refreshing={this.props.data.networkStatus === 4}
          onRefresh={() => this.props.data.refetch()}
          data={filteredMembers}
          keyExtractor={(item) => item.id}
          style={{
            flex: 1,
            backgroundColor: platformVariables.brandWhite,
          }}
          renderItem={({item, index}) => (
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 10,
                backgroundColor: platformVariables.brandWhite,
                borderBottomWidth: 1,
                borderBottomColor: platformVariables.brandLight,
              }}
              onPress={() => this.navigateToProfileDetail(item)}
            >
              <MemberProfilePicture member={item} size={30} />
              <View
                style={{
                  paddingHorizontal: 8,
                }}
              >
                <Text>
                  {item.fname} {item.lname}
                </Text>
              </View>
            </TouchableOpacity>
          )}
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
                No members found
              </Text>
            </View>
          )}
        />
      </View>
    );
  }
}

export default compose(
  graphql(
    gql`
      query GetMembers {
        members {
          id fname lname email picture
        }
      }
    `,
  )
)(MemberDirectory);
