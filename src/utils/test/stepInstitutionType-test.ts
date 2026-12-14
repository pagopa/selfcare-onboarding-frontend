import { fireEvent, screen } from '@testing-library/react';
import i18n from 'i18next';
import { PRODUCT_IDS } from '../constants';

export const fillInstitutionTypeCheckbox = (element: string, productId?: string) => {
  const lowerElement = element.toLowerCase();
  const labelKey =
    productId === PRODUCT_IDS.CED && lowerElement === 'prv'
      ? 'prv_ced'
      : productId === PRODUCT_IDS.CED && lowerElement === 'pa'
        ? 'pa_ced'
        : lowerElement;
  const label = screen.getByText(i18n.t(`stepInstitutionType.institutionTypes.${labelKey}.title`));
  const parentLabel = label.closest('label');
  const radioButtonCheckedIcon = parentLabel?.querySelector(
    '[data-testid="RadioButtonCheckedIcon"]'
  );
  if (radioButtonCheckedIcon) {
    fireEvent.click(radioButtonCheckedIcon);
    const radioButton = parentLabel?.querySelector('input');
    expect(radioButton).toBeChecked();
  }
};
