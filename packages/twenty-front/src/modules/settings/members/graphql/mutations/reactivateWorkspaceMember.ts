import { gql } from '@apollo/client';

export const REACTIVATE_WORKSPACE_MEMBER = gql`
  mutation ReactivateWorkspaceMember($workspaceMemberId: String!) {
    reactivateWorkspaceMember(workspaceMemberId: $workspaceMemberId) {
      id
    }
  }
`;
