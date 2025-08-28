import React from 'react';
import { View, Text } from 'react-native';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../../helpers';

class ProfileChargeDetail extends React.Component {
  constructor(props) {
    super(props);
  }

  render() {
    const { charge } = this.props.data

    if (!charge) {
      return (
        <View>
          <Text>Loading...</Text>
        </View>
      )
    }

    const { navigate } = this.props.navigation

    return (
      <View>
        <Text>{charge.amount}</Text>
        <Text>{charge.description}</Text>
      </View>
    )
  }
}

export default compose(
  graphql(
    gql`
      query GetProfileChargeDetail ($chargeid: ID!) {
        charge(id: $chargeid) {
          id
          amount
          created_at
          description
          source_description
        }
      }
    `, {
      options: (props) => {
        return {
          variables: {
            chargeid: props.route.params.charge.id
          }
        }
      }
    }
  )
)(ProfileChargeDetail);
