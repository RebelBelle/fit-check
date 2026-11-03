import buttonContractData from './button/Button.contract.json';
import cardContractData from './card/Card.contract.json';
import checkboxContractData from './checkbox/Checkbox.contract.json';
import avatarContractData from './avatar/Avatar.contract.json';
import inputContractData from './input/Input.contract.json';
import switchContractData from './switch/Switch.contract.json';
import checkboxGroupContractData from './checkbox-group/CheckboxGroup.contract.json';
import textareaContractData from './textarea/Textarea.contract.json';
import buttonIconContractData from './button/ButtonIcon.contract.json';
import tooltipContractData from './tooltip/Tooltip.contract.json';
import radioGroupContractData from './radio-group/RadioGroup.contract.json';
import dropdownContractData from './dropdown/Dropdown.contract.json';
import {
  validateComponentContract,
  type ComponentContract,
} from './contracts.types';

export const instanceContracts = {
  button: validateComponentContract(buttonContractData),
  card: validateComponentContract(cardContractData),
  checkbox: validateComponentContract(checkboxContractData),
  avatar: validateComponentContract(avatarContractData),
  input: validateComponentContract(inputContractData),
  switch: validateComponentContract(switchContractData),
  checkboxGroup: validateComponentContract(checkboxGroupContractData),
  textarea: validateComponentContract(textareaContractData),
  iconButton: validateComponentContract(buttonIconContractData),
  tooltip: validateComponentContract(tooltipContractData),
  radioGroup: validateComponentContract(radioGroupContractData),
  dropdown: validateComponentContract(dropdownContractData),
} satisfies Readonly<Record<string, ComponentContract>>;
