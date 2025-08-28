import React from 'react';
import { Text, ScrollView, View, TouchableOpacity, Image, RefreshControl, Dimensions, ActivityIndicator } from 'react-native';
import { Button, Form, Item, Input } from 'native-base';
import Icon from 'react-native-vector-icons/FontAwesome'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';
import numeral from 'numeral';
import Modal from 'react-native-modal'

import Carousel from 'react-native-snap-carousel'

import platformVariables from '../../native-base-theme/variables/platform'
import LoadingSplash from '../../Components/LoadingSplash'
const LineBreak = ({ height = 4 }) => <View style={{ height }}></View>

const capitalize = (string) => string.charAt(0).toUpperCase() + string.slice(1)

class StoreItemDetail extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      refreshing: false,
      selectedAttributes: {},
      order: null,
      pointsUsed: null,
      pointsUsedIsDirty: false,
      creatingOrder: false,
      updatingOrder: false,
      showOrderModal: false,
    }

    this.scrollRef = null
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

  _renderItem ({item, index}) {
      return <Image
        style={{
          height: 400,
          width: '100%',
        }}
        source={{ uri: item }}
      />
  }

  setAttribute(key, value) {
    const selectedAttributes = {
      ...this.state.selectedAttributes,
    }
    if (this.state.selectedAttributes[key] === value) {
      delete selectedAttributes[key]
    }
    else {
      selectedAttributes[key] = value
    }
    this.setState({
      ...this.state,
      selectedAttributes,
    })
  }

  beginCheckout() {
    const APP_SHOW_BADGES = true

    const skuItem = this.getSelectedSku()
    const data = {
      variables: {
        skus: [{
          quantity: 1,
          sku_id: skuItem.id,
        }],
        points: APP_SHOW_BADGES ? null : 0,
      },
    }


    this.setState({
      creatingOrder: true,
    })

    this.props.createOrder(data).then((response) => {
      this.setState({
        creatingOrder: false,
        showOrderModal: true,
      })
      const order = (response && response.data) ? response.data.createOrder : null
      this._handleUpdatedOrder(order)
    })
  }

  _handleUpdatedOrder(order) {
    let pointsUsed = null
    if (order) {
      pointsUsed = Math.floor(this.getPointsUsedInOrder(order))
    }
    this.setState({
      order,
      pointsUsed,
      pointsUsedIsDirty: false,
    })
  }

  updatePointsUsed() {
    this.setState({
      updatingOrder: true,
    })

    this.props.updatePointsOnOrder({
      variables: {
        order_id: this.state.order.id,
        points: this.state.pointsUsed,
      },
    }).then((response) => {
      this.setState({
        updatingOrder: false,
      })
      const order = (response && response.data) ? response.data.updatePointsOnOrder : null
      this._handleUpdatedOrder(order)
    })
  }

  getPointsUsedInOrder(order = this.state.order) {
    const pointDiscount = order.items ? order.items.find((item) => item.type === 'discount') : null
    return pointDiscount ? pointDiscount.amount * -100 : 0
  }

  handleResetPointsUsed() {
    const pointDiscount = this.state.order.items.find((item) => item.type === 'discount')
    const pointsUsed = Math.floor(pointDiscount ? pointDiscount.amount * -100 : 0)
    this.setState({
      pointsUsed,
      pointsUsedIsDirty: false,
    })
  }

  cancelOrder() {
    this.setState({
      cancellingOrder: true,
    })
    return this.props.cancelOrder({
      variables: {
        order_id: this.state.order.id,
      }
    }).then((response) => {
      this.setState({
        cancellingOrder: false,
      })
      const order = (response && response.data) ? response.data.cancelOrder : null
      this._handleUpdatedOrder(order)
    })
  }

  payOrder() {
    const data = {
      variables: {
        order_id: this.state.order.id,
      },
    }


    this.setState({
      payingOrder: true,
    })

    this.props.payOrder(data).then((response) => {
      this.setState({
        payingOrder: false,
      })
      const order = (response && response.data) ? response.data.payOrder : null
      this._handleUpdatedOrder(order)
    })
  }

  getSelectedSku() {
    return this.props.data.store_item.skus.find((sku) => {
      if (Object.keys(this.state.selectedAttributes).length < Object.keys(sku.attributes).length) {
        return false
      }
      for (const attribute of Object.keys(this.state.selectedAttributes)) {
        if (this.state.selectedAttributes[attribute] !== sku.attributes[attribute]) {
          return false
        }
      }
      return true
    })
  }

  _renderSelectedAttributes() {
    const fontColor = platformVariables.brandDark
    return (
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        <View
          style={{
            paddingRight: 10,
          }}
        >
          {
            Object.keys(this.state.selectedAttributes).map((attribute) => (
              <Text
                key={attribute}
                style={{
                  fontSize: 14,
                  color: fontColor,
                }}
              >
                {capitalize(attribute)}:
              </Text>
            ))
          }
        </View>
        <View
          style={{
            flex: 1,
          }}
        >
          {
            Object.keys(this.state.selectedAttributes).map((attribute) => (
              <Text
                key={attribute}
                style={{
                  fontSize: 14,
                  color: fontColor,
                }}
              >
                {capitalize(this.state.selectedAttributes[attribute])}
              </Text>
            ))
          }
        </View>
      </View>
    )
  }
  _renderOrderItems() {
    const fontColor = platformVariables.brandDark
    const items = this.state.order.items.filter((item) => item.type !== 'sku')
    return (
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'flex-end',
        }}
      >
        <View
          style={{
            flex: 1,
          }}
        >
          {
            items.map((item) => (
              <Text
                key={item.type}
                style={{
                  fontSize: 14,
                  color: fontColor,
                  textAlign: 'right',
                }}
              >
                {capitalize(item.type === 'discount' ? 'points' : item.type)}
              </Text>
            ))
          }
        </View>
        <View
          style={{
            paddingLeft: 10,
          }}
        >
          {
            items.map((item) => (
              <Text
                key={item.type}
                style={{
                  fontSize: 14,
                  color: fontColor,
                  textAlign: 'right',
                }}
              >
                {numeral(item.amount).format('$0,0.00')}
              </Text>
            ))
          }
        </View>
      </View>
    )
  }

  async navigateToStore() {
    if (
      this.state.order &&
      this.state.order.status !== 'paid'
    ) {
      await this.props.cancelOrder()
    }
    this.props.navigation.goBack()
  }

  render() {
    const {
      store_item,
      currentMember,
    } = this.props.data

    if (!store_item) {
      return <LoadingSplash />
    }

    const attributes = {}
    let price = Infinity

    for (const sku of store_item.skus) {
      for (const attribute of Object.keys(sku.attributes)) {
        if (typeof attributes[attribute] === 'undefined') {
          attributes[attribute] = {}
        }
        attributes[attribute][sku.attributes[attribute]] = 1
      }
      price = Math.min(price, sku.price)
    }
    const selectedSku = this.getSelectedSku()

    const APP_SHOW_BADGES = true

    return (
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={this.state.refreshing}
            onRefresh={() => this.refetchData()}
          />
        }
        style={{
          backgroundColor: platformVariables.brandWhite,
        }}
      >
        <View>
          <Carousel
            ref={(c) => { this._carousel = c; }}
            data={store_item.images}
            renderItem={this._renderItem}
            windowSize={1}
            itemWidth={Dimensions.get('window').width}
            sliderWidth={Dimensions.get('window').width}
          />
          <View
            style={{
              padding: 10,
            }}
          >
            <Text
              style={{
                color: platformVariables.brandDark,
                fontSize: 14,
              }}
            >
              {store_item.name}
            </Text>
            <LineBreak />
            <Text
              style={{
                color: platformVariables.brandGray,
                fontSize: 14,
              }}
            >
              {store_item.caption}
            </Text>
            <LineBreak />
            <Text
              style={{
                color: platformVariables.brandGray,
                fontSize: 14,
              }}
            >
              {numeral(price).format('$0,0.00')}
            </Text>
            <LineBreak />
            <Text
              style={{
                color: platformVariables.brandDark,
                fontSize: 14,
              }}
            >
              {store_item.description}
            </Text>
            <View>
              {
                Object.keys(attributes).map((attribute) => {
                  return (
                    <View
                      key={attribute}
                      style={{
                        paddingTop: 8,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 18,
                        }}
                      >
                        {capitalize(attribute)}s
                      </Text>
                      <View
                        style={{
                          flexDirection: 'row',
                          flexWrap: 'wrap',
                        }}
                      >
                        {
                          Object.keys(attributes[attribute]).map((value) => {
                            const isSelected = this.state.selectedAttributes[attribute] === value
                            return (
                              <TouchableOpacity
                                key={value}
                                style={{
                                  margin: 4,
                                  padding: 6,
                                  borderWidth: 1,
                                  borderColor: isSelected ? platformVariables.brandDark : platformVariables.brandGray,
                                  backgroundColor: isSelected ? platformVariables.brandDark : platformVariables.brandWhite,
                                  borderRadius: 2,
                                }}
                                onPress={() => {
                                  this.setAttribute(attribute, value)
                                }}
                              >
                                <Text
                                  style={{
                                    color: isSelected ? platformVariables.brandWhite : platformVariables.brandDark,
                                  }}
                                >
                                  {capitalize(value)}
                                </Text>
                              </TouchableOpacity>
                            )
                          })
                        }
                      </View>
                    </View>
                  )
                })
              }
            </View>
            {
              store_item.fulfilled_by ? (
                <View
                  style={{
                    marginTop: 10,
                    padding: 10,
                    backgroundColor: platformVariables.brandInfo,
                  }}
                >
                  <Text
                    style={{
                      color: platformVariables.brandWhite,
                    }}
                  >
                    This item is fulfilled by {store_item.fulfilled_by.name}. All shipping, refunds and issues will be handled directly with them.
                  </Text>
                </View>
              ) : null
            }
            <View
              style={{
                paddingTop: 20,
              }}
            >
              <Button
                block
                success
                disabled={(
                  !selectedSku ||
                  selectedSku.quantity === 0 ||
                  this.state.creatingOrder ||
                  !currentMember ||
                  !currentMember.default_payment ||
                  !currentMember.default_payment.last4
                )}
                onPress={() => this.beginCheckout()}
              >
                {
                  this.state.creatingOrder ? (
                    <ActivityIndicator />
                  ) : (
                    <Text>
                       Begin Checkout
                    </Text>
                  )
                }
              </Button>
            </View>
          </View>
        </View>
        {/* Checkout Modal */}
        <Modal isVisible={this.state.showOrderModal}>
          <View
            style={{
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            {
              (
                this.state.order !== null
              ) ? (
                <View
                  style={{
                    padding: 10,
                    backgroundColor: 'white',
                  }}
                >
                  {
                    (this.state.order.status !== 'paid') ? (
                      <View>
                        <Text>
                          Please, review your order before purchasing
                        </Text>
                        <View
                          style={{
                            paddingTop: 10,
                          }}
                        >
                          <View
                            style={{
                              paddingBottom: 10,
                            }}
                          >
                            <View
                              style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 18,
                                }}
                              >
                                {store_item.name}
                              </Text>
                              <Text
                                style={{
                                  fontSize: 14,
                                }}
                              >
                                {numeral(selectedSku.price).format('$0,0.00')}
                              </Text>
                            </View>
                            <View
                              style={{
                                paddingLeft: 10,
                              }}
                            >
                              {this._renderSelectedAttributes()}
                            </View>
                            <View>
                              {this._renderOrderItems()}
                            </View>

                            <View
                              style={{
                                paddingTop: 10,
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 18,
                                }}
                              >
                                Payment Method
                              </Text>
                              <View
                                style={{
                                  paddingTop: 4,
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                }}
                              >
                                <Text
                                  style={{
                                    fontSize: 14,
                                  }}
                                >
                                  Card
                                </Text>
                                <Text
                                  style={{
                                    fontSize: 14,
                                    textAlign: 'right',
                                  }}
                                >
                                  {currentMember.default_payment.brand}&nbsp;-&nbsp;
                                  {currentMember.default_payment.last4}&nbsp;-&nbsp;
                                  {currentMember.default_payment.exp_month}/
                                  {currentMember.default_payment.exp_year}
                                </Text>
                              </View>
                              {
                                APP_SHOW_BADGES ? (
                                  <View
                                    style={{
                                      paddingTop: 4,
                                      flexDirection: 'row',
                                      justifyContent: 'space-between',
                                      alignItems: 'flex-start',
                                    }}
                                  >
                                    <View>
                                      <Text
                                        style={{
                                          fontSize: 14,
                                        }}
                                      >
                                        Points
                                      </Text>
                                      <Text
                                        style={{
                                          fontSize: 12,
                                        }}
                                      >
                                        ({currentMember.points} available)
                                      </Text>
                                    </View>
                                    <View
                                      style={{
                                        alignItems: 'flex-end',
                                      }}
                                    >
                                      <Form>
                                        <Item>
                                          <Input
                                            placeholder='710'
                                            value={this.state.pointsUsed.toString()}
                                            onChangeText={value => {
                                              const intValue = parseInt(value, 10)
                                              const maxPoints = Math.min(currentMember.points, this.state.order.amount * 100)
                                              const pointsUsed = Math.floor(Math.min(isNaN(intValue) ? 0 : intValue, maxPoints))
                                              this.setState({
                                                pointsUsed,
                                                pointsUsedIsDirty: this.getPointsUsedInOrder() !== pointsUsed,
                                              })
                                            }}
                                            keyboardType='number-pad'
                                            autoCapitalize='none'
                                            autoCorrect={false}
                                            style={{
                                              width: 100,
                                              flex: 0,
                                              textAlign: 'right',
                                            }}
                                          />
                                        </Item>
                                      </Form>
                                      <View
                                        style={{
                                          paddingTop: 2,
                                          flexDirection: 'row',
                                          justifyContent: 'flex-end',
                                        }}
                                      >
                                        {
                                          this.state.updatingOrder ? (
                                            <ActivityIndicator />
                                          ) : (
                                            <Button
                                              small
                                              primary
                                              disabled={this.state.updatingOrder || !this.state.pointsUsedIsDirty}
                                              onPress={() => this.updatePointsUsed()}
                                            >
                                              <Text
                                                style={{
                                                  fontSize: 12,
                                                  color: platformVariables.brandWhite,
                                                }}
                                              >
                                                update
                                              </Text>
                                            </Button>
                                          )
                                        }
                                        <Text>&nbsp;</Text>
                                        <Button
                                          small
                                          danger
                                          disabled={this.state.updatingOrder || !this.state.pointsUsedIsDirty}
                                          onPress={() => this.handleResetPointsUsed()}
                                        >
                                          <Text
                                            style={{
                                              fontSize: 12,
                                              color: platformVariables.brandWhite,
                                            }}
                                          >
                                            reset
                                          </Text>
                                        </Button>
                                      </View>
                                    </View>
                                  </View>
                                ) : null
                              }
                            </View>

                            <View
                              style={{
                                paddingTop: 10,
                                flexDirection: 'row',
                                justifyContent: 'flex-end',
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 18,
                                }}
                              >
                                Total
                              </Text>
                              <View
                                style={{
                                  paddingLeft: 10,
                                }}
                              >
                                <Text
                                  style={{
                                    fontSize: 18,
                                  }}
                                >
                                  {numeral(this.state.order.amount).format('$0,0.00')}
                                </Text>
                              </View>
                            </View>

                            <View
                              style={{
                                paddingTop: 12,
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 18,
                                }}
                              >
                                Shipping To
                              </Text>
                              <View
                                style={{
                                  paddingTop:4,
                                }}
                              >
                                <Text
                                  style={{
                                    fontSize: 14,
                                    textAlign: 'right',
                                  }}
                                >
                                  {currentMember.location.street1}
                                </Text>
                                {
                                  currentMember.location.street2 ? (
                                    <Text
                                      style={{
                                        fontSize: 14,
                                        textAlign: 'right',
                                      }}
                                    >
                                      {currentMember.location.street2}
                                    </Text>
                                  ) : null
                                }
                                <Text
                                  style={{
                                    fontSize: 14,
                                    textAlign: 'right',
                                  }}
                                >
                                  {currentMember.location.city}, {currentMember.location.state} {currentMember.location.zip}
                                </Text>
                              </View>
                            </View>
                          </View>
                          {
                            this.state.order.status !== 'paid' ? (
                              <View>
                                <Button
                                  block
                                  success
                                  disabled={(
                                    this.state.payingOrder ||
                                    this.state.updatingOrder ||
                                    this.state.pointsUsedIsDirty ||
                                    this.state.cancellingOrder
                                  )}
                                  onPress={() => this.payOrder()}
                                >
                                  {
                                    this.state.payingOrder ? (
                                      <ActivityIndicator />
                                    ) : (
                                      <Text>
                                         Purchase
                                      </Text>
                                    )
                                  }
                                </Button>
                                <Button
                                  block
                                  light
                                  style={{
                                    marginTop: 10,
                                  }}
                                  disabled={(
                                    this.state.payingOrder ||
                                    this.state.updatingOrder ||
                                    this.state.cancellingOrder
                                  )}
                                  onPress={() => {
                                    this.cancelOrder().then(() => {
                                      this.setState({
                                        order: null,
                                        showOrderModal: false,
                                      })
                                    })
                                  }}
                                >
                                  {
                                    this.state.cancellingOrder ? (
                                      <ActivityIndicator />
                                    ) : (
                                      <Text>
                                         Cancel
                                      </Text>
                                    )
                                  }
                                </Button>
                              </View>
                            ) : null
                          }
                        </View>
                      </View>
                    ) : (
                      <View>
                        <Icon
                          style={{
                            textAlign: 'center',
                            color: platformVariables.brandSuccess,
                          }}
                          name='check-circle'
                        />
                        <View
                          style={{
                            paddingTop: 8,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 20,
                              fontStyle: 'italic',
                              textAlign: 'center',
                            }}
                          >
                            PURCHASED
                          </Text>
                        </View>
                        <View
                          style={{
                            paddingTop: 8,
                          }}
                        >
                          <Text>
                            We've received your order and will get it to you asap. Branded items can take 7-10 business days before being shipped.
                          </Text>
                        </View>
                        <View
                          style={{
                            paddingTop: 8,
                          }}
                        >
                          <Text>
                            You can review your orders from your profile and also find contact information to contact the vendor if there is an issue.
                          </Text>
                        </View>
                        <View
                          style={{
                            paddingTop: 8,
                          }}
                        >
                          <Text>
                            If you have any questions about your order, email us at support@diversifit.io
                          </Text>
                        </View>
                        <View
                          style={{
                            paddingTop: 20,
                          }}
                        >
                          <Button
                            primary
                            block
                            onPress={() => {
                              this.setState({
                                showOrderModal: false,
                              }, () => this.navigateToStore())
                            }}
                          >
                            <Text>Back to Store</Text>
                          </Button>
                        </View>
                      </View>
                    )
                  }
                </View>
              ) : null
            }
          </View>
        </Modal>
      </ScrollView>
    );
  }
}

