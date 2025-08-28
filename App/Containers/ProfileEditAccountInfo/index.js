import React from 'react';
import { Text, KeyboardAvoidingView, View, ScrollView } from 'react-native';
import { Button, Form, Item, Input, Label } from 'native-base';
import { gql } from "@apollo/client";
import { graphql } from '@apollo/client/react/hoc';
import { compose } from '../../helpers';
import moment from 'moment'
import PickerModal from '../../Components/Picker'
import { states } from 'us'

import platformVariables from '../../native-base-theme/variables/platform'

import phoneCarriers from './phone-carriers'

const FIELDS = [
  'fname',
  'lname',
  'email',
  {
    key: 'phone',
    accessor: (v) => v.phone || '',
    resolver: (v) => v,
  },
  {
    key: 'phone_carrier',
    accessor: (v) => v.phone_carrier || '',
    resolver: (v) => v,
  },
  {
    key: 'birthdate',
    accessor: (v) => moment(v.birthdate).format('MM/DD/YYYY'),
    resolver: (v) => {
      const birthdateSplit = v.split('/')
      return `${birthdateSplit[2]}-${birthdateSplit[0]}-${birthdateSplit[1]}`
    },
  },
  'gender',
  {
    key: 'street1',
    accessor: (v) => v.location ? v.location.street1 || ''  : '',
    resolver: (v) => v,
  },
  {
    key: 'street2',
    accessor: (v) => v.location ? v.location.street2 || ''  : '',
    resolver: (v) => v,
  },
  {
    key: 'city',
    accessor: (v) => v.location ? v.location.city || ''  : '',
    resolver: (v) => v,
  },
  {
    key: 'state',
    accessor: (v) => v.location ? v.location.state || ''  : '',
    resolver: (v) => v,
  },
  {
    key: 'zip',
    accessor: (v) => v.location ? v.location.zip || ''  : '',
    resolver: (v) => v,
  },
  {
    key: 'emergency_contact_name',
    accessor: (v) => v.emergency_contact ? v.emergency_contact.name || '' : '',
    resolver: (v) => v
  },
  {
    key: 'emergency_contact_email',
    accessor: (v) => v.emergency_contact ? v.emergency_contact.email || '' : '',
    resolver: (v) => v
  },
  {
    key: 'emergency_contact_phone',
    accessor: (v) => v.emergency_contact ? v.emergency_contact.phone || '' : '',
    resolver: (v) => v
  },
  {
    key: 'emergency_contact_relationship',
    accessor: (v) => v.emergency_contact ? v.emergency_contact.relationship || '' : '',
    resolver: (v) => v
  },
]

const REQUIRED_FIELDS = [
  'fname',
  'lname',
  'email',
  'phone',
  'phone_carrier',
  {
    key: 'birthdate',
    errorFinder: (v) => {
      const date = moment(v, 'MM/DD/YYYY', true)

      return date.isValid() ? false : true
    },
  },
  'gender',
  'street1',
  'city',
  'state',
  'zip',
  'emergency_contact_name',
  'emergency_contact_email',
  'emergency_contact_phone',
  'emergency_contact_relationship',
]

const SectionLabel = (props) => (
  <View
    style={{
      paddingTop: 30,
      paddingBottom: 0,
      paddingHorizontal: 14,
    }}
  >
    <Text
      style={{
        fontWeight: "800",
        fontSize: 20,
      }}
    >
      {props.children}
    </Text>
  </View>
)

const ItemX = ({
  style = {},
  children,
}) => (
  <View
    style={{
      paddingHorizontal: 14,
      ...style,
    }}
  >
    {children}
  </View>
)

class ProfileEditAccountInfo extends React.Component {
  constructor(props) {
    super(props)

    this.currentMemberReceived = false

    this.state = {
      errorMessage: '',
      ...this.getStateFromProps(props),
    }
  }

  componentWillReceiveProps(nextProps) {
    if (!this.currentMemberReceived) {
      this.setState(this.getStateFromProps(nextProps))
    }
  }

  getStateFromProps(props) {
    const {
      currentMember = {},
    } = props.data

    if (currentMember.id) {
      this.currentMemberReceived = true
    }

    const stateUpdate = {}
    for (const FIELD of FIELDS) {
      if (typeof FIELD === 'string') {
        stateUpdate[FIELD] = currentMember[FIELD]
        stateUpdate[`${FIELD}Error`] = false
      }
      else if (typeof FIELD === 'object') {
        stateUpdate[FIELD.key] = FIELD.accessor(currentMember)
        stateUpdate[`${FIELD.key}Error`] = false
      }
      else {
        console.log(`Don't know what to do with ${FIELD}`)
      }
    }

    return stateUpdate
  }

