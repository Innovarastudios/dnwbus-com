export type ID = string;

export enum SchoolType {
  Elementary = 'Elementary',
  HighSchool = 'High School',
  Minyan = 'Minyan',
}

export type ISchool = {
  id: ID;
  name: string;
  code: string;
  type: SchoolType;
  disclaimer?: string;
  is_active: boolean;
};

export type IStop = {
  id: number;
  name?: string;
  address: string;
  lat: string;
  lon: string;
};

export type IRoute = {
  id: ID;
  name: string;
  code: string;
  is_active: boolean;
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
  id: ID;
  route_run_id: ID;
  stop_id: ID;
  position: number;
};

export type IRouteOption = {
  id: ID;
  name: string;
  price_units: number;
  price_currency: string;
  is_door_to_door_offered: boolean;
  door_to_door_price_per_family_units: number | null;
  door_to_door_price_per_student_units: number | null;
};

export type ISchoolRouteOption = {
  id: ID;
  school_id: ID;
  route_option_id: ID;
};

export type IRouteOptionEntitlement = {
  id: ID;
  route_option_id: ID;
  route_run_id: ID;
};

export type IUser = {
  id: ID;
  email: string;
  first_name: string;
  last_name: string;
  prefix?: string;
  phone_number?: string;
  roles: string[];
  quickbooks_customer_id?: string | null;
};
