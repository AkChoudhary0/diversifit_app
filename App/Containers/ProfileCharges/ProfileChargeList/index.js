import React from 'react';
import { ScrollView, View, RefreshControl, FlatList, TouchableOpacity, Text } from 'react-native';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../../helpers';
import moment from 'moment'

import platformVariables from '../../../native-base-theme/variables/platform'

import { toCurrency } from '../../../Util'

class ProfileChargeList extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      refreshing: false,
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

  render() {
    const { charges } = this.props.data

    if (!charges) {
      return (
        <ScrollView>
          <View
            style={{
              paddingHorizontal: 4,
              paddingTop: 20,
            }}
          >
            <Text
              style={{
                fontStyle: 'italic',
                textAlign: 'center',
              }}
            >
              Loading Charges
            </Text>
          </View>
        </ScrollView>
      )
    }

    const { navigate } = this.props.navigation

    return (

      <View
        style={{
          flex: 1,
          padding: 4,
        }}
      >
        {
          charges.length === 0 ? (
            <ScrollView
              refreshControl={
                <RefreshControl
                  refreshing={this.state.refreshing}
                  onRefresh={() => this.refetchData()}
                />
              }
            >
              <View
                style={{
                  paddingHorizontal: 4,
                  paddingTop: 20,
                }}
              >
                <Text
                  style={{
                    fontStyle: 'italic',
                    textAlign: 'center',
                  }}
                >
                  You have no charges
                </Text>
              </View>
            </ScrollView>
          ) : (
            <FlatList
              refreshControl={
                <RefreshControl
                  refreshing={this.state.refreshing}
                  onRefresh={() => this.refetchData()}
                />
              }
              data={charges}
              keyExtractor={(item) => item.id}
              renderItem={({item}) => (
                <TouchableOpacity
                  style={{
                    marginLeft: 0,
                    paddingHorizontal: 4,
                    paddingVertical: 8,
                    borderBottomColor: platformVariables.brandLight,
                    borderBottomWidth: 1,
                  }}
                  // onPress={() => navigate('ProfileChargeDetail', { item })}
                >
                  <View
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'flex-start',
                    }}
                  >
                    <View
                      style={{
                        flex: 1,
                        alignItems: 'flex-start',
                      }}
                    >
                      <View
                        style={{
                          paddingBottom: 2,
                        }}
                      >
                        <Text
                          style={{}}
                        >
                          {moment(item.created_at).format('MMMM D, YYYY')}
                        </Text>
                      </View>
                      <View
                        style={{
                          paddingBottom: 2,
                        }}
                      >
                        <Text
                          style={{
                            fontStyle: 'italic',
                            color: platformVariables.brandGray,
                          }}
                        >
                          {item.description}
                        </Text>
                      </View>
                      <View>
                        <Text>
                          {item.source_description}
                        </Text>
                      </View>
                    </View>
                    <View>
                      <Text
                        style={{
                          fontWeight: 'bold',
                        }}
                      >
                        {toCurrency(item.amount)}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
            />
          )
        }
      </View>
    )
  }
}

export default compose(
  graphql(
    gql`
      query GetProfileChargeList {
        charges {
          id
          amount
          created_at
          description
          source_description
        }
      }
    `
  )
)(ProfileChargeList);
