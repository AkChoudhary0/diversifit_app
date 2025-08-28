import React from 'react';
import { Text, ScrollView, View, RefreshControl, FlatList, TouchableOpacity } from 'react-native';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../../helpers';
import moment from 'moment'
import numeral from 'numeral'

import platformVariables from '../../../native-base-theme/variables/platform'


class ProfileOrderList extends React.Component {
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
    const { currentMember } = this.props.data

    if (!currentMember) {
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
              Loading Orders
            </Text>
          </View>
        </ScrollView>
      )
    }

    const { navigate } = this.props.navigation

    const {
      orders = [],
    } = currentMember

    return (

      <View
        style={{
          flex: 1,
          padding: 4,
        }}
      >
        {
          orders.length === 0 ? (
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
                  You have no orders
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
              data={orders}
              keyExtractor={(item) => item.id}
              renderItem={({item}) => {
                const skuItem = item.items.find((skuItem) => skuItem.type === 'sku')
                return (
                  <View
                    style={{
                      marginLeft: 0,
                      paddingHorizontal: 4,
                      paddingVertical: 8,
                      borderBottomColor: platformVariables.brandLight,
                      borderBottomWidth: 1,
                    }}
                    // onPress={() => navigate('ProfileOrderDetail', { item })}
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
                            style={{
                              fontWeight: 'bold',
                            }}
                          >
                            {skuItem.description || 'No description'}
                          </Text>
                          <Text
                            style={{}}
                          >
                            {moment(item.created_at).format('MMMM D, YYYY')}
                          </Text>
                          {
                            item.fulfilled_by ? (
                              <View
                                style={{
                                  paddingBottom: 2,
                                }}
                              >
                                <Text>
                                  Fulfilled By: {item.fulfilled_by.name}
                                </Text>
                                {
                                  item.fulfilled_by.support_email ? (
                                    <Text>
                                      Email: {item.fulfilled_by.support_email}
                                    </Text>
                                  ) : null
                                }
                                {
                                  item.fulfilled_by.support_phone ? (
                                    <Text>
                                      Phone: {item.fulfilled_by.support_phone}
                                    </Text>
                                  ) : null
                                }
                              </View>
                            ) : null
                          }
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
                          {numeral(item.amount).format('$0,0.00')}
                        </Text>
                      </View>
                    </View>
                  </View>
                )
              }}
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
      query GetProfileOrderList {
        currentMember {
          id
          stripe_customer_id
          orders {
            id
            fulfilled_by {
              id name support_email support_phone
            }
            amount
            status
            items {
              amount type description
            }
          }
        }
      }
    `
  )
)(ProfileOrderList);
