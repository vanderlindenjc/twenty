import { useLoadCurrentUser } from '@/users/hooks/useLoadCurrentUser';
import { useMutation } from '@apollo/client/react';
import { useLingui } from '@lingui/react/macro';
import {
  DeactivateWorkspaceMemberDocument,
  ReactivateWorkspaceMemberDocument,
} from '~/generated-metadata/graphql';
import { useToast } from 'twenty-ui/components/feedback';

export const useWorkspaceMemberActivation = () => {
  const { t } = useLingui();
  const { enqueueToast } = useToast();
  const { loadCurrentUser } = useLoadCurrentUser();

  const [deactivateMutation, { loading: isDeactivating }] = useMutation(
    DeactivateWorkspaceMemberDocument,
  );
  const [reactivateMutation, { loading: isReactivating }] = useMutation(
    ReactivateWorkspaceMemberDocument,
  );

  // Returns whether it worked so callers can close dialogs or navigate.
  const deactivateWorkspaceMember = async (workspaceMemberId: string) => {
    try {
      await deactivateMutation({ variables: { workspaceMemberId } });
      await loadCurrentUser();
      enqueueToast({ status: 'success', children: t`Member deactivated` });

      return true;
    } catch (error) {
      enqueueToast({
        status: 'error',
        children:
          error instanceof Error
            ? error.message
            : t`Unable to deactivate member right now`,
      });

      return false;
    }
  };

  const reactivateWorkspaceMember = async (workspaceMemberId: string) => {
    try {
      await reactivateMutation({ variables: { workspaceMemberId } });
      await loadCurrentUser();
      enqueueToast({ status: 'success', children: t`Member reactivated` });

      return true;
    } catch (error) {
      enqueueToast({
        status: 'error',
        children:
          error instanceof Error
            ? error.message
            : t`Unable to reactivate member right now`,
      });

      return false;
    }
  };

  return {
    deactivateWorkspaceMember,
    reactivateWorkspaceMember,
    isDeactivating,
    isReactivating,
  };
};
