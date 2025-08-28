import React from 'react'
import moment from 'moment'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';

import StoreItemList from '../StoreItemList'
import LoadingSplash from '../../Components/LoadingSplash'

class StoreItemListWrapper extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      selectedMarketCode: props.data.currentMember ? props.data.currentMember.market.code : null,
    }

    this.marketPress = this.marketPress.bind(this)
  }

  componentWillReceiveProps(nextProps) {
    if (this.state.selectedMarketCode === null) {
      this.setState({
        selectedMarketCode: nextProps.data.currentMember ? nextProps.data.currentMember.market.code : null,
      })
    }
  }

  marketPress(market) {
    this.setState({
      selectedMarketCode: market,
    })
  }

  render() {
    const {
      selectedMarketCode,
    } = this.state

    const {
      currentMember,
    } = this.props.data

    if (!currentMember) {
      return <LoadingSplash />
    }

    return (
      <StoreItemList
        navigation={this.props.navigation}
        marketPress={this.marketPress}
        selectedMarketCode={selectedMarketCode}
      />
    )
  }
}

export default graphql(
  gql`
    query GetMarketList {
      currentMember {
        id
        market {
          id name code
        }
      }
    }
  `
)(StoreItemListWrapper)
