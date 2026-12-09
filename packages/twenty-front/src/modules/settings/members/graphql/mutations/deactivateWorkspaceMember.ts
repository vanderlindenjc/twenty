import { gql } from '@apollo/client';

export const DEACTIVATE_WORKSPACE_MEMBER = gql`
  mutation DeactivateWorkspaceMember($workspaceMemberId: String!) {
    deactivateWorkspaceMember(workspaceMemberId: $workspaceMemberId) {
      id
    }
  }
`;
