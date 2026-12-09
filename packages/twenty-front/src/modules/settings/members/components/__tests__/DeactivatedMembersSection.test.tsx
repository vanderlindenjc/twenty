import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { createStore, Provider as JotaiProvider } from 'jotai';
import { SOURCE_LOCALE } from 'twenty-shared/translations';
import { ThemeProvider } from 'twenty-ui/theme';

import { currentWorkspaceDeletedMembersState } from '@/auth/states/currentWorkspaceDeletedMembersState';
import { DeactivatedMembersSection } from '@/settings/members/components/DeactivatedMembersSection';
import { dynamicActivate } from '~/utils/i18n/dynamicActivate';

const mockReactivateWorkspaceMember = jest.fn();
let mockCanManageMembers = true;

jest.mock('@/settings/members/hooks/useWorkspaceMemberActivation', () => ({
  useWorkspaceMemberActivation: () => ({
    reactivateWorkspaceMember: mockReactivateWorkspaceMember,
    isReactivating: false,
  }),
}));

jest.mock('@/settings/roles/hooks/useHasPermissionFlag', () => ({
  useHasPermissionFlag: () => mockCanManageMembers,
}));

dynamicActivate(SOURCE_LOCALE);

const DEACTIVATED_MEMBER = {
  __typename: 'DeletedWorkspaceMember',
  id: 'member-id',
  name: { firstName: 'Jony', lastName: 'Ive' },
  userEmail: 'jony.ive@example.com',
  avatarUrl: null,
  userWorkspaceId: null,
};

const renderSection = (members: unknown[]) => {
  const store = createStore();

  store.set(currentWorkspaceDeletedMembersState.atom, members as never);

  return render(
    <JotaiProvider store={store}>
      <I18nProvider i18n={i18n}>
        <ThemeProvider colorScheme="light">
          <DeactivatedMembersSection />
        </ThemeProvider>
      </I18nProvider>
    </JotaiProvider>,
  );
};

describe('DeactivatedMembersSection', () => {
  beforeEach(() => {
    mockCanManageMembers = true;
    mockReactivateWorkspaceMember.mockClear();
  });

  it('renders nothing when nobody is deactivated', () => {
    const { container } = renderSection([]);

    expect(container).toBeEmptyDOMElement();
  });

  it('lists deactivated members and reactivates one on click', async () => {
    renderSection([DEACTIVATED_MEMBER]);

    expect(screen.getByText('Jony Ive')).toBeVisible();
    expect(screen.getByText('jony.ive@example.com')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Reactivate' }));

    expect(mockReactivateWorkspaceMember).toHaveBeenCalledWith('member-id');
  });

  it('hides Reactivate for users who cannot manage members', () => {
    mockCanManageMembers = false;
    renderSection([DEACTIVATED_MEMBER]);

    expect(screen.getByText('Jony Ive')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Reactivate' })).toBeNull();
  });
});
