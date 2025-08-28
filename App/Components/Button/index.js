import React from 'react'
import { View, Animated, Easing } from 'react-native'
import Icon from 'react-native-vector-icons/FontAwesome'

const AnimatedIcon = Animated.createAnimatedComponent(Icon)
class Button extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      rotateAnimation: new Animated.Value(0),
    }
  }
  componentDidMount () {
    this.spin()
  }
  spin() {
    this.state.rotateAnimation.setValue(0);

    Animated.timing(this.state.rotateAnimation, {
      toValue: 1,
      duration: 750,
      easing: Easing.linear
    }).start((animation) => {
      if (animation.finished) {
        this.spin();
      }
    });
  }


  render() {
    const rotateProp = this.state.rotateAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg']
    })
    return (
      <TouchableOpacity {...this.props}>
        <View>{this.props.children}</View>
        {
          this.props.showSpinner ? (
            <View>
              <Animated.Text
                style={{
                  transform: [
                    {
                      rotate: rotateProp
                    }
                  ]
                }}
              >
                <Icon name="sync-alt" />
              </Animated.Text>
            </View>
          ) : null
        }
      </TouchableOpacity>
    )
  }
}

export default Button
