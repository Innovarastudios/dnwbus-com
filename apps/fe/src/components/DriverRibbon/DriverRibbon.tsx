'use client';

import Link from 'next/link';
import classes from './DriverRibbon.module.css';

export function DriverRibbon() {
  return (
    <Link href="/contact" className={classes.ribbon}>
      Drivers Apply Here
    </Link>
  );
}
