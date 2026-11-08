/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Button } from './index';
import buttonContractData from './Button.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const buttonContract = validateComponentContract(buttonContractData);

function ButtonExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={buttonContract}
      theme={theme}
      layout="centered"
      render={(props) => <Button {...props} />}>
      Edit
    </ContractPlayground>
  );
}

const buttonExample: ExampleModule = {
  title: buttonContract.name,
  description: buttonContract.purpose,
  stateCoverage: contractStateCoverage(buttonContract),
  Example: ButtonExample,
};

export default buttonExample;
