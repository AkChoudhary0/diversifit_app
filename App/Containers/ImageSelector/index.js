import React from 'react'
import { Text, TouchableOpacity, Modal, View } from 'react-native'

import * as ImagePicker from 'expo-image-picker'
import { Camera } from 'expo-camera'

import platformVariables from '../../native-base-theme/variables/platform'

const actionButtonStyle = {
  padding: 14,
  borderBottomWidth: 1,
  borderBottomColor: platformVariables.brandLight,
}

const actionButtonTextStyle = {
  textAlign: 'center',
  fontSize: 20,
}

function ImageSelector({
  isVisible,
  cancel,
  pictureSelected,
  imageConfig,
}) {
  const defaultOptions = imageConfig || {
    allowsEditing: true,
    aspect: '1:1',
    base64: true,
    quality: .5,
    mediaTypes: ImagePicker.MediaTypeOptions.All,
  }

  React.useEffect(() => {
    (async () => {
      await Camera.requestPermissionsAsync();
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    })();
  }, []);

  const openImagePicker = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      alert('To enable camera roll access, Settings > diversiFIT > Photos')
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync(defaultOptions);

    if (pickerResult.cancelled === true) {
      return;
    }

    pictureSelected(pickerResult);
  };

  const openCamera = async () => {
    const { status } = await Camera.requestPermissionsAsync();

    if (status !== 'granted') {
      if (status === 'denied') {
        alert('To enable camera, Settings > diversiFIT > Camera')
      }
      else {
        alert('Permission to access camera is required!')
      }
      return;
    }

    const cameraResult = await ImagePicker.launchCameraAsync(defaultOptions);

    if (cameraResult.cancelled === true) {
      return;
    }

    pictureSelected(cameraResult);
  }

  return (
    <React.Fragment>
      <Modal
        visible={isVisible}
        animationType='slide'
        presentationStyle='pageSheet'
      >
        <View style={{ flex: 1 }}>
          <View style={{ paddingHorizontal: 10, backgroundColor: 'white', borderRadius: 2, }}>
            <TouchableOpacity style={actionButtonStyle} onPress={() => openImagePicker()}>
              <Text
                style={{
                  ...actionButtonTextStyle,
                  color: platformVariables.brandPrimary,
                }}
              >
                Camera Roll
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={actionButtonStyle} onPress={() => openCamera()}>
              <Text
                style={{
                  ...actionButtonTextStyle,
                  color: platformVariables.brandPrimary,
                }}
              >
                Camera
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={actionButtonStyle} onPress={() => cancel()}>
              <Text
                style={{
                  ...actionButtonTextStyle,
                  color: platformVariables.brandDanger,
                }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </React.Fragment>
  )
}

export default ImageSelector
