'use client';

import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Reach from '@/components/Reach';

/**
 * Platform reach, with the method note and CSV downloads for reporting.
 * The same section, without those, closes the home page.
 */
export default function StatsPage() {
  return (
    <>
      <Nav />
      <Reach headingLevel={1} detail />
      <Footer />
    </>
  );
}
