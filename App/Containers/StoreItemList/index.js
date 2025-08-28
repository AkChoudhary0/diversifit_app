import React from 'react';
import { Text, ScrollView, View, TouchableOpacity, Image, RefreshControl, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';
import numeral from 'numeral';

import platformVariables from '../../native-base-theme/variables/platform'

import PickerModal from '../../Components/Picker'
import LoadingSplash from '../../Components/LoadingSplash'

import { MarketModal } from '../MarketModal'

const LineBreak = ({ height = 4 }) => <View style={{ height }}></View>

class StoreItemList extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      refreshing: false,
      show_market_modal: false,
    }

    this.scrollRef = null
  }

  navigateToStoreItemDetail(store_item_id) {
    this.props.navigation.navigate('StoreItemDetail', { store_item_id })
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

  getCell(store_item) {
    const price = store_item.skus.reduce((a, v) => {
      return Math.min(a, v.price)
    }, Infinity)
    return (
      <TouchableOpacity
        style={{
          flex: 1,
          padding: 10,
          backgroundColor: platformVariables.brandWhite,
        }}
        onPress={() => {
          this.navigateToStoreItemDetail(store_item.id)
        }}
      >
        <View
          style={{
            height: 200,
            width: '100%',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Image
            style={{
              width: '100%',
              height: '100%',
            }}
            source={{uri: store_item.images[0]}}
          />
        </View>
        <LineBreak />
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
      </TouchableOpacity>
    )
  }

  getRows() {
    const jsx = []
    const {
      data,
    } = this.props

    if (!data) {
      return null
    }

    const {
      store_items = [],
    } = data

    for (let i = 0; i < store_items.length; i += 2) {
      const store_itemOne = store_items[i]
      const store_itemTwo = store_items.length - 1 >= i + 1 ? store_items[i + 1] : null
      jsx.push(
        <View
          key={i}
          style={{
            flex: 1,
            flexDirection: 'row',
          }}
        >
          {this.getCell(store_itemOne)}
          {store_itemTwo ? this.getCell(store_itemTwo) : <View style={{flex: 1}}></View>}
        </View>
      )
    }
    return jsx
  }

  getHeader() {
    const {
      markets = [],
    } = this.props.data

    const {
      selectedMarketCode, // string
    } = this.props

    const selectedMarket = markets.find((market) => market.code === selectedMarketCode)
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
            Store
          </Text>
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
            &nbsp;{selectedMarket ? selectedMarket.name : 'Market'}
          </Text>
        </TouchableOpacity>
        <MarketModal
          visible={this.state.show_market_modal}
          onClose={() => this.setState({ show_market_modal: false })}
          onMarketSelected={(market) => {
            const _market = markets.find((m) => market.id === m.id)
            this.props.marketPress(_market.code)
            this.setState({ show_market_modal: false })
          }}
          selectedMarket={selectedMarket}
        />
      </View>
    )
  }

  render() {
    const {
      store_items = [],
      currentMember,
    } = this.props.data

    if (!currentMember) {
      return <LoadingSplash />
    }

    return (
      <View
        style={{
          flex: 1,
          display: 'flex',
          backgroundColor: platformVariables.brandWhite,
        }}
      >
        {this.getHeader()}
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={this.props.data.networkStatus === 4}
              onRefresh={() => this.props.data.refetch()}
            />
          }
          style={{
            flex: 1,
            zIndex: 0,
          }}
        >
          {this.getRows()}
        </ScrollView>
      </View>
    )
  }
}

const PAGE_SIZE = 10

export default compose(
  graphql(
    gql`
      query StoreItems($market_code: String) {
        store_items (market_code: $market_code) {
          id
          name
          caption
          description
          images
          skus {
            id attributes price
          }
        }
        currentMember {
          id
        }
        markets {
          id name code
        }
      }
    `, {
      options: ({ selectedMarketCode }) => ({
        notifyOnNetworkStatusChange: true,
        variables: {
          market_code: selectedMarketCode,
        },
      })
    }
  ),
)(StoreItemList);
