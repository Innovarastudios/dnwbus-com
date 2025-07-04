import { Money } from 'ts-money';
import { StudentGrade } from '@/lib/registration/interfaces';
import { DoorToDoorSettings } from '../../DoorToDoorStep';
import { ChildInfo, RouteOption, SchoolOption } from '../../StudentInfoStep';

export const TAX_RATE = 13;

interface RegistrationOrderData {
  students: ChildInfo[];
  schools: SchoolOption[];
  routeOptions: RouteOption[];
  doorToDoorSettings: DoorToDoorSettings;
}

interface StudentInfoSummary {
  name: string;
  grade?: StudentGrade;
  age?: number;
  schoolName?: string;
  routeOptionName?: string;
  routePrice: Money;
  doorToDoorPrice?: Money;
  doorToDoorDiscount?: {
    amount: Money;
    percentage: number;
    firstChildPrice: Money;
    additionalChildPrice: Money;
    firstChild: boolean;
  };
}

interface DiscountInfo {
  name: string;
  amount: Money;
}

interface OrderSummary {
  students: StudentInfoSummary[];
  discounts: DiscountInfo[];
  subtotalBeforeDiscount: Money;
  totalDiscount: Money;
  subtotalAfterDiscount: Money;
  tax: Money;
  grandTotal: Money;
}

export const calculateOrderSummary = (
  registrationData: RegistrationOrderData,
): OrderSummary => {
  const studentsByRouteId = registrationData.students.reduce<{
    [routeId: number]: ChildInfo[];
  }>((acc, student) => {
    return {
      ...acc,
      [student.route_option_id!]: [
        ...(acc[student.route_option_id!] ?? []),
        student,
      ],
    };
  }, {});

  const routesWithFirstStudentSeen = new Set();

  const students: StudentInfoSummary[] = registrationData.students.map(
    (student) => {
      const name = student.name;
      const grade = student.grade;
      const age = student.age;
      const school = registrationData.schools.find(
        (s) => s.id === student.school_id,
      );
      const schoolName = school ? school.name : undefined;
      const routeOption = registrationData.routeOptions.find(
        (r) => r.id === student.route_option_id,
      );
      const routeOptionName = routeOption ? routeOption.name : undefined;
      const routePrice = routeOption ? routeOption.price : new Money(0, 'CAD');
      const hasDoorToDoor =
        routeOption?.is_door_to_door_offered &&
        registrationData.doorToDoorSettings[routeOption.id];
      const studentsInRoute = studentsByRouteId[student.route_option_id!];
      const firstChild = !routesWithFirstStudentSeen.has(
        student.route_option_id!,
      );
      routesWithFirstStudentSeen.add(student.route_option_id!);

      const doorToDoorPricePerFamily = new Money(
        routeOption?.door_to_door_price_per_family_units ?? 0,
        'CAD',
      );

      const doorToDoorPricePerStudent = new Money(
        routeOption?.door_to_door_price_per_student_units ?? 0,
        'CAD',
      );

      const doorToDoorBasePrice = doorToDoorPricePerFamily.add(
        doorToDoorPricePerStudent,
      );

      const doorToDoorPrice = firstChild
        ? doorToDoorBasePrice
        : doorToDoorPricePerStudent;

      const doorToDoorMultiChildDiscount = {
        amount: doorToDoorPricePerFamily,
        percentage:
          Math.floor(
            ((doorToDoorPricePerFamily.getAmount() /
              doorToDoorBasePrice.getAmount()) *
              100) /
              5,
          ) * 5,
        firstChildPrice: doorToDoorBasePrice,
        additionalChildPrice: doorToDoorPricePerStudent,
      };

      return {
        name,
        grade,
        age,
        schoolName,
        routeOptionName,
        routePrice,
        doorToDoorPrice: hasDoorToDoor ? doorToDoorPrice : undefined,
        doorToDoorDiscount:
          hasDoorToDoor && studentsInRoute.length > 1
            ? {
                ...doorToDoorMultiChildDiscount,
                firstChild,
              }
            : undefined,
      } satisfies StudentInfoSummary;
    },
  );

  const discounts: DiscountInfo[] = registrationData.routeOptions.flatMap(
    (routeOption) => {
      const hasDoorToDoor =
        routeOption.is_door_to_door_offered &&
        registrationData.doorToDoorSettings[routeOption.id];
      if (!hasDoorToDoor) return [];

      const studentsInRoute = studentsByRouteId[routeOption.id] || [];
      const multiChildDiscountQuantity = studentsInRoute.length - 1;
      if (multiChildDiscountQuantity === 0) return [];

      const doorToDoorPricePerFamily = new Money(
        routeOption.door_to_door_price_per_family_units ?? 0,
        'CAD',
      );

      let discountName = `Door-to-Door Multi-Child - ${routeOption.name}`;
      if (multiChildDiscountQuantity > 1) {
        // Use Intl.NumberFormat for proper localization
        const formatter = new Intl.NumberFormat('en-CA', {
          style: 'currency',
          currency: 'CAD',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
        discountName += ` (${formatter.format(
          doorToDoorPricePerFamily.toDecimal(),
        )} x ${multiChildDiscountQuantity})`;
      }

      return [
        {
          name: discountName,
          amount: doorToDoorPricePerFamily.multiply(multiChildDiscountQuantity),
        },
      ];
    },
  );

  const totalDiscount = discounts.reduce(
    (total, discount) => total.add(discount.amount),
    new Money(0, 'CAD'),
  );

  const subtotalAfterDiscount = students.reduce(
    (total, student) =>
      total
        .add(student.routePrice)
        .add(student.doorToDoorPrice ?? new Money(0, 'CAD')),
    new Money(0, 'CAD'),
  );

  const subtotalBeforeDiscount = subtotalAfterDiscount.add(totalDiscount);

  const tax = subtotalAfterDiscount.multiply(TAX_RATE / 100);
  const grandTotal = subtotalAfterDiscount.add(tax);

  return {
    students,
    discounts,
    subtotalBeforeDiscount,
    totalDiscount,
    subtotalAfterDiscount,
    tax,
    grandTotal,
  } satisfies OrderSummary;
};
