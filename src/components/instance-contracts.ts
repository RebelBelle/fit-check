import avatarContractData from './avatar/Avatar.contract.json';
import buttonContractData from './button/Button.contract.json';
import buttonIconContractData from './button/ButtonIcon.contract.json';
import cardContractData from './card/Card.contract.json';
import checkboxContractData from './checkbox/Checkbox.contract.json';
import checkboxGroupContractData from './checkbox-group/CheckboxGroup.contract.json';
import dialogContractData from './dialog/Dialog.contract.json';
import dropdownContractData from './dropdown/Dropdown.contract.json';
import flexContractData from './flex/Flex.contract.json';
import formContractData from './form/Form.contract.json';
import gridContractData from './grid/Grid.contract.json';
import inputContractData from './input/Input.contract.json';
import radioGroupContractData from './radio-group/RadioGroup.contract.json';
import selectContractData from './select/Select.contract.json';
import switchContractData from './switch/Switch.contract.json';
import tabsContractData from './tabs/Tabs.contract.json';
import textareaContractData from './textarea/Textarea.contract.json';
import tooltipContractData from './tooltip/Tooltip.contract.json';
import {
  validateComponentContract,
  type ComponentContract,
} from './contracts.types';

export const instanceContracts = {
  avatar: validateComponentContract(avatarContractData),
  button: validateComponentContract(buttonContractData),
  card: validateComponentContract(cardContractData),
  checkbox: validateComponentContract(checkboxContractData),
  checkboxGroup: validateComponentContract(checkboxGroupContractData),
  dialog: validateComponentContract(dialogContractData),
  dropdown: validateComponentContract(dropdownContractData),
  flex: validateComponentContract(flexContractData),
  form: validateComponentContract(formContractData),
  grid: validateComponentContract(gridContractData),
  buttonIcon: validateComponentContract(buttonIconContractData),
  input: validateComponentContract(inputContractData),
  radioGroup: validateComponentContract(radioGroupContractData),
  select: validateComponentContract(selectContractData),
  switch: validateComponentContract(switchContractData),
  tabs: validateComponentContract(tabsContractData),
  textarea: validateComponentContract(textareaContractData),
  tooltip: validateComponentContract(tooltipContractData),
} satisfies Readonly<Record<string, ComponentContract>>;
