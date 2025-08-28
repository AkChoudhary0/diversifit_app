import React from 'react'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';

import SocialPostList from '../SocialPostList'
import LoadingSplash from '../../Components/LoadingSplash'

class SocialPostListWrapper extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      selectedMarket: props.data.currentMember ? props.data.currentMember.market.id : null,
    }

    this.marketPress = this.marketPress.bind(this)
  }

  componentWillReceiveProps(nextProps) {
    if (this.state.selectedMarket === null) {
      this.setState({
        selectedMarket: nextProps.data.currentMember ? nextProps.data.currentMember.market.id : null,
      })
    }
  }

  dayPress(day, forceUpdate) {
    this.setState({
      selectedDay: day.clone(),
    }, forceUpdate)
  }

  marketPress(market) {
    this.setState({
      selectedMarket: market,
    })
  }

  render() {
    const {
      selectedMarket,
    } = this.state

    const {
      currentMember,
    } = this.props.data

    if (!currentMember) {
      return <LoadingSplash />
    }

    return (
      <SocialPostList
        navigation={this.props.navigation}
        marketPress={this.marketPress}
        selectedMarket={selectedMarket}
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
          id name
        }
      }
    }
  `
)(SocialPostListWrapper)