export default compose(
  graphql(
    gql`
      query StoreItemDetail ($store_item_id: ID!) {
        store_item (id: $store_item_id) {
          id
          fulfilled_by {
            id name support_email support_phone
          }
          name
          caption
          description
          images
          skus {
            id attributes price quantity
          }
        }
        currentMember {
          id
          stripe_customer_id
          default_payment {
            exp_month exp_year brand last4
          }
          location {
            street1 street2 city state zip
          }
          points
        }
      }
    `, {
      options: (props) => ({
        notifyOnNetworkStatusChange: true,
        variables: {
          store_item_id: props.store_item_id,
        },
      }),
    }
  ),
  graphql(
    gql`
      mutation CreateOrder (
        $skus: [OrderItemsInput]!,
        $points: Int,
      ) {
        createOrder (
          skus: $skus,
          points: $points,
        ) {
          id
          amount
          items {
            amount
            type
          }
        }
      }
    `, {
      name: 'createOrder',
    }
  ),
  graphql(
    gql`
      mutation UpdatePointsOnOrder (
        $order_id: ID!,
        $points: Int!,
      ) {
        updatePointsOnOrder (
          order_id: $order_id,
          points: $points,
        ) {
          id
          amount
          items {
            amount
            type
          }
        }
      }
    `, {
      name: 'updatePointsOnOrder',
    }
  ),
  graphql(
    gql`
      mutation PayOrder (
        $order_id: ID!,
      ) {
        payOrder (
          order_id: $order_id,
        ) {
          id
          amount
          items {
            amount
            type
          }
          status
        }
      }
    `, {
      name: 'payOrder',
    }
  ),
  graphql(
    gql`
      mutation CancelOrder (
        $order_id: ID!,
      ) {
        cancelOrder (
          order_id: $order_id,
        ) {
          id
          amount
          items {
            amount
            type
          }
          status
        }
      }
    `, {
      name: 'cancelOrder',
    }
  ),
)(StoreItemDetail);
