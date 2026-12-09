import { UserWorkspaceService } from 'src/engine/core-modules/user-workspace/user-workspace.service';

const WORKSPACE_ID = 'workspace-id';
const WORKSPACE_MEMBER_ID = 'member-id';
const USER_WORKSPACE = { id: 'user-workspace-id', userId: 'user-id' };

const buildFakeService = ({
  deactivatedMember = null,
}: { deactivatedMember?: Record<string, unknown> | null } = {}) => {
  const calls: string[] = [];

  return {
    calls,
    getWorkspaceMemberOrThrow: jest
      .fn()
      .mockResolvedValue({ id: WORKSPACE_MEMBER_ID, userId: 'user-id' }),
    userWorkspaceRepository: {
      findOne: jest.fn().mockResolvedValue(USER_WORKSPACE),
      restore: jest.fn(),
    },
    roleAssignmentWriteService: {
      assertUserWorkspaceIsNotUniqueAdminOrThrow: jest.fn(),
    },
    restoreDeactivatedWorkspaceMember: jest.fn(async () => {
      calls.push('restoreUserWorkspace');
      calls.push('reactivateMember');
    }),
    findDeactivatedWorkspaceMember: jest.fn(async () => {
      if (!deactivatedMember?.deletedAt) {
        throw new Error('Workspace member is not deactivated');
      }

      return deactivatedMember;
    }),
    setWorkspaceMemberDeactivated: jest.fn(
      async ({ isDeactivated }: { isDeactivated: boolean }) =>
        calls.push(isDeactivated ? 'deactivateMember' : 'reactivateMember'),
    ),
    deleteUserWorkspace: jest.fn(async () =>
      calls.push('softDeleteUserWorkspace'),
    ),
    billingSeatService: {
      addMemberWithinSeatLimit: jest.fn(
        async ({ addMember }: { addMember: () => Promise<unknown> }) =>
          addMember(),
      ),
    },
    coreEntityCacheService: { invalidate: jest.fn() },
    workspaceCacheService: { invalidateAndRecompute: jest.fn() },
    workspaceOrmManager: {
      executeInWorkspaceContext: jest.fn().mockResolvedValue(deactivatedMember),
      getRepositoryWithoutPermissionChecks: jest.fn(),
    },
  };
};

type FakeService = ReturnType<typeof buildFakeService>;

const deactivate = (fakeService: FakeService) =>
  UserWorkspaceService.prototype.deactivateWorkspaceMember.call(
    fakeService as unknown as UserWorkspaceService,
    { workspaceMemberId: WORKSPACE_MEMBER_ID, workspaceId: WORKSPACE_ID },
  );

const reactivate = (fakeService: FakeService) =>
  UserWorkspaceService.prototype.reactivateWorkspaceMember.call(
    fakeService as unknown as UserWorkspaceService,
    { workspaceMemberId: WORKSPACE_MEMBER_ID, workspaceId: WORKSPACE_ID },
  );

describe('UserWorkspaceService deactivate and reactivate', () => {
  it('soft-deletes the member row before the userWorkspace and refreshes the member cache', async () => {
    const fakeService = buildFakeService();

    await deactivate(fakeService);

    expect(fakeService.calls).toEqual([
      'deactivateMember',
      'softDeleteUserWorkspace',
    ]);
    expect(fakeService.deleteUserWorkspace).toHaveBeenCalledWith({
      userWorkspaceId: USER_WORKSPACE.id,
      workspaceId: WORKSPACE_ID,
      softDelete: true,
    });
    expect(
      fakeService.workspaceCacheService.invalidateAndRecompute,
    ).toHaveBeenCalledWith(WORKSPACE_ID, ['flatWorkspaceMemberMaps']);
  });

  it('writes nothing when the member is the last admin', async () => {
    const fakeService = buildFakeService();

    fakeService.roleAssignmentWriteService.assertUserWorkspaceIsNotUniqueAdminOrThrow.mockRejectedValue(
      new Error('last admin'),
    );

    await expect(deactivate(fakeService)).rejects.toThrow('last admin');
    expect(fakeService.calls).toEqual([]);
  });

  it('restores the userWorkspace before the member row', async () => {
    const fakeService = buildFakeService({
      deactivatedMember: {
        id: WORKSPACE_MEMBER_ID,
        userId: 'user-id',
        deletedAt: new Date(),
      },
    });

    await reactivate(fakeService);

    expect(fakeService.calls).toEqual([
      'restoreUserWorkspace',
      'reactivateMember',
    ]);
  });

  it('refuses to reactivate a member that is not deactivated', async () => {
    const fakeService = buildFakeService({
      deactivatedMember: {
        id: WORKSPACE_MEMBER_ID,
        userId: 'user-id',
        deletedAt: null,
      },
    });

    await expect(reactivate(fakeService)).rejects.toThrow(
      'Workspace member is not deactivated',
    );
    expect(fakeService.calls).toEqual([]);
  });

  it('does not restore anything when the seat limit is reached', async () => {
    const fakeService = buildFakeService({
      deactivatedMember: {
        id: WORKSPACE_MEMBER_ID,
        userId: 'user-id',
        deletedAt: new Date(),
      },
    });

    fakeService.billingSeatService.addMemberWithinSeatLimit.mockRejectedValue(
      new Error('seat limit reached'),
    );

    await expect(reactivate(fakeService)).rejects.toThrow('seat limit reached');
    expect(fakeService.calls).toEqual([]);
  });

  it('undoes the member soft delete when the userWorkspace write fails', async () => {
    const fakeService = buildFakeService();

    fakeService.deleteUserWorkspace.mockRejectedValue(new Error('boom'));

    await expect(deactivate(fakeService)).rejects.toThrow('boom');
    expect(fakeService.calls).toEqual(['deactivateMember', 'reactivateMember']);
  });
});

describe('UserWorkspaceService restore helper', () => {
  const restore = (fake: Record<string, unknown>) =>
    (
      UserWorkspaceService.prototype as unknown as {
        restoreDeactivatedWorkspaceMember: (
          this: unknown,
          args: Record<string, string>,
        ) => Promise<void>;
      }
    ).restoreDeactivatedWorkspaceMember.call(fake, {
      workspaceMemberId: WORKSPACE_MEMBER_ID,
      workspaceId: WORKSPACE_ID,
      userWorkspaceId: USER_WORKSPACE.id,
    });

  it('soft-deletes the userWorkspace again when restoring the member fails', async () => {
    const deleteUserWorkspace = jest.fn();
    const fake = {
      userWorkspaceRepository: { restore: jest.fn() },
      coreEntityCacheService: { invalidate: jest.fn() },
      setWorkspaceMemberDeactivated: jest
        .fn()
        .mockRejectedValue(new Error('boom')),
      deleteUserWorkspace,
    };

    await expect(restore(fake)).rejects.toThrow('boom');
    expect(deleteUserWorkspace).toHaveBeenCalledWith({
      userWorkspaceId: USER_WORKSPACE.id,
      workspaceId: WORKSPACE_ID,
      softDelete: true,
    });
  });
});
