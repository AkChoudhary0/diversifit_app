import React from 'react';
import { TouchableWithoutFeedback, View, Image } from 'react-native';
import { getQueryParameter } from '../../Util'

export default class DynamicSizingImage extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      previewWidth: null,
    }
  }

  render() {
    const {
      imageStyle = {},
      wrapperStyle = {},
      onPress = () => {},
    } = this.props
    if (this.state.previewWidth !== null) {
      const imageWidth = getQueryParameter('width', this.props.imageUrl) || 400
      const imageHeight = getQueryParameter('height', this.props.imageUrl) || 400
      const widthRatio = this.state.previewWidth / imageWidth
      const height = widthRatio * imageHeight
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
            ...wrapperStyle,
          }}
        >
          <TouchableWithoutFeedback
            style={{
              flex: 1,
            }}
            onPress={onPress}
          >
            <Image
              source={{
                uri: this.props.imageUrl,
              }}
              resizeMode='contain'
              style={{
                flex: 1,
                ...imageStyle,
              }}
            />
          </TouchableWithoutFeedback>
        </View>
      )
    }
    return (
      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          height: 0,
        }}
        onLayout={(event) => {
          const { width } = event.nativeEvent.layout;
          this.setState({
            previewWidth: width,
          })
        }}
      >
      </View>
    )
  }
}
