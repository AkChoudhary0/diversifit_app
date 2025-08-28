import React from 'react';
import { Text, KeyboardAvoidingView, ScrollView, View, TouchableOpacity, Modal, RefreshControl, TextInput, Keyboard, Image } from 'react-native';
import { Button } from 'native-base';
import Icon from 'react-native-vector-icons/FontAwesome'
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';
import ImageSelector from '../ImageSelector'

import platformVariables from '../../native-base-theme/variables/platform'
import { getQueryParameter } from '../../Util'
import colors from '../../native-base-theme/variables/platform';

class SocialPostCreate extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      text: '',
      imageUrl: '',
      uploadingImage: false,
      imageSelectorVisible: false,
      previewWidth: null,
      textError: false,
      disabled: false,
    }
  }


  setModalVisible(visible) {
    this.setState({modalVisible: visible});
  }

  componentWillUnmount(workout) {
    Keyboard.dismiss()
  }

  createSocialPost() {
    const market = this.props.market_id

    const {
      text,
    } = this.state
    let textError = false

    if (text.trim().length === 0) {
      textError = true
      errorMessage = 'Content is required'
    }
    this.setState({
      textError,
    })

    if (
      textError
    ) {
      return
    }

    this.setState({
      disabled: true,
    })
    this.props.createSocialPost({
      variables: {
        text: text.trim(),
        media: this.state.imageUrl ? [ this.state.imageUrl ] : null,
        market,
      }
    }).then((response) => {
      this.goToSocialPostList()
    }).catch((response) => {
      this.setState({
        disabled: false,
      })
    })
  }

  goToSocialPostList() {
    Keyboard.dismiss()
    this.props.navigation.goBack()
  }

  handleInputChange = (field, value) => {
    this.setState({
      [field]: value,
    });
  };

  pictureSelected(data) {
    const {
      uri,
      type,
    } = data
    const regex = /\.([a-z0-4]+)$/ig
    const uri_exec = regex.exec(uri)
    let ext = type
    if (uri_exec.length > 1) {
      ext = uri_exec[1]
    }
    const base64DataUri = `data:${type}/${ext};base64,${data.base64}`
    this.setState({
      imageSelectorVisible: false,
      uploadingImage: true,
    })
    this.props.uploadPostPicture({
      variables: {
        base64_data_uri: base64DataUri,
      }
    }).then((data) => {
      this.setState({
        imageUrl: data.data.uploadPostPicture,
        uploadingImage: false,
      })
    })
  }

  renderImage() {
    if (this.state.imageUrl && this.state.previewWidth !== null) {
      const imageWidth = getQueryParameter('width', this.state.imageUrl)
      const imageHeight = getQueryParameter('height', this.state.imageUrl)
      const widthRatio = this.state.previewWidth / imageWidth
      const height = widthRatio * imageHeight
      // console.log(this.state.imageUrl)
      return (
        <View
          onLayout={(event) => {
            const { width } = event.nativeEvent.layout;
            this.setState({
              previewWidth: width,
            })
          }}
          style={{
            flex: 1,
            flexDirection: 'row',
            height: height,
          }}
        >
          <Image
            source={{uri: this.state.imageUrl}}
            resizeMode='contain'
            style={{
              flex:1
            }}
          />
        </View>
      )
    }
    return (
      <View
        style={{
          flex: 1,
        }}
        onLayout={(event) => {
          const { width } = event.nativeEvent.layout;
          this.setState({
            previewWidth: width,
          })
        }}
      >
        <Icon
          style={{
            color: platformVariables.brandGray,
            textAlign: 'center',
            fontSize: 100,
          }}
          name="image"
        />
        <Text
          style={{
            color: platformVariables.brandGray,
            textAlign: 'center',
            fontStyle: 'italic',
          }}
        >
          {this.state.uploadingImage ? 'Uploading Image' : 'ADD IMAGE'}
        </Text>
      </View>
    )
  }

  render() {
    return (
      <KeyboardAvoidingView
        style={{
          flex: 1,
        }}
        behavior='padding'
        keyboardVerticalOffset={150}
        enabled
      >
        <ScrollView style={{
          backgroundColor: platformVariables.brandWhite,
          padding: 10,
          flex: 1,
        }}>
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              marginBottom: 20,
            }}
            onPress={() => this.setState({ imageSelectorVisible: true })}
            disabled={this.state.disabled}
          >
            {this.renderImage()}
          </TouchableOpacity>
          <ImageSelector
            imageConfig={{
              allowsEditing: false,
              base64: true,
              quality: .75,
              mediaTypes: 'Images',
            }}
            isVisible={this.state.imageSelectorVisible}
            pictureSelected={this.pictureSelected.bind(this)}
            cancel={() => this.setState({ imageSelectorVisible: false })}
          />

          <TextInput
            placeholder="I love fitness!!!!!!"
            onChangeText={value => this.handleInputChange('text', value)}
            keyboardType="default"
            autoCorrect
            style={{
              borderTopWidth: 0,
              borderBottomWidth: 0,
              fontSize: 16,
            }}
            underlineColorAndroid="transparent"
            multiline
            value={this.state.text}
          />
          <View
            style={{
              paddingTop: 30,
            }}
          >
            <TouchableOpacity
              onPress={() => this.createSocialPost()}
              disabled={this.state.disabled || this.state.text.length === 0 || this.state.uploadingImage}
              style={{
                padding: 10,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: colors.brandPrimary,
              }}
            >
              <Text style={{ textAlign: 'center', color: colors.brandWhite }}>
                {this.state.uploadingImage ? 'Uploading Image' : 'Post'}
              </Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              paddingTop: 10,
            }}
          >
            <TouchableOpacity
              onPress={() => this.goToSocialPostList()}
              disabled={this.state.disabled}
              style={{
                padding: 10,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: colors.brandGray,
              }}
            >
              <Text style={{ textAlign: 'center', color: colors.brandWhite }}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }
}

export default compose(
  graphql(
    gql`
      mutation CreateSocialPost ($text: String!, $media: [String], $market: ID) {
        createSocialPost(
          text: $text,
          media: $media,
          market: $market,
        ) {
          id
          text
          media
        }
      }
    `, {
      name: 'createSocialPost',
    }
  ),
  graphql(
    gql`
      mutation UploadPostPicture($base64_data_uri: String!) {
        uploadPostPicture(base64_data_uri: $base64_data_uri)
      }
    `, {
      name: 'uploadPostPicture',
    }
  ),
)(SocialPostCreate);
