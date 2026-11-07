/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState, type FormEvent } from 'react';
import { Button } from '../button';
import { Grid } from '../grid';
import { Input } from '../input';
import { Select } from '../select';
import { Textarea } from '../textarea';
import { Form } from './index';
import formContractData from './Form.contract.json';
import { validateComponentContract } from '../contracts.types';
import { createCodeSample, Playground } from '../../docs/Playground';
import { SegmentedControl } from '../../docs/SegmentedControl';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const formContract = validateComponentContract(formContractData);

type Toggle = 'no' | 'yes';
const toggleOptions: Toggle[] = ['no', 'yes'];
const titleText = 'Project Details';
const descriptionText = 'Share the basics so the team can get started.';
const nameLabel = 'Project Name';
const nameError = 'Project name is required';
const typeLabel = 'Project Type';
const typeError = 'Choose a project type';
const summaryLabel = 'Project Summary';
const summaryHint = 'A short overview helps the team get started';
const cancelText = 'Cancel';
const saveText = 'Save Details';

function FormExample({ theme }: { theme: ProductTheme }) {
  const [title, setTitle] = useState<Toggle>('yes');
  const [description, setDescription] = useState<Toggle>('yes');
  const [actions, setActions] = useState<Toggle>('yes');
  const [fieldErrors, setFieldErrors] = useState<Toggle>('no');
  const showErrors = fieldErrors === 'yes';

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  const propsText = [
    title === 'yes' && `title="${titleText}"`,
    description === 'yes' && `description="${descriptionText}"`,
    actions === 'yes' &&
      `actions={<><Button variant="secondary">${cancelText}</Button><Button type="submit">${saveText}</Button></>}`,
    'onSubmit={handleSubmit}',
  ]
    .filter(Boolean)
    .join(' ');
  const childrenText = [
    '<Grid columns={{ base: 1, desktop: 2 }} gap="md">',
    `    <Input label="${nameLabel}" required${showErrors ? ` error="${nameError}"` : ''} />`,
    `    <Select label="${typeLabel}" required${showErrors ? ` error="${typeError}"` : ''}>…</Select>`,
    '  </Grid>',
    `  <Textarea label="${summaryLabel}" hint="${summaryHint}" />`,
  ].join('\n');

  return (
    <Playground
      label="Interactive Form Example"
      theme={theme}
      preview={
        <Form
          title={title === 'yes' ? titleText : undefined}
          description={description === 'yes' ? descriptionText : undefined}
          actions={
            actions === 'yes' ? (
              <>
                <Button variant="secondary">{cancelText}</Button>
                <Button type="submit">{saveText}</Button>
              </>
            ) : undefined
          }
          noValidate={showErrors}
          onSubmit={handleSubmit}>
          <Grid columns={{ base: 1, desktop: 2 }} gap="md">
            <Input
              label={nameLabel}
              name="project-name"
              required
              error={showErrors ? nameError : undefined}
            />
            <Select
              label={typeLabel}
              name="project-type"
              required
              defaultValue=""
              error={showErrors ? typeError : undefined}>
              <option value="">Choose a project type</option>
              <option value="website">Website</option>
              <option value="app">Application</option>
              <option value="campaign">Campaign</option>
            </Select>
          </Grid>
          <Textarea
            label={summaryLabel}
            name="project-summary"
            hint={summaryHint}
            rows={3}
          />
        </Form>
      }
      inspector={
        <>
          <SegmentedControl
            legend="Title"
            options={toggleOptions}
            value={title}
            onChange={setTitle}
          />
          <SegmentedControl
            legend="Description"
            options={toggleOptions}
            value={description}
            onChange={setDescription}
          />
          <SegmentedControl
            legend="Actions"
            options={toggleOptions}
            value={actions}
            onChange={setActions}
          />
          <SegmentedControl
            legend="Field Errors"
            options={toggleOptions}
            value={fieldErrors}
            onChange={setFieldErrors}
          />
        </>
      }
      code={createCodeSample('Form', propsText, undefined, childrenText)}
    />
  );
}

const formExample: ExampleModule = {
  title: formContract.name,
  group: 'Form',
  description: formContract.purpose,
  stateCoverage: {
    controls: [
      { legend: 'Title', options: ['no', 'yes'], states: ['withTitle'] },
      {
        legend: 'Description',
        options: ['no', 'yes'],
        states: ['withDescription'],
      },
      { legend: 'Actions', options: ['no', 'yes'], states: ['withActions'] },
    ],
  },
  Example: FormExample,
};

export default formExample;
