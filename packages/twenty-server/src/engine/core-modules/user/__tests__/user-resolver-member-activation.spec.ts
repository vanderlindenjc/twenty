import { UserResolver } from 'src/engine/core-modules/user/user.resolver';

const WORKSPACE = { id: 'workspace-id' };

const buildFakeResolver = ({
  canManageMembers = true,
  memberUserId = 'other-user-id',
}: { canManageMembers?: boolean; memberUserId?: string } = {}) => {
  const fakeResolver = {
    userWorkspaceService: {
      getWorkspaceMemberOrThrow: jest
        .fn()
        .mockResolvedValue({ id: 'member-id', userId: memberUserId }),
      deactivateWorkspaceMember: jest.fn(),
      reactivateWorkspaceMember: jest.fn(),
    },
    settingPermissionsService: {
      hasPermissionFlag: jest.fn().mockResolvedValue(canManageMembers),
    },
    assertCanManageWorkspaceMembers: jest.fn(),
  };

  // The permission check is a private method, so it runs for real on the fake.
  fakeResolver.assertCanManageWorkspaceMembers = (
    UserResolver.prototype as unknown as {
      assertCanManageWorkspaceMembers: () => Promise<void>;
    }
  ).assertCanManageWorkspaceMembers.bind(fakeResolver);

  return fakeResolver;
};

const deactivate = (fakeResolver: ReturnType<typeof buildFakeResolver>) =>
  UserResolver.prototype.deactivateWorkspaceMember.call(
    fakeResolver as unknown as UserResolver,
    'member-id',
    { id: 'acting-user-id' } as never,
    WORKSPACE as never,
  );

const reactivate = (fakeResolver: ReturnType<typeof buildFakeResolver>) =>
  UserResolver.prototype.reactivateWorkspaceMember.call(
    fakeResolver as unknown as UserResolver,
    'member-id',
    WORKSPACE as never,
  );

describe('UserResolver member activation', () => {
  it('deactivates another member for a user who can manage members', async () => {
    const fakeResolver = buildFakeResolver();

    await deactivate(fakeResolver);

    expect(
      fakeResolver.userWorkspaceService.deactivateWorkspaceMember,
    ).toHaveBeenCalledWith({
      workspaceMemberId: 'member-id',
      workspaceId: 'workspace-id',
    });
  });

  it('refuses to deactivate without the members permission', async () => {
    const fakeResolver = buildFakeResolver({ canManageMembers: false });

    await expect(deactivate(fakeResolver)).rejects.toThrow();
    expect(
      fakeResolver.userWorkspaceService.deactivateWorkspaceMember,
    ).not.toHaveBeenCalled();
  });

  it('refuses to deactivate the acting user', async () => {
    const fakeResolver = buildFakeResolver({ memberUserId: 'acting-user-id' });

    await expect(deactivate(fakeResolver)).rejects.toThrow(
      'You cannot deactivate your own workspace member',
    );
    expect(
      fakeResolver.userWorkspaceService.deactivateWorkspaceMember,
    ).not.toHaveBeenCalled();
  });

  it('refuses to reactivate without the members permission', async () => {
    const fakeResolver = buildFakeResolver({ canManageMembers: false });

    await expect(reactivate(fakeResolver)).rejects.toThrow();
    expect(
      fakeResolver.userWorkspaceService.reactivateWorkspaceMember,
    ).not.toHaveBeenCalled();
  });
});
