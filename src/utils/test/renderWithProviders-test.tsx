import { User } from '@pagopa/selfcare-common-frontend/lib/model/User';
import { render } from '@testing-library/react';
import React, { useState } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { HeaderContext, UserContext } from '../../lib/context';
import { store } from '../../redux/store';
import { PRODUCT_IDS } from '../constants';
import { ENV } from '../env';

export const renderComponentWithProviders = (
  component: React.ReactElement,
  productId: string = PRODUCT_IDS.SEND
) => {
  const Component = () => {
    const [user, setUser] = useState<User | null>(null);
    const [subHeaderVisible, setSubHeaderVisible] = useState<boolean>(false);
    const [onExit, setOnExit] = useState<(exitAction: () => void) => void | undefined>();
    const [enableLogin, setEnableLogin] = useState<boolean>(true);

    return (
      <HeaderContext.Provider
        value={{
          subHeaderVisible,
          setSubHeaderVisible,
          onExit,
          setOnExit,
          enableLogin,
          setEnableLogin,
        }}
      >
        <UserContext.Provider
          value={{ user, setUser, requiredLogin: false, setRequiredLogin: () => {} }}
        >
          <button onClick={() => onExit?.(() => window.location.assign(ENV.URL_FE.LOGOUT))}>
            LOGOUT
          </button>
          <MemoryRouter>
            {React.createElement(component.type, { ...component.props, productId })}
          </MemoryRouter>
        </UserContext.Provider>
      </HeaderContext.Provider>
    );
  };

  render(
    <Provider store={store}>
      <Component />
    </Provider>
  );
};
