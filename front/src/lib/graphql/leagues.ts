import { gql } from "@apollo/client";

export const GET_ALL_LEAGUES = gql`
  query GetAllLeagues {
    getAllLeagues {
      id
      name
      private
      members {
        username
      }
    }
  }
`;

export interface GetAllLeaguesResponse {
  getAllLeagues: {
    id: string;
    name: string;
    private: boolean;
    members: { username: string }[];
  }[];
}

export const GET_LEAGUE = gql`
  query GetLeague($input: GetLeagueInput!) {
    getLeague(input: $input) {
      name
      private
      members {
        username
      }
    }
  }
`;

export interface GetLeagueResponse {
  getLeague: {
    name: string;
    private: boolean;
    members: { username: string }[];
  };
}

export const CREATE_LEAGUE = gql`
  mutation CreateLeague($createLeagueInput: CreateLeagueInput!) {
    createLeague(createLeagueInput: $createLeagueInput) {
      id
      name
    }
  }
`;

export interface CreateLeagueResponse {
  createLeague: { id: string; name: string };
}
