/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import type { FormEvent } from 'react';
import { Button } from '../button';
import { Grid } from '../grid';
import { Input } from '../input';
import { Select } from '../select';
import { Textarea } from '../textarea';
import { Form } from './index';
import formContractData from './Form.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const formContract = validateComponentContract(formContractData);

const childrenCode = [
  '<Grid columns={{ base: 1, desktop: 2 }} gap="md">',
  '    <Input label="Project Name" required />',
  '    <Select label="Project Type" required>…</Select>',
  '  </Grid>',
  '  <Textarea label="Project Summary" hint="A short overview helps the team get started" />',
].join('\n');

const playground: ContractPlaygroundOptions = {
  values: { onSubmit: (event: FormEvent) => event.preventDefault() },
  exclude: { headingLevel: 'The default h2 already fits the docs page.' },
  contentStates: {
    withTitle: { legend: 'Title', props: { title: 'Project Details' } },
    withDescription: {
      legend: 'Description',
      props: { description: 'Share the basics so the team can get started.' },
    },
    withActions: {
      legend: 'Actions',
      props: {
        actions: (
          <>
            <Button variant="secondary">Cancel</Button>
            <Button type="submit">Save Details</Button>
          </>
        ),
      },
    },
  },
};

function FormExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={formContract}
      theme={theme}
      {...playground}
      render={(props) => (
        <Form {...props}>
          <Grid columns={{ base: 1, desktop: 2 }} gap="md">
            <Input label="Project Name" name="project-name" required />
            <Select
              defaultValue=""
              label="Project Type"
              name="project-type"
              required>
              <option value="">Choose a project type</option>
              <option value="website">Website</option>
              <option value="app">Application</option>
              <option value="campaign">Campaign</option>
            </Select>
          </Grid>
          <Textarea
            hint="A short overview helps the team get started"
            label="Project Summary"
            name="project-summary"
            rows={3}
          />
        </Form>
      )}>
      {childrenCode}
    </ContractPlayground>
  );
}

const formExample: ExampleModule = {
  title: formContract.name,
  group: 'Form',
  description: formContract.purpose,
  stateCoverage: contractStateCoverage(formContract, playground),
  Example: FormExample,
};

export default formExample;
