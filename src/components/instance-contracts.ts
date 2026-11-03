import buttonContractData from './Button.contract.json';
import cardContractData from './Card.contract.json';
import checkboxContractData from './Checkbox.contract.json';
import {
  validateComponentContract,
  type ComponentContract,
} from './contracts.types';

export const instanceContracts = {
  button: validateComponentContract(buttonContractData),
  card: validateComponentContract(cardContractData),
  checkbox: validateComponentContract(checkboxContractData),
} satisfies Readonly<Record<string, ComponentContract>>;
