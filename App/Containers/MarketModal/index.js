import React from 'react'
import { Modal, View } from 'react-native'
import Constants from 'expo-constants'
import {
  useQuery,
  gql,
} from "@apollo/client";
import { colors } from '../../Constants'
import { ModalButton } from '../../Components/Modal/Button'

function MarketModal(props) {
  const {
    visible,
    onMarketSelected,
    onClose = () => {},
    markets = null, // allow market list override
    selectedMarket = null,
  } = props

  const {
    error,
    data = {},
  } = useQuery(
    gql`
      query GetMarketsForMarketModal {
        markets {
          id name code
        }
      }
    `,
    {
      fetchPolicy: 'network-only',
    }
  )

  if (error) {
    return (
      <View style={{ justifyContent: 'center', alignItems: 'center', flex: 1 }}>
        <Text>{error.message}</Text>
        <Text>Check your internet connection</Text>
        <Text>Close app and restart</Text>
      </View>
    )
  }

  const {
    markets: _markets = [],
  } = data

  return (
    <Modal
      visible={visible}
      animationType='slide'
      presentationStyle='pageSheet'
      onRequestClose={() => {
        onClose();
      }}
    >
      <View
        style={{
          paddingBottom: Constants.statusBarHeight,
          flex: 1,
          backgroundColor: colors.brandWhite,
        }}
      >
        {
          (markets || _markets).map((_market) => (
            <ModalButton
              key={_market.id}
              onPress={() => {
                onMarketSelected(_market)
              }}
              textColor={_market.id === selectedMarket?.id ? colors.brandSuccess : null}
            >
              {_market.name}
            </ModalButton>
          ))
        }
        <ModalButton
          onPress={() => {
            onClose(false)
          }}
        >
          Cancel
        </ModalButton>
      </View>
    </Modal>
  )
}

export { MarketModal }