  handleInputChange = (key, value) => {
    const newState = {
      ...this.state,
      [key]: value,
    };
    this.setState(newState, this.formIsValid)
  }

  formIsValid = () => {
    const stateUpdate = {}
    let hasError = false

    for (const FIELD of REQUIRED_FIELDS) {
      if (typeof FIELD === 'string') {
        stateUpdate[`${FIELD}Error`] = this.state[FIELD].length === 0
        hasError = hasError || stateUpdate[`${FIELD}Error`]
      }
      else if (typeof FIELD === 'object') {
        stateUpdate[`${FIELD.key}Error`] = FIELD.errorFinder(this.state[FIELD.key])
        hasError = hasError || stateUpdate[`${FIELD.key}Error`]
      }
    }

    this.setState({
      ...stateUpdate,
      errorMessage: hasError ? 'Please fill in all required fields' : '',
    })

    return !hasError
  }

  handleSubmit = () => {
    if (!this.formIsValid()) {
      return
    }
    const variables = {}
    for (const FIELD of FIELDS) {
      if (typeof FIELD === 'string') {
        variables[FIELD] = this.state[FIELD]
      }
      else if (typeof FIELD === 'object') {
        variables[FIELD.key] = FIELD.resolver(this.state[FIELD.key])
      }
    }

    this.setState({ mutating: true })

    this.props.mutate({
      variables
    }).then(({ data }) => {
      const {
        onUpdated,
      } = this.props
      if (typeof onUpdated === 'function') {
        onUpdated()
      }
    })
    .catch(e => {
      this.setState({
        errorMessage: e.message.replace(/GraphQL error: /ig, '')
      })
    }).then(() => {
      this.setState({ mutating: false })
    })
  };

