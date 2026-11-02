/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Button } from '../components/Button';
import {
  Dialog,
  type DialogProps,
  type DialogSize,
} from '../components/Dialog';
import dialogContractData from '../components/Dialog.contract.json';
import { validateComponentContract } from '../components/contracts.types';
import { createCodeSample, Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

type DialogVariant = Extract<DialogProps['variant'], 'default' | 'confirm'>;

const sizes: DialogSize[] = ['sm', 'md', 'lg'];
const variants: DialogVariant[] = ['default', 'confirm'];
const dialogContract = validateComponentContract(dialogContractData);

function DialogExample({ theme }: { theme: ProductTheme }) {
  const [size, setSize] = useState<DialogSize>('md');
  const [variant, setVariant] = useState<DialogVariant>('default');
  const [open, setOpen] = useState(false);
  const title = 'Dialog Preview';
  const actionLabel = variant === 'confirm' ? 'Delete' : 'Done';
  const resolvedSize = variant === 'confirm' ? 'sm' : size;
  const handleClose = () => setOpen(false);
  const handleAction = () => setOpen(false);
  const codeProps = [
    'open',
    'onClose={handleClose}',
    ...(variant === 'confirm' ? [] : ['title={title}']),
    `size="${resolvedSize}"`,
    ...(variant === 'confirm' ? ['variant="confirm"'] : []),
    'footer={<Button onClick={handleAction}>{actionLabel}</Button>}',
  ].join(' ');
  const codeChildren =
    variant === 'confirm'
      ? "Once you delete a project, it can't be recovered."
      : 'Dialog content goes here.';
  const dialogProps: DialogProps =
    variant === 'confirm'
      ? {
          open,
          onClose: handleClose,
          size: 'sm',
          variant,
          children: codeChildren,
          footer: (
            <Button onClick={handleAction} size="md">
              {actionLabel}
            </Button>
          ),
        }
      : {
          open,
          onClose: handleClose,
          title,
          size,
          variant,
          children: codeChildren,
          footer: (
            <Button onClick={handleAction} size="md">
              {actionLabel}
            </Button>
          ),
        };

  return (
    <Playground
      theme={theme}
      preview={
        <>
          <Button onClick={() => setOpen(true)}>Open Dialog</Button>
          <Dialog {...dialogProps} />
        </>
      }
      inspector={
        <>
          <SegmentedControl
            legend="Variant"
            options={variants}
            value={variant}
            onChange={setVariant}
          />
          {variant === 'default' && (
            <SegmentedControl
              legend="Size"
              options={sizes}
              value={resolvedSize}
              onChange={setSize}
            />
          )}
        </>
      }
      code={createCodeSample('Dialog', codeProps, undefined, codeChildren)}
    />
  );
}

const dialogExample: ExampleModule = {
  title: dialogContract.name,
  description: dialogContract.purpose,
  accessibility: dialogContract.a11y.join(' '),
  Example: DialogExample,
};

export default dialogExample;
