import buttonContractData from './button/Button.contract.json';
import cardContractData from './card/Card.contract.json';
import checkboxContractData from './checkbox/Checkbox.contract.json';
import {
  validateComponentContract,
  type ComponentContract,
} from './contracts.types';

export const instanceContracts = {
  button: validateComponentContract(buttonContractData),
  card: validateComponentContract(cardContractData),
  checkbox: validateComponentContract(checkboxContractData),
} satisfies Readonly<Record<string, ComponentContract>>;
