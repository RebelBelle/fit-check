/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useRef, useState } from 'react';
import toastContractData from './Toast.contract.json';
import {
  Toast,
  ToastRegion,
  type ToastProps,
  type ToastVariant,
} from './index';
import { Button } from '../button';
import { Flex } from '../flex';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const toastContract = validateComponentContract(toastContractData);
const noop = () => {};

// Copy per variant, used by both the preview and the code sample.
const copy: Record<
  ToastVariant,
  { title: string; message: string; action: string }
> = {
  info: {
    title: 'Invite Sent',
    message: 'Sam will get an email shortly.',
    action: 'View Invite',
  },
  success: {
    title: 'Changes Saved',
    message: 'Your profile is up to date.',
    action: 'Undo',
  },
  warning: {
    title: 'Storage Almost Full',
    message: 'Remove old files to keep uploading.',
    action: 'Manage Storage',
  },
  error: {
    title: 'Upload Failed',
    message: 'The file is larger than 10 MB',
    action: 'Try Again',
  },
};

const loadingCopy = {
  title: 'Saving Changes',
  message: 'Your profile is updating…',
};
const loadingTime = 2000;

const resultFor = (values: Readonly<Record<string, unknown>>) =>
  copy[(values.variant as ToastVariant | undefined) ?? 'info'];
const copyFor = (values: Readonly<Record<string, unknown>>) =>
  values.loading ? { ...resultFor(values), ...loadingCopy } : resultFor(values);

const playground: ContractPlaygroundOptions = {
  values: { onDismiss: noop },
  // Saving is the common case. Action starts off, so Show Toast times out
  initial: { variant: 'success', withAction: false },
  exclude: {
    duration: 'Timing is behavior; Show Toast demonstrates the default.',
  },
  contentStates: {
    withTitle: {
      legend: 'Title',
      props: (values) => ({ title: copyFor(values).title }),
    },
    withAction: {
      legend: 'Action',
      props: (values) => ({
        action: (
          <Button size="sm" variant="outline">
            {copyFor(values).action}
          </Button>
        ),
      }),
    },
  },
};

// A still copy to inspect, and a button that sends a live one to the corner.
function ToastPreview(props: Omit<ToastProps, 'children' | 'onDismiss'>) {
  const [replay, setReplay] = useState(0);
  const [toasts, setToasts] = useState<{ id: number; done?: boolean }[]>([]);
  const nextId = useRef(0);
  const { message } = copyFor(props);

  // A loading toast turns into the result, as a finished save would
  const send = () => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id }]);
    if (props.loading) {
      setTimeout(
        () =>
          setToasts((current) =>
            current.map((item) =>
              item.id === id ? { ...item, done: true } : item,
            ),
          ),
        loadingTime,
      );
    }
  };

  return (
    <>
      <Flex alignItems="center" direction="column" gap="lg">
        <Toast
          {...props}
          key={replay}
          duration={Infinity}
          onDismiss={() => setReplay((current) => current + 1)}>
          {message}
        </Toast>
        <Button variant="secondary" onClick={send}>
          Show Toast
        </Button>
      </Flex>
      <ToastRegion>
        {toasts.map(({ id, done }) => {
          const loading = props.loading && !done;
          const text = copyFor({ ...props, loading });
          return (
            <Toast
              {...props}
              key={id}
              loading={loading}
              title={props.title && text.title}
              onDismiss={() =>
                setToasts((current) => current.filter((item) => item.id !== id))
              }>
              {text.message}
            </Toast>
          );
        })}
      </ToastRegion>
    </>
  );
}

function ToastExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={toastContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => <ToastPreview {...(props as ToastProps)} />}>
      {(values) => copyFor(values).message}
    </ContractPlayground>
  );
}

const toastExample: ExampleModule = {
  title: toastContract.name,
  description: toastContract.purpose,
  stateCoverage: contractStateCoverage(toastContract, playground),
  Example: ToastExample,
};

export default toastExample;
