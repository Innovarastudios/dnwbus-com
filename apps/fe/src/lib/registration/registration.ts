import {
  RegistrationFormDto,
  RegistrationFormPersistenceService,
  StudentDto,
  StudentGrade,
} from './interfaces';

export class RegistrationForm {
  private _students: Student[] | null = null;

  constructor(
    private readonly persistenceService: RegistrationFormPersistenceService,
    private data: RegistrationFormDto,
  ) {}

  async getStudents(): Promise<Student[]> {
    if (this._students === null) {
      this._students = (
        await this.persistenceService.getStudentsByRegistrationFormId(
          this.data.id,
        )
      ).map((dto) => new Student(dto));
    }
    return this._students;
  }

  set students(students: Student[]) {
    this._students = students;
  }

  get schoolYear(): number {
    return this.data.schoolYear;
  }

  get userId(): string {
    return this.data.userId;
  }

  get id(): number {
    return this.data.id;
  }

  get termsAcceptedAt(): Date | null | undefined {
    return this.data.termsAcceptedAt;
  }

  get paymentPolicyAcceptedAt(): Date | null | undefined {
    return this.data.paymentPolicyAcceptedAt;
  }

  async validate(): Promise<void> {
    const students = await this.getStudents();

    for (const student of students) {
      const isSchoolActive = await this.persistenceService.isSchoolActive(
        student.schoolId,
      );
      if (!isSchoolActive) {
        throw new Error(
          `School ${student.schoolId} is inactive and cannot be used for registration of student "${student.name}"`,
        );
      }

      const routeOptionIds =
        await this.persistenceService.getRouteOptionIdsBySchoolId(
          student.schoolId,
        );
      if (!routeOptionIds.includes(student.routeOptionId)) {
        throw new Error(
          `Found invalid route option ${student.routeOptionId} for school ${student.schoolId} while validating student "${student.name}"`,
        );
      }

      const isRouteActive =
        await this.persistenceService.isRouteOptionLinkedToActiveRoute(
          student.routeOptionId,
        );
      if (!isRouteActive) {
        throw new Error(
          `Route option ${student.routeOptionId} is linked to an inactive route and cannot be used for registration of student "${student.name}"`,
        );
      }
    }
  }

  async save(): Promise<void> {
    // exit early if we never fetched students
    if (this._students === null) {
      return;
    }

    await this.validate();

    // save students
    let persistedStudents =
      await this.persistenceService.getStudentsByRegistrationFormId(
        this.data.id,
      );

    const currentStudents = await this.getStudents();

    if (persistedStudents.length > currentStudents.length) {
      // delete students
      const studentsToDelete = persistedStudents.slice(currentStudents.length);
      await Promise.all(
        studentsToDelete.map((student) =>
          this.persistenceService.deleteStudent(student.id),
        ),
      );
      persistedStudents = persistedStudents.slice(0, currentStudents.length);
    } else if (persistedStudents.length < currentStudents.length) {
      // create students
      const studentsToCreate = currentStudents.slice(persistedStudents.length);
      const createdStudents = await Promise.all(
        studentsToCreate.map((student) =>
          this.persistenceService.createStudentForRegistrationForm(
            this.data.id,
            student.toDto(),
          ),
        ),
      );
      this._students = [
        ...currentStudents.slice(0, persistedStudents.length),
        ...createdStudents.map((dto) => new Student(dto)),
      ];
    }

    // update students
    const studentsToUpdate = currentStudents.slice(
      persistedStudents.length + 1,
    );
    await Promise.all(
      studentsToUpdate.map((student, index) =>
        this.persistenceService.updateStudent(
          persistedStudents[index].id,
          student.toDto(),
        ),
      ),
    );
  }

  async submit(): Promise<void> {
    await this.validate();

    const { ...rest } = this.data;

    await this.persistenceService.updateRegistrationForm(this.data.id, {
      ...rest,
      submittedAt: new Date(),
    });
  }

  async refresh(): Promise<void> {
    this.data = await this.persistenceService.getRegistrationFormById(
      this.data.id,
    );
    this._students = null;
  }

  isSubmitted(): boolean {
    return this.data.submittedAt != null;
  }

  get submittedAt(): Date | null | undefined {
    return this.data.submittedAt;
  }
}

export class Student {
  constructor(private data: Omit<StudentDto, 'id' | 'registrationFormId'>) {}

  get name(): string {
    return this.data.name;
  }

  get age(): number {
    return this.data.age;
  }

  get grade(): StudentGrade {
    return this.data.grade;
  }

  get schoolId(): number {
    return this.data.schoolId;
  }

  get routeOptionId(): number {
    return this.data.routeOptionId;
  }

  get requestedDoorToDoor(): boolean {
    return this.data.requestedDoorToDoor;
  }

  get preferredStops(): Record<number, number> | undefined {
    return this.data.preferredStops;
  }

  toDto(): Omit<StudentDto, 'id' | 'registrationFormId'> {
    return {
      age: this.age,
      grade: this.grade,
      name: this.name,
      schoolId: this.schoolId,
      routeOptionId: this.routeOptionId,
      requestedDoorToDoor: this.requestedDoorToDoor,
      preferredStops: this.preferredStops,
    };
  }
}

export class RegistrationFormRepository {
  constructor(
    private readonly persistenceService: RegistrationFormPersistenceService,
  ) {}

  async getRegistrationFormById(id: number): Promise<RegistrationForm> {
    const data = await this.persistenceService.getRegistrationFormById(id);
    return new RegistrationForm(this.persistenceService, data);
  }

  async getRegistrationFormsByUserId(
    userId: string,
  ): Promise<RegistrationForm[]> {
    const data =
      await this.persistenceService.getRegistrationFormsByUserId(userId);
    return data.map(
      (data) => new RegistrationForm(this.persistenceService, data),
    );
  }

  async createRegistrationForm(
    userId: string,
    schoolYear: number,
  ): Promise<RegistrationForm> {
    const existingForms = await this.getRegistrationFormsByUserId(userId);
    const existingForm = existingForms.find(
      (form) => form.schoolYear === schoolYear,
    );

    if (existingForm) {
      throw new Error('Registration form already exists');
    }

    const data = await this.persistenceService.createRegistrationForm(
      userId,
      schoolYear,
    );

    return new RegistrationForm(this.persistenceService, data);
  }
}

/*

RegistrationForm Entity

Use Cases / Application Services
 - Submit a registration form

RegistrationForm Repository
 - contract for how to retrieve / store entities
 - entities in, entities out
 - may even depend on persistence service

PersistenceService -> methods needed for internal data operations
 - lower-level
 - not necessarily related to repository



PersistenceService -> methods needed for internal data operations
UnitOfWork -> groups into a transaction

*/
