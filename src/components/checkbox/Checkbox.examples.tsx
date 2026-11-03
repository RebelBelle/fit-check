/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { Checkbox } from './index';
import checkboxContractData from './Checkbox.contract.json';
import { validateComponentContract } from '../contracts.types';
import { createCodeSample, Playground } from '../../docs/Playground';
import { useFormFieldControls } from '../../docs/useFormFieldControls';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const checkboxContract = validateComponentContract(checkboxContractData);
const label = 'Email me weekly updates';
const hint = 'A short summary of product news and improvements';

function CheckboxExample({ theme }: { theme: ProductTheme }) {
  const {
    size,
    state,
    required,
    sizeControl,
    stateControl,
    requiredControl,
    stateClass,
    stateComment,
  } = useFormFieldControls();
  const propsText = [
    `label="${label}"`,
    `size="${size}"`,
    `hint="${hint}"`,
    ...(required ? ['required'] : []),
    ...(state === 'disabled' ? ['disabled'] : []),
  ].join(' ');

  return (
    <Playground
      theme={theme}
      preview={
        <Checkbox
          label={label}
          size={size}
          hint={hint}
          required={required}
          disabled={state === 'disabled'}
          className={stateClass}
        />
      }
      inspector={
        <>
          {sizeControl}
          {stateControl}
          {requiredControl}
        </>
      }
      code={createCodeSample('Checkbox', propsText, stateComment)}
    />
  );
}

const checkboxExample: ExampleModule = {
  title: checkboxContract.name,
  group: 'Form Fields',
  description: checkboxContract.purpose,
  accessibility: checkboxContract.a11y.join(' '),
  Example: CheckboxExample,
};

export default checkboxExample;
