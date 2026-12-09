import { UserWorkspaceService } from 'src/engine/core-modules/user-workspace/user-workspace.service';

describe('UserWorkspaceService.deleteUserWorkspace', () => {
  const buildFakeService = () => ({
    userWorkspaceRepository: {
      softDelete: jest.fn(),
      delete: jest.fn(),
    },
    roleTargetRepository: { delete: jest.fn() },
    coreEntityCacheService: { invalidate: jest.fn() },
    workspaceCacheService: {
      invalidateAndRecompute: jest.fn(),
      flush: jest.fn(),
    },
  });

  const run = (
    fakeService: ReturnType<typeof buildFakeService>,
    softDelete: boolean,
  ) =>
    UserWorkspaceService.prototype.deleteUserWorkspace.call(fakeService, {
      userWorkspaceId: 'user-workspace-id',
      workspaceId: 'workspace-id',
      softDelete,
    });

  it('invalidates the cached userWorkspace on soft delete so live tokens are rejected', async () => {
    const fakeService = buildFakeService();

    await run(fakeService, true);

    expect(fakeService.userWorkspaceRepository.softDelete).toHaveBeenCalledWith(
      { id: 'user-workspace-id' },
    );
    expect(fakeService.coreEntityCacheService.invalidate).toHaveBeenCalledWith(
      'userWorkspaceEntity',
      'user-workspace-id',
    );
    expect(fakeService.userWorkspaceRepository.delete).not.toHaveBeenCalled();
  });

  it('hard deletes without touching the soft-delete path', async () => {
    const fakeService = buildFakeService();

    await run(fakeService, false);

    expect(fakeService.userWorkspaceRepository.delete).toHaveBeenCalledWith({
      id: 'user-workspace-id',
    });
    expect(
      fakeService.userWorkspaceRepository.softDelete,
    ).not.toHaveBeenCalled();
  });
});
