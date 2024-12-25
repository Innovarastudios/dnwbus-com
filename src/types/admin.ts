export type ID = string;

export type ISchool = {
  id: ID;
  name: string;
  code: string;
};

export type IStop = {
  id: number;
  address: string;
  lat: string;
  lon: string;
};

export type IRoute = {
  id: ID;
  name: string;
  code: string;
};

export enum RouteTime {
  AM = 'am',
  PM = 'pm',
  BOTH = 'both',
}

export type IRouteRun = {
  id: ID;
  route_id: ID;
  route_time: RouteTime;
};

export type IRouteRunStop = {
  route_run_id: ID;
  stop_id: ID;
  position: number;
};
