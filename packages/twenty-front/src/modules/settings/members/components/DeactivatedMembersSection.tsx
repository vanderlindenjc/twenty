import { currentWorkspaceDeletedMembersState } from '@/auth/states/currentWorkspaceDeletedMembersState';
import { useWorkspaceMemberActivation } from '@/settings/members/hooks/useWorkspaceMemberActivation';
import { useHasPermissionFlag } from '@/settings/roles/hooks/useHasPermissionFlag';
import { Table } from '@/ui/layout/table/components/Table';
import { TableCell } from '@/ui/layout/table/components/TableCell';
import { TableHeader } from '@/ui/layout/table/components/TableHeader';
import { TableRow } from '@/ui/layout/table/components/TableRow';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { styled } from '@linaria/react';
import { Trans, useLingui } from '@lingui/react/macro';
import { PermissionFlagType } from '~/generated-metadata/graphql';
import { Section } from 'twenty-ui/components/layout';
import { Avatar } from 'twenty-ui/primitives/data-display';
import { Button } from 'twenty-ui/primitives/input';
import { themeCssVariables } from 'twenty-ui/theme';
import { getAbsoluteImageUrl } from '~/utils/image/getAbsoluteImageUrl';

const StyledAvatarWrapper = styled.div`
  align-items: center;
  display: flex;
  margin-right: ${themeCssVariables.spacing[2]};
`;

const StyledTextWithEllipsis = styled.div`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const DeactivatedMembersSection = () => {
  const { t } = useLingui();
  const currentWorkspaceDeletedMembers = useAtomStateValue(
    currentWorkspaceDeletedMembersState,
  );
  const canManageMembers = useHasPermissionFlag(
    PermissionFlagType.WORKSPACE_MEMBERS,
  );
  const { reactivateWorkspaceMember, isReactivating } =
    useWorkspaceMemberActivation();

  if (currentWorkspaceDeletedMembers.length === 0) {
    return null;
  }

  return (
    <Section.Root>
      <Section.Header
        title={t`Deactivated members`}
        description={t`These members can no longer sign in. They keep ownership of their records.`}
      />
      <Table>
        <TableRow gridAutoColumns="150px 1fr 120px">
          <TableHeader>
            <Trans>Name</Trans>
          </TableHeader>
          <TableHeader>
            <Trans>Email</Trans>
          </TableHeader>
          <TableHeader align="right"></TableHeader>
        </TableRow>
        {currentWorkspaceDeletedMembers.map((member) => (
          <TableRow gridAutoColumns="150px 1fr 120px" key={member.id}>
            <TableCell color={themeCssVariables.font.color.primary}>
              <StyledAvatarWrapper>
                <Avatar
                  src={getAbsoluteImageUrl(member.avatarUrl)}
                  colorSeed={member.id}
                  name={member.name.firstName ?? ''}
                  shape="circle"
                  size="sm"
                />
              </StyledAvatarWrapper>
              <StyledTextWithEllipsis>
                {`${member.name.firstName} ${member.name.lastName}`}
              </StyledTextWithEllipsis>
            </TableCell>
            <TableCell>
              <StyledTextWithEllipsis>
                {member.userEmail}
              </StyledTextWithEllipsis>
            </TableCell>
            <TableCell align="right">
              {canManageMembers && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isReactivating}
                  onClick={() => reactivateWorkspaceMember(member.id)}
                >{t`Reactivate`}</Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </Table>
    </Section.Root>
  );
};
