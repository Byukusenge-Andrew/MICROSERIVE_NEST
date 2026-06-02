export const AUTH_GRPC = {
  SERVICE: 'AuthService',
  METHODS: {
    REGISTER: 'Register',
    LOGIN: 'Login',
    VALIDATE_USER: 'ValidateUser',
    FIND_USER_BY_ID: 'FindUserById',
    LIST_USERS: 'ListUsers',
  },
} as const;

export const PARKING_GRPC = {
  SERVICE: 'ParkingService',
  METHODS: {
    CREATE: 'Create',
    FIND_ALL: 'FindAll',
    FIND_BY_CODE: 'FindByCode',
    DECREMENT_SPACE: 'DecrementSpace',
    INCREMENT_SPACE: 'IncrementSpace',
  },
} as const;

export const VEHICLE_GRPC = {
  SERVICE: 'VehicleService',
  METHODS: {
    REGISTER_ENTRY: 'RegisterEntry',
    REGISTER_EXIT: 'RegisterExit',
    GET_TICKET: 'GetTicket',
    GET_BILL: 'GetBill',
    FIND_BY_ID: 'FindById',
    LIST_ACTIVE: 'ListActive',
  },
} as const;

export const REPORT_GRPC = {
  SERVICE: 'ReportService',
  METHODS: {
    OUTGOING_REPORT: 'OutgoingReport',
    INCOMING_REPORT: 'IncomingReport',
    CARS_BY_LOCATION: 'CarsByLocation',
  },
} as const;
