/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState, type MouseEvent } from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';
import { ButtonIcon } from '../button';
import { Icon } from '../icon';
import { Input } from './index';
import inputContractData from './Input.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const inputContract = validateComponentContract(inputContractData);
const errorMessage = 'Enter a valid email address';

type EndElementHandlers = {
  visible?: boolean;
  onToggle?: () => void;
  onClear?: (event: MouseEvent<HTMLButtonElement>) => void;
};

// Each end element turns the field into its most common use.
function createPlayground({
  visible = false,
  onToggle,
  onClear,
}: EndElementHandlers = {}): ContractPlaygroundOptions {
  const showPassword = (
    <ButtonIcon label="Show Password" aria-pressed={visible} onClick={onToggle}>
      <Icon icon={visible ? EyeOff : Eye} />
    </ButtonIcon>
  );
  const clearSearch = (
    <ButtonIcon label="Clear Search" onClick={onClear}>
      <Icon icon={X} />
    </ButtonIcon>
  );

  return {
    values: ({ endElement }) => {
      if (endElement === showPassword) {
        return { label: 'Password', type: visible ? 'text' : 'password' };
      }
      if (endElement === clearSearch) {
        return { label: 'Search Projects', type: 'search' };
      }
      return {
        label: 'Email Address',
        type: 'email',
        placeholder: 'name@example.com',
        hint: "We'll never share your email",
      };
    },
    choices: {
      startIcon: { None: undefined, Search },
      endElement: {
        None: undefined,
        'Show Password': showPassword,
        'Clear Search': clearSearch,
      },
    },
    states: {
      invalid: {
        props: { error: errorMessage },
        comment: 'Invalid preview',
      },
    },
    toggleStates: ['required'],
  };
}

function InputExample({ theme }: { theme: ProductTheme }) {
  const [text, setText] = useState<Record<string, string>>({});
  const [hasEdited, setHasEdited] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <ContractPlayground
      contract={inputContract}
      theme={theme}
      {...createPlayground({
        visible,
        onToggle: () => setVisible((current) => !current),
        // Clearing removes the button, so focus goes back to the field.
        onClear: (event) => {
          event.currentTarget
            .closest('.form-input-wrap')
            ?.querySelector('input')
            ?.focus();
          setText((current) => ({ ...current, search: '' }));
        },
      })}
      render={(props) => {
        // The password keeps one value whether it is shown or hidden.
        const key = props.label === 'Password' ? 'password' : props.type;
        const value = text[key] ?? '';
        const isEmail = props.type === 'email';
        // Typing validates the email live; the Invalid state forces an error.
        const liveError =
          !isEmail || !hasEdited
            ? undefined
            : props.required && !value.trim()
              ? 'Email is required'
              : value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                ? errorMessage
                : undefined;
        return (
          <Input
            {...props}
            error={
              props.error
                ? isEmail
                  ? props.error
                  : 'Field is required'
                : liveError
            }
            endElement={
              props.type === 'search' && !value ? undefined : props.endElement
            }
            value={value}
            onChange={(event) => {
              setText((current) => ({
                ...current,
                [key]: event.target.value,
              }));
              setHasEdited(true);
            }}
          />
        );
      }}
    />
  );
}

const inputExample: ExampleModule = {
  title: inputContract.name,
  description: inputContract.purpose,
  stateCoverage: contractStateCoverage(inputContract, createPlayground()),
  Example: InputExample,
};

export default inputExample;
