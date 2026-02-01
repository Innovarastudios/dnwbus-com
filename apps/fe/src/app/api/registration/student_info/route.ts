import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthServiceFactory } from '@/lib/auth/server';
import { SupabaseRegistrationFormPersistenceService } from '@/lib/registration/infra/supabase';
import { StudentGrade } from '@/lib/registration/interfaces';
import {
  RegistrationFormRepository,
  Student,
} from '@/lib/registration/registration';
import { clientFromServerContext } from '@/lib/supabase/server';

const studentSchema = z.object({
  name: z.string(),
  age: z.number(),
  grade: z.nativeEnum(StudentGrade),
  school_id: z.number(),
  route_option_id: z.number(),
  door_to_door_selected: z.boolean().optional(),
  preferred_stops: z.record(z.number()).optional(),
});

const schema = z.object({
  id: z.number(),
  students: z.array(studentSchema),
});

export const POST = async (request: Request) => {
  const body = await request.json();
  const parsed = schema.parse(body);
  // console.log('🚀 ~ POST ~ parsed:', parsed);

  let response!: NextResponse | undefined;

  const supabase = await clientFromServerContext();
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromRequest(
    request as NextRequest,
    (res) => {
      response = res;
    },
  );
  const user = await authService.getUser();

  const registrationFormPersistenceService =
    new SupabaseRegistrationFormPersistenceService(supabase);
  const registrationFormRepository = new RegistrationFormRepository(
    registrationFormPersistenceService,
  );

  const registrationForm =
    await registrationFormRepository.getRegistrationFormById(parsed.id);

  if (!registrationForm) {
    return new NextResponse('Registration form not found', {
      status: 404,
      headers: response?.headers,
    });
  }

  if (registrationForm.userId !== user!.id) {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: response?.headers,
    });
  }

  registrationForm.students = parsed.students.map((student) => {
    return new Student({
      name: student.name,
      age: student.age,
      grade: student.grade,
      schoolId: student.school_id,
      routeOptionId: student.route_option_id,
      requestedDoorToDoor: student.door_to_door_selected || false,
      preferredStops: student.preferred_stops,
    });
  });

  await registrationForm.save();

  return new NextResponse('OK', { headers: response?.headers });
};