  render() {
    const { currentMember } = this.props.data;

    if (!currentMember) {
      return (
        <View>
          <Text>Loading...</Text>
        </View>
      )
    }

    return (
      <ScrollView
        style={{
          flex: 1,
        }}
      >
        <KeyboardAvoidingView
          style={{
            flex: 1,
          }}
          behavior="padding"
          keyboardVerticalOffset={150}
          enabled
        >
          <Form>
            <SectionLabel>Bio</SectionLabel>
            <Item error={this.state.fnameError} stackedLabel>
              <Label>First Name*</Label>
              <Input
                placeholder='Steven'
                value={this.state.fname}
                onChangeText={value => this.handleInputChange('fname', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <Item error={this.state.lnameError} stackedLabel>
              <Label>Last Name*</Label>
              <Input
                placeholder='Kaspar'
                value={this.state.lname}
                onChangeText={value => this.handleInputChange('lname', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <Item error={this.state.birthdateError} stackedLabel>
              <Label>Birthdate* (mm/dd/yyyy)</Label>
              <Input
                placeholder='01/01/1992'
                value={this.state.birthdate}
                onChangeText={value => this.handleInputChange('birthdate', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <Item error={this.state.genderError} stackedLabel>
              <Label>Gender*</Label>
              <Input
                placeholder='female'
                value={this.state.gender}
                onChangeText={value => this.handleInputChange('gender', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <SectionLabel>Contact Info</SectionLabel>
            <Item error={this.state.emailError} stackedLabel>
              <Label>Email*</Label>
              <Input
                placeholder='steven@diversifit.io'
                value={this.state.email}
                onChangeText={value => this.handleInputChange('email', value)}
                keyboardType='email-address'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <Item error={this.state.phoneError} stackedLabel>
              <Label>Phone*</Label>
              <Input
                placeholder='9016527089'
                value={this.state.phone}
                onChangeText={value => this.handleInputChange('phone', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <Item error={this.state.phone_carrierError} stackedLabel>
              <Label>Phone Carrier*</Label>
              <PickerModal
                value={this.state.phone_carrier}
                options={phoneCarriers.map((carrier) => ({
                  label: carrier.label,
                  value: carrier.label,
                }))}
                placeholder="Select Phone Carrier"
                triggerTextStyle={{ fontSize: 16 }}
                onSelectValue={value => this.handleInputChange('phone_carrier', value)}
              />
            </Item>
            <SectionLabel>Address</SectionLabel>
            <Item error={this.state.street1Error} stackedLabel>
              <Label>Street 1*</Label>
              <Input
                placeholder='123 Main Street'
                value={this.state.street1}
                onChangeText={value => this.handleInputChange('street1', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <Item error={this.state.street2Error} stackedLabel>
              <Label>Street 2</Label>
              <Input
                placeholder='Unit 4'
                value={this.state.street2}
                onChangeText={value => this.handleInputChange('street2', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <Item error={this.state.cityError} stackedLabel>
              <Label>City*</Label>
              <Input
                placeholder='Memphis'
                value={this.state.city}
                onChangeText={value => this.handleInputChange('city', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <Item error={this.state.stateError} stackedLabel>
              <Label>State Code*</Label>
              <PickerModal
                value={this.state.state}
                options={Object.keys(states).map((state_key) => ({
                  label: states[state_key].name,
                  value: state_key,
                }))}
                placeholder="Select State"
                triggerTextStyle={{ fontSize: 16 }}
                onSelectValue={value => this.handleInputChange('state', value)}
              />
            </Item>
            <Item error={this.state.zipError} stackedLabel>
              <Label>Zip*</Label>
              <Input
                placeholder='38117'
                value={this.state.zip}
                onChangeText={value => this.handleInputChange('zip', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <SectionLabel>Emergency Contact</SectionLabel>
            <Item error={this.state.emergency_contact_nameError} stackedLabel>
              <Label>Emergency Contact Full Name*</Label>
              <Input
                placeholder='Anna Laura Kaspar'
                value={this.state.emergency_contact_name}
                onChangeText={value => this.handleInputChange('emergency_contact_name', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <Item error={this.state.emergency_contact_emailError} stackedLabel>
              <Label>Emergency Contact Email*</Label>
              <Input
                placeholder='annalaura@diversifit.io'
                value={this.state.emergency_contact_email}
                onChangeText={value => this.handleInputChange('emergency_contact_email', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <Item error={this.state.emergency_contact_phoneError} stackedLabel>
              <Label>Emergency Contact Phone*</Label>
              <Input
                placeholder='9013400222'
                value={this.state.emergency_contact_phone}
                onChangeText={value => this.handleInputChange('emergency_contact_phone', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            <Item error={this.state.emergency_contact_relationshipError} stackedLabel>
              <Label>Emergency Contact Relationship*</Label>
              <Input
                placeholder='spouse'
                value={this.state.emergency_contact_relationship}
                onChangeText={value => this.handleInputChange('emergency_contact_relationship', value)}
                keyboardType='default'
                autoCapitalize='none'
                autoCorrect={false}
              />
            </Item>
            {
              this.state.errorMessage.length > 0 ? (
                <View style={{
                  paddingTop: 20,
                  paddingHorizontal: 20,
                }}>
                  <Text style={{ color: platformVariables.brandDanger, fontStyle: 'italic' }}>{this.state.errorMessage}</Text>
                </View>
              ) : null
            }
            <View style={{ paddingVertical: 20, paddingHorizontal: 4 }}>
              <Button
                full
                success
                onPress={() => this.handleSubmit()}
                disabled={this.state.mutating}
              >
                <Text>Save</Text>
              </Button>
            </View>
          </Form>
        </KeyboardAvoidingView>
      </ScrollView>
    )
  }
}

export default compose(
  graphql(
    gql`
      query GetEditAccountInfo {
        currentMember {
          id
          fname
          lname
          email
          phone
          phone_carrier
          birthdate
          gender
          location {
            street1
            street2
            city
            state
            zip
          }
          emergency_contact {
            name
            email
            phone
            relationship
          }
        }
      }
    `
  ),
  graphql(
    gql`
      mutation UpdateMemberAccountInfo(
        $fname: String!
        $lname: String!
        $email: String!
        $phone: String!
        $phone_carrier: String!
        $birthdate: Date!
        $gender: String!
        $street1: String!
        $street2: String
        $city: String!
        $state: String!
        $zip: String!
        $emergency_contact_name: String!
        $emergency_contact_email: String!
        $emergency_contact_phone: String!
        $emergency_contact_relationship: String!
      ) {
        updateAccountInfo(
          fname: $fname,
          lname: $lname,
          email: $email,
          phone: $phone,
          phone_carrier: $phone_carrier,
          birthdate: $birthdate,
          gender: $gender,
          street1: $street1,
          street2: $street2,
          city: $city,
          state: $state,
          zip: $zip,
          emergency_contact_name: $emergency_contact_name,
          emergency_contact_email: $emergency_contact_email,
          emergency_contact_phone: $emergency_contact_phone,
          emergency_contact_relationship: $emergency_contact_relationship,
        ) {
          id
          fname
          lname
          email
          phone
          phone_carrier
          birthdate
          gender
          location {
            street1
            street2
            city
            state
            zip
          }
          emergency_contact {
            name
            email
            phone
            relationship
          }
        }
      }
    `
  )
)(ProfileEditAccountInfo);
