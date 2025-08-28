import React from 'react';
import { View, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';

import platformVariables from '../../native-base-theme/variables/platform'

import { DeploymentContext } from '../../Contexts/Deployment'

const patchPostMessageJsCode = `(
  function() {
    // alert('something')
    // window.ReactNativeWebView.postMessage(JSON.stringify(window.location));

    window.postMessage = function(message, targetOrigin, transfer) {
      // alert(targetOrigin)
      // alert(transfer)
      // alert(originalPostMessage)
      window.ReactNativeWebView.postMessage(message);
    };
  }
)();`;

class ProfilePaymentInfo extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      sourceUpdated: false,
      errorMessage: '',
    }
  }

  goBackToActionList() {
    this.props.navigation.navigate('ProfileActionList')
  }

  handleWebViewMessage(event) {
    try {
      let message = JSON.parse(event.nativeEvent.data)

      if (message.error !== null) {
        throw new Error(err)
      }
      if (
        message.data &&
        message.data.event &&
        message.data.event === 'cancel'
      ) {
        return this.goBackToActionList()
      }
      this.props.updateMemberSource({
        variables: {
          sourceid: message.data.source.id,
        },
      }).then(({ data }) => {
        if (data.updateMemberSource) {
          this.setState({ sourceUpdated: true })
        }
      })
    }
    catch(err) {
      console.log(err.message)
      this.setState({ errorMessage: err.message })
    }
  }

  render() {
    const { currentMember } = this.props.data;

    if (!currentMember) {
      return (
        <View>
          <Text>Loading...</Text>
        </View>
      )
    }

    const { navigate } = this.props.navigation

    return (
      <View
        style={{
          flex: 1,
          padding: 4,
          backgroundColor: 'transparent',
        }}
      >
        <DeploymentContext.Consumer>
          {({ deploymentEnv }) => (
            <React.Fragment>
              {
                !this.state.sourceUpdated ? (
                  <View
                    style={{
                      flex: 1,
                    }}
                  >
                    <WebView
                      onMessage={(data) => this.handleWebViewMessage(data)}
                      source={{
                        uri: `${deploymentEnv.apiBaseUrl}/app-webviews/payment-info/${deploymentEnv.stripePkKey}`,
                      }}
                      style={{
                        flex: 1,
                        backgroundColor: 'transparent',
                      }}
                      injectedJavaScript={patchPostMessageJsCode}
                    />
                    {
                      this.state.errorMessage.length > 0 ? (
                        <View style={{ paddingTop: 20 }}>
                          <Text>{this.state.errorMessage}</Text>
                        </View>
                      ) : null
                    }
                  </View>
                ) : (
                  <View style={{ paddingTop: 20 }}>
                    <Text
                      style={{
                        fontStyle: 'italic',
                        textAlign: 'center',
                      }}
                    >
                      Payment method has been updated!
                    </Text>
                  </View>
                )
              }
            </React.Fragment>
          )}
        </DeploymentContext.Consumer>
      </View>
    )
  }
}

export default compose(
  graphql(
    gql`
      query GetProfilePaymentInfo {
        currentMember {
          id
          email
          fname
          lname
          birthdate
        }
      }
    `
  ),
  graphql(
    gql`
      mutation UpdateMemberSource($sourceid: ID!) {
        updateMemberSource(source_id: $sourceid)
      }
    `, {
      name: 'updateMemberSource'
    }
  )
)(ProfilePaymentInfo);

const HTML = `
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      html, body {
        height: 100%;
        width: 100%;
        font-size: 16px;
        background: transparent;
      }
      body {
        overflow-y: auto;
      }
      button {
        font-size: 16px;
        -webkit-appearance: none;
        border: none;
        border-radius: 0px;
        padding: 10px;
        width: 100%;
        transition: background 200ms linear;
        box-shadow: 0 3px 5px rgba(99, 99, 99, .7);
        outline: none;
        font-weight: 400;
      }
      button:disabled,
      button:hover:disabled {
        background: ${platformVariables.brandLight};
      }
      button.success {
        background: ${platformVariables.brandSuccess};
        color: white;
      }
      button.success:hover {
        background: ${platformVariables.brandSuccess};
      }
      button.light {
        background: ${platformVariables.brandLight};
        color: rgb(34, 34, 34);
      }
      button.light:hover {
        background: ${platformVariables.brandLight};
      }
      .element-container {
        padding: 16px 0px;
        border-bottom: 1px solid ${platformVariables.inputBorderColor};
      }
    </style>
  </head>
  <body>
    <script src="https://js.stripe.com/v3/"></script>
    <script>
      var stripe = Stripe('pk_test_ItIaNMkwQpwVi0eXQv5oeQYH');
      var elements = stripe.elements();
    </script>
    <form id="paymentForm">
      <div class="form-row">
        <div id="cardNumber" class='element-container'></div>
        <div id="cardExpiry" class='element-container'></div>
        <div id="cardCvc" class='element-container'></div>

        <!-- Used to display form errors. -->
        <div id="card-errors" role="alert"></div>
      </div>
      <div style='padding-top: 20px'>
        <button type='submit' class='success' id='saveButton'>SAVE</button>
      </div>
      <div style='padding-top: 20px'>
        <button type='button' class='light' id='cancelButton'>CANCEL</button>
      </div>
    </form>
    <script type='application/javascript'>
      // Custom styling can be passed to options when creating an Element.
      var style = {
        base: {
          // Add your base input styles here. For example:
          fontSize: '${platformVariables.inputFontSize}px',
          color: '${platformVariables.textColor}',
        }
      };

      // Create an instance of the card Element.
      var cardNumber = elements.create('cardNumber', {style: style});
      var cardExpiry = elements.create('cardExpiry', {style: style});
      var cardCvc = elements.create('cardCvc', {style: style});

      cardNumber.mount('#cardNumber');
      cardExpiry.mount('#cardExpiry');
      cardCvc.mount('#cardCvc');

      var form = document.getElementById('paymentForm');
      var saveButton = document.getElementById('saveButton');
      var cancelButton = document.getElementById('cancelButton');
      form.addEventListener('submit', function(event) {
        event.preventDefault();
        saveButton.disabled = true;

        stripe.createSource(cardNumber).then(function(result) {
          saveButton.disabled = false;
          return {
            error: null,
            data: result,
          }
        }).catch(function(error){
          saveButton.disabled = false;
          return {
            error: error,
            data: null,
          }
        }).then(function(data) {
          window.postMessage(JSON.stringify(data),'*');
        })
      });

      cancelButton.addEventListener('click', function(){
        window.postMessage(JSON.stringify({
          error: null,
          data: {
            event: 'cancel',
          }
        }),'*');
      })

    </script>
  </body>
</html>

`
