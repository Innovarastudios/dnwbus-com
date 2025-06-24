export interface RegistrationFormDto {
  id: number;
  userId: string;
  schoolYear: number;
  createdAt: Date;
  updatedAt: Date;
  submittedAt?: Date | null;
  termsAcceptedAt?: Date | null;
  paymentPolicyAcceptedAt?: Date | null;
}

export enum StudentGrade {
  Kindergarten = 'Kindergarten',
  Grade1 = '1',
  Grade2 = '2',
  Grade3 = '3',
  Grade4 = '4',
  Grade5 = '5',
  Grade6 = '6',
  Grade7 = '7',
  Grade8 = '8',
  Grade9 = '9',
  Grade10 = '10',
  Grade11 = '11',
  Grade12 = '12',
  Yeshiva = 'Yeshiva',
}

export interface StudentDto {
  id: number;
  registrationFormId: number;
  name: string;
  age: number;
  grade: StudentGrade;
  schoolId: number;
  routeOptionId: number;
  requestedDoorToDoor: boolean;
  doorToDoorSelected?: boolean;
  doorToDoorPickupAddress?: string;
}

export interface RegistrationFormPersistenceService {
  getRegistrationFormById(id: number): Promise<RegistrationFormDto>;
  getRegistrationFormsByUserId(userId: string): Promise<RegistrationFormDto[]>;
  createRegistrationForm(
    userId: string,
    schoolYear: number,
  ): Promise<RegistrationFormDto>;
  updateRegistrationForm(
    id: number,
    registrationForm: Omit<
      RegistrationFormDto,
      'id' | 'createdAt' | 'updatedAt'
    >,
  ): Promise<RegistrationFormDto>;
  deleteRegistrationForm(id: number): Promise<void>;
  getStudentsByRegistrationFormId(
    registrationFormId: number,
  ): Promise<StudentDto[]>;
  createStudentForRegistrationForm(
    registrationFormId: number,
    student: Omit<StudentDto, 'id' | 'registrationFormId'>,
  ): Promise<StudentDto>;
  deleteStudent(id: number): Promise<void>;
  getStudentById(id: number): Promise<StudentDto>;
  updateStudent(
    id: number,
    student: Omit<StudentDto, 'id' | 'registrationFormId'>,
  ): Promise<StudentDto>;
  getRouteOptionIdsBySchoolId(schoolId: number): Promise<number[]>;
}